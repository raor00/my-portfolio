import type { Database } from "bun:sqlite";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { SOURCES } from "./config";
import { baseName, listFilesRecursive, type FileStat } from "./lines";
import { countByAgent, countRows, getSourceFile, setSourceFile, sourceFileUnchanged, upsertUsage } from "./ledger";
import { readClaudeFile } from "./parsers/claude";
import { readCodexFile } from "./parsers/codex";
import { readContinueFile } from "./parsers/continue";
import { readGrokFile } from "./parsers/grok";
import { readPiFile } from "./parsers/pi";
import { copyOpencodeDb, readOpencodeRows, readOpencodeV2Rows } from "./parsers/opencode";
import { copyDevinDb, readDevinRows } from "./parsers/devin";
import { antigravitySignature, readAntigravityDb } from "./parsers/antigravity";
import { buildStatsRows, computeUndatedRemainder, parseStatsCache, type StatsCache, type UndatedRemainderModel } from "./parsers/statsCache";
import type { RawUsage } from "./parsers/types";

export interface IngestStats {
  filesRead: number;
  filesSkipped: number;
  rowsWritten: number;
  rowsTotal: number;
  perAgent: Record<string, number>;
  /** Rows synthesized from the purged-transcript stats cache. */
  statsRows: number;
  /** Dates skipped because transcripts already cover them. */
  statsDatesSkipped: number;
  /** True when the stats cache could not be read. */
  statsCacheMissing: boolean;
  /** Antigravity generations skipped because no step could date them. */
  antigravityUndated: number;
  /** Antigravity DBs that could not be read; retried on the next run. */
  antigravityDbErrors: number;
}

export interface IngestResult {
  stats: IngestStats;
  /** Claude usage with no surviving day-level source (all-time totals only). */
  undatedRemainder: UndatedRemainderModel[];
  firstSessionDate: string | null;
}

function isUnchanged(db: Database, file: FileStat): boolean {
  return sourceFileUnchanged(db, file.path, file.size, file.mtimeMs);
}

function markRead(db: Database, file: FileStat): void {
  setSourceFile(db, file.path, file.size, file.mtimeMs);
}

async function ingestJsonlFiles(
  db: Database,
  files: FileStat[],
  stats: IngestStats,
  read: (path: string, onRow: (row: RawUsage) => void) => Promise<void>,
): Promise<void> {
  for (const file of files) {
    if (isUnchanged(db, file)) {
      stats.filesSkipped += 1;
      continue;
    }
    stats.filesRead += 1;
    await read(file.path, (row) => {
      if (upsertUsage(db, row, row.agent === "claude" ? "max-output" : "replace")) stats.rowsWritten += 1;
    });
    markRead(db, file);
  }
}

/** Incremental ingest of every local transcript source into the ledger. */
export async function ingestAllSources(db: Database): Promise<IngestResult> {
  const stats: IngestStats = {
    filesRead: 0,
    filesSkipped: 0,
    rowsWritten: 0,
    rowsTotal: 0,
    perAgent: {},
    statsRows: 0,
    statsDatesSkipped: 0,
    statsCacheMissing: false,
    antigravityUndated: 0,
    antigravityDbErrors: 0,
  };

  const claudeFiles = listFilesRecursive(SOURCES.claudeProjects, ".jsonl");
  await ingestJsonlFiles(db, claudeFiles, stats, (path, onRow) => readClaudeFile(path, onRow));

  // Claude Desktop audit logs are their own agent id but still Anthropic usage.
  const desktopFiles = listFilesRecursive(SOURCES.claudeDesktopSessions, ".jsonl");
  dropLegacyDesktopRows(db, desktopFiles);
  await ingestJsonlFiles(db, desktopFiles, stats, (path, onRow) =>
    readClaudeFile(path, onRow, {
      sessionId: sessionKeyOf(path),
      source: "claude-desktop",
      agent: "claude-desktop",
    }),
  );

  const codexFiles = [
    ...listFilesRecursive(SOURCES.codexSessions, ".jsonl"),
    ...listFilesRecursive(SOURCES.codexArchived, ".jsonl"),
    ...listFilesRecursive(SOURCES.codexOrcaSessions, ".jsonl"),
  ];
  await ingestJsonlFiles(db, codexFiles, stats, (path, onRow) => readCodexFile(path, onRow));

  const piFiles = listFilesRecursive(SOURCES.piSessions, ".jsonl");
  await ingestJsonlFiles(db, piFiles, stats, (path, onRow) =>
    readPiFile(path, baseName(path).replace(/\.jsonl$/, ""), onRow),
  );

  const grokFiles = listFilesRecursive(SOURCES.grokSessions, ".jsonl");
  await ingestJsonlFiles(db, grokFiles, stats, (path, onRow) => readGrokFile(path, onRow));

  const continueFiles = existsSync(SOURCES.continueTokens) ? [statFile(SOURCES.continueTokens)] : [];
  await ingestJsonlFiles(db, continueFiles, stats, (path, onRow) => readContinueFile(path, onRow));

  includeOpencodeReasoningOnce(db);
  resetBrokenOpencodeSessions(db);
  ingestOpencode(db, stats);
  ingestDevin(db, stats);
  ingestAntigravity(db, stats);

  const cache = loadStatsCache();
  let undatedRemainder: UndatedRemainderModel[] = [];
  if (cache) {
    const occupied = claudeDatesInLedger(db);
    for (const date of cache.days) {
      if (occupied.has(date.date)) stats.statsDatesSkipped += 1;
    }
    for (const row of buildStatsRows(cache, occupied)) {
      if (upsertUsage(db, row, "max-output")) stats.statsRows += 1;
    }
    undatedRemainder = computeUndatedRemainder(cache);
  } else {
    stats.statsCacheMissing = true;
  }

  stats.rowsTotal = countRows(db);
  stats.perAgent = countByAgent(db);
  return { stats, undatedRemainder, firstSessionDate: cache?.firstSessionDate ?? null };
}

