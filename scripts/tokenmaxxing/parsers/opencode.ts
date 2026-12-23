import { Database } from "bun:sqlite";
import { constants, copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { normalizeModel, normalizeProvider } from "../config";
import { num, parseJsonObject, record, str } from "./types";
import type { RawUsage } from "./types";

/**
 * opencode assistant message row -> usage row.
 *
 * The provider always comes from `providerID`; it is never inferred from the
 * model id (opencode, nan and tokenrouter all serve shared models).
 */
export function mapOpencodeRow(id: string, data: string, sessionId?: string): RawUsage | null {
  const obj = parseJsonObject(data);
  if (!obj) return null;
  if (str(obj.role) !== "assistant") return null;

  const tokens = record(obj.tokens);
  if (!tokens) return null;

  const cache = record(tokens.cache);
  const time = record(obj.time);
  const timeMs = num(time?.completed) || num(time?.created);
  if (timeMs <= 0) return null;

  const model = str(obj.modelID);
  if (!model) return null;

  const cost = num(obj.cost);
  // The real session lives in the message table's session_id column; the JSON
  // payload carries no sessionID. The message id is only a last resort.
  const resolvedSession = sessionId || str(obj.sessionID) || id;
  const reasoningTokens = num(tokens.reasoning);

  return {
    agent: "opencode",
    provider: normalizeProvider(obj.providerID),
    model: normalizeModel(model),
    externalId: id,
    inputTokens: num(tokens.input),
    cacheReadTokens: cache ? num(cache.read) : 0,
    cacheWriteTokens: cache ? num(cache.write) : 0,
    // OpenCode's `output` excludes reasoning, which is billed as output.
    outputTokens: num(tokens.output) + reasoningTokens,
    reasoningTokens,
    reportedCostUsd: cost > 0 ? cost : 0,
    occurredAt: new Date(timeMs).toISOString(),
    sessionId: resolvedSession,
  };
}

export interface OpencodeCopy {
  path: string;
  cleanup: () => void;
}

/**
 * Copies the live DB (plus WAL/SHM) into a temp dir so the collector never
 * touches a database another process is writing to.
 */
export function copyOpencodeDb(sourcePath: string): OpencodeCopy | null {
  if (!existsSync(sourcePath)) return null;
  const dir = mkdtempSync(join(tmpdir(), "tokenmaxxing-opencode-"));
  const target = join(dir, basename(sourcePath));
  try {
    // Copy-on-write clone where supported: the DB is over 2 GB.
    copyFileSync(sourcePath, target, constants.COPYFILE_FICLONE);
    for (const suffix of ["-wal", "-shm"]) {
      const sidecar = `${sourcePath}${suffix}`;
      if (existsSync(sidecar)) copyFileSync(sidecar, `${target}${suffix}`, constants.COPYFILE_FICLONE);
    }
  } catch {
    rmSync(dir, { recursive: true, force: true });
    return null;
  }
  return {
    path: target,
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  };
}

function hasTable(db: Database, name: string): boolean {
  return db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name) !== null;
}

/** A v2 row that carries usage supersedes the legacy row with the same id. */
const NOT_SUPERSEDED = `AND NOT EXISTS (
  SELECT 1 FROM session_message s
  WHERE s.id = message.id AND s.type = 'assistant'
    AND json_extract(s.data, '$.model.id') IS NOT NULL
    AND COALESCE(json_extract(s.data, '$.tokens.input'), 0) + COALESCE(json_extract(s.data, '$.tokens.output'), 0)
      + COALESCE(json_extract(s.data, '$.tokens.reasoning'), 0) + COALESCE(json_extract(s.data, '$.tokens.cache.read'), 0)
      + COALESCE(json_extract(s.data, '$.tokens.cache.write'), 0) > 0
)`;

export interface OpencodeReadResult {
  rows: RawUsage[];
  maxRowid: number;
}

/** Reads legacy assistant messages past the rowid watermark, in rowid order. */
export function readOpencodeRows(dbPath: string, afterRowid: number): OpencodeReadResult {
  const db = new Database(dbPath);
  try {
    if (!hasTable(db, "message")) return { rows: [], maxRowid: afterRowid };
    const skip = hasTable(db, "session_message") ? NOT_SUPERSEDED : "";
    const rows = db
      .prepare(`SELECT rowid, id, session_id, data FROM message WHERE rowid > ? ${skip} ORDER BY rowid`)
      .all(afterRowid) as { rowid: number; id: string; session_id: string | null; data: string }[];

    const out: RawUsage[] = [];
    let maxRowid = afterRowid;
    for (const row of rows) {
      if (row.rowid > maxRowid) maxRowid = row.rowid;
      const mapped = mapOpencodeRow(str(row.id), str(row.data), str(row.session_id));
      if (mapped) out.push(mapped);
    }
    return { rows: out, maxRowid };
  } finally {
    db.close();
  }
}

export interface OpencodeV2ReadResult {
  rows: RawUsage[];
  maxUpdated: number;
}

/**
 * Reads `session_message` assistant rows updated at or after the watermark.
 * Rows are updated in place, so the watermark is `time_updated` (inclusive),
 * never rowid. Only the usage fields are extracted, not the message payload.
 */
export function readOpencodeV2Rows(dbPath: string, sinceUpdated: number): OpencodeV2ReadResult {
  const db = new Database(dbPath);
  try {
    if (!hasTable(db, "session_message")) return { rows: [], maxUpdated: sinceUpdated };
    const rows = db
      .prepare(
        `SELECT id, session_id, time_updated,
           json_extract(data, '$.model.providerID') AS provider,
           json_extract(data, '$.model.id') AS model,
           json_extract(data, '$.tokens.input') AS input,
           json_extract(data, '$.tokens.output') AS output,
           json_extract(data, '$.tokens.reasoning') AS reasoning,
           json_extract(data, '$.tokens.cache.read') AS cache_read,
           json_extract(data, '$.tokens.cache.write') AS cache_write,
           json_extract(data, '$.cost') AS cost,
           json_extract(data, '$.time.completed') AS completed,
           json_extract(data, '$.time.created') AS created
         FROM session_message
         WHERE type = 'assistant' AND time_updated >= ? AND json_valid(data)`,
      )
      .all(sinceUpdated) as Record<string, unknown>[];

    const out: RawUsage[] = [];
    let maxUpdated = sinceUpdated;
    for (const row of rows) {
      maxUpdated = Math.max(maxUpdated, num(row.time_updated));
      const id = str(row.id);
      const model = str(row.model);
      const timeMs = num(row.completed) || num(row.created);
      if (!id || !model || timeMs <= 0) continue;
      const reasoningTokens = num(row.reasoning);
      const cost = num(row.cost);
      out.push({
        agent: "opencode",
        provider: normalizeProvider(row.provider),
        model: normalizeModel(model),
        externalId: id,
        inputTokens: num(row.input),
        cacheReadTokens: num(row.cache_read),
        cacheWriteTokens: num(row.cache_write),
        outputTokens: num(row.output) + reasoningTokens,
        reasoningTokens,
        reportedCostUsd: cost > 0 ? cost : 0,
        occurredAt: new Date(timeMs).toISOString(),
        // Never the message id: that reads as the broken legacy state.
        sessionId: str(row.session_id),
      });
    }
    return { rows: out, maxUpdated };
  } finally {
    db.close();
  }
}