/**
 * Earlier runs stored Desktop rows under agent `claude`; that would now double
 * count against the stats-cache backfill, so those legacy rows are removed and
 * the desktop files are re-read into the new agent id.
 */
function dropLegacyDesktopRows(db: Database, files: FileStat[]): void {
  const removed = db.prepare("DELETE FROM usage WHERE agent = 'claude' AND source = 'claude-desktop'").run();
  const hasDesktopRows =
    db.prepare("SELECT 1 AS present FROM usage WHERE agent = 'claude-desktop' LIMIT 1").get() !== null;
  // Re-read the desktop files when legacy rows were dropped or when the new
  // agent id has no rows yet (self-healing after the id migration).
  if (removed.changes > 0 || !hasDesktopRows) {
    const forget = db.prepare("DELETE FROM source_file WHERE path = ?");
    for (const file of files) forget.run(file.path);
  }
}

function sessionKeyOf(path: string): string {
  return baseName(path).replace(/\.jsonl$/, "");
}

function statFile(path: string): FileStat {
  const info = statSync(path);
  return { path, size: info.size, mtimeMs: Math.floor(info.mtimeMs) };
}

function loadStatsCache(): StatsCache | null {
  if (!existsSync(SOURCES.claudeStatsCache)) return null;
  try {
    const raw = JSON.parse(readFileSync(SOURCES.claudeStatsCache, "utf8")) as unknown;
    return parseStatsCache(raw);
  } catch {
    return null;
  }
}

/**
 * Local usage days that already have a Claude Code row (agent `claude`).
 * Claude Desktop is a different agent id, so it no longer suppresses the
 * stats-cache backfill.
 */
export function claudeDatesInLedger(db: Database): Set<string> {
  const rows = db
    .prepare("SELECT DISTINCT usage_date FROM usage WHERE agent = 'claude' AND source <> 'stats-cache'")
    .all() as { usage_date: string }[];
  return new Set(rows.map((row) => row.usage_date));
}

const opencodeRowidKey = (dbPath: string) => `${dbPath}::rowid`;
const opencodeUpdatedKey = (dbPath: string) => `${dbPath}::time_updated`;
const OPENCODE_REASONING_MIGRATION = "migration::opencode-output-includes-reasoning";

/**
 * Ledger rows written before the fix stored OpenCode's `output`, which excludes
 * reasoning. Adds it once, in place, so rows whose source is gone are fixed too.
 * Returns the number of rows changed.
 */
export function includeOpencodeReasoningOnce(db: Database): number {
  return db.transaction(() => {
    if (getSourceFile(db, OPENCODE_REASONING_MIGRATION)) return 0;
    const result = db
      .prepare(
        "UPDATE usage SET output_tokens = output_tokens + reasoning_tokens WHERE agent = 'opencode' AND reasoning_tokens > 0",
      )
      .run();
    setSourceFile(db, OPENCODE_REASONING_MIGRATION, result.changes, 0);
    return result.changes;
  })();
}

/**
 * Earlier runs keyed opencode sessions on the message id, so every message
 * looked like its own session. Detects that state (session id == external id)
 * and wipes the opencode rows plus the watermarks so the next pass re-ingests
 * them with the real session id.
 */
export function resetBrokenOpencodeSessions(db: Database, dbPath: string = SOURCES.opencodeDb): number {
  const broken = db
    .prepare("SELECT COUNT(*) AS count FROM usage WHERE agent = 'opencode' AND session_id = external_id")
    .get() as { count: number } | null;
  if (!broken || broken.count === 0) return 0;

  const removed = db.prepare("DELETE FROM usage WHERE agent = 'opencode'").run();
  db.prepare("DELETE FROM source_file WHERE path IN (?, ?)").run(opencodeRowidKey(dbPath), opencodeUpdatedKey(dbPath));
  return removed.changes;
}

/** Newest mtime of a SQLite DB and its WAL; null when the DB is missing. */
function sqliteMtime(path: string): number | null {
  try {
    const dbMtime = Math.floor(statSync(path).mtimeMs);
    const walMtime = existsSync(`${path}-wal`) ? Math.floor(statSync(`${path}-wal`).mtimeMs) : 0;
    return Math.max(dbMtime, walMtime);
  } catch {
    return null;
  }
}

/** Ingests both OpenCode message formats: legacy `message` and `session_message`. */
export function ingestOpencode(db: Database, stats: IngestStats, dbPath: string = SOURCES.opencodeDb): void {
  includeOpencodeReasoningOnce(db);
  const mtimeMs = sqliteMtime(dbPath);
  if (mtimeMs === null) return;

  const rowid = getSourceFile(db, opencodeRowidKey(dbPath));
  const updated = getSourceFile(db, opencodeUpdatedKey(dbPath));
  if (rowid?.mtimeMs === mtimeMs && updated?.mtimeMs === mtimeMs) {
    stats.filesSkipped += 1;
    return;
  }

  const copy = copyOpencodeDb(dbPath);
  if (!copy) return;
  try {
    stats.filesRead += 1;
    const legacy = readOpencodeRows(copy.path, rowid?.size ?? 0);
    const v2 = readOpencodeV2Rows(copy.path, updated?.size ?? 0);
    for (const row of [...legacy.rows, ...v2.rows]) {
      if (upsertUsage(db, row, "replace")) stats.rowsWritten += 1;
    }
    setSourceFile(db, opencodeRowidKey(dbPath), legacy.maxRowid, mtimeMs);
    setSourceFile(db, opencodeUpdatedKey(dbPath), v2.maxUpdated, mtimeMs);
  } finally {
    copy.cleanup();
  }
}

const DEVIN_WATERMARK_KEY = `${SOURCES.devinDb}::row_id`;

function ingestDevin(db: Database, stats: IngestStats): void {
  let mtimeMs = 0;
  try {
    const dbMtime = Math.floor(statSync(SOURCES.devinDb).mtimeMs);
    let walMtime = 0;
    try {
      walMtime = Math.floor(statSync(`${SOURCES.devinDb}-wal`).mtimeMs);
    } catch {
      walMtime = 0;
    }
    mtimeMs = Math.max(dbMtime, walMtime);
  } catch {
    return;
  }

  const watermarkRow = db
    .prepare("SELECT size, mtime_ms FROM source_file WHERE path = ?")
    .get(DEVIN_WATERMARK_KEY) as { size: number; mtime_ms: number } | null;

  if (watermarkRow && watermarkRow.mtime_ms === mtimeMs) {
    stats.filesSkipped += 1;
    return;
  }

  const copy = copyDevinDb(SOURCES.devinDb);
  if (!copy) return;
  try {
    stats.filesRead += 1;
    const { rows, maxRowId } = readDevinRows(copy.path, watermarkRow?.size ?? 0);
    for (const row of rows) {
      if (upsertUsage(db, row, "replace")) stats.rowsWritten += 1;
    }
    setSourceFile(db, DEVIN_WATERMARK_KEY, maxRowId, mtimeMs);
  } finally {
    copy.cleanup();
  }
}

export interface AntigravityRoots {
  /** Conversations directory of the Antigravity CLI. */
  cli: string;
  /** T3 providers directory; each hashed child holds its own conversations. */
  t3Providers: string;
}

function antigravityDbs(roots: AntigravityRoots): FileStat[] {
  let hashes: string[] = [];
  try {
    hashes = readdirSync(roots.t3Providers);
  } catch {
    hashes = [];
  }
  const dirs = [roots.cli, ...hashes.map((hash) => join(roots.t3Providers, hash, "antigravity-acp", "conversations"))];
  // Sorted, so the copy that wins a duplicated id does not depend on the run.
  return dirs.flatMap((dir) => listFilesRecursive(dir, ".db")).sort((a, b) => (a.path < b.path ? -1 : 1));
}

/** Ingests Antigravity conversations, one DB at a time, skipping unchanged ones. */
export function ingestAntigravity(
  db: Database,
  stats: IngestStats,
  roots: AntigravityRoots = { cli: SOURCES.antigravityCli, t3Providers: SOURCES.antigravityT3Providers },
): void {
  for (const { path } of antigravityDbs(roots)) {
    const signature = antigravitySignature(path);
    if (sourceFileUnchanged(db, path, signature.size, signature.mtimeMs)) {
      stats.filesSkipped += 1;
      continue;
    }
    try {
      const { rows, undated } = readAntigravityDb(path);
      db.transaction(() => {
        for (const row of rows) {
          // A response id repeats across roots and forks. `max-output` keeps the
          // first copy, so a fork with other step times cannot move it.
          if (upsertUsage(db, row, "max-output")) stats.rowsWritten += 1;
        }
        setSourceFile(db, path, signature.size, signature.mtimeMs);
      })();
      stats.filesRead += 1;
      stats.antigravityUndated += undated;
    } catch {
      stats.antigravityDbErrors += 1;
    }
  }
}
