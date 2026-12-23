import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdtempSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { copyOpencodeDb, mapOpencodeRow, readOpencodeRows } from "./parsers/opencode";
import { includeOpencodeReasoningOnce, ingestOpencode, resetBrokenOpencodeSessions, type IngestStats } from "./ingest";
import { openLedger, upsertUsage } from "./ledger";

function messageData(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    role: "assistant",
    providerID: "nan",
    modelID: "glm5.3",
    cost: 0,
    tokens: { input: 100, output: 50, reasoning: 10, cache: { read: 200, write: 300 } },
    time: { created: 1_700_000_000_000, completed: 1_700_000_030_000 },
    ...overrides,
  });
}

describe("opencode parser", () => {
  test("maps an assistant row, taking the provider from providerID", () => {
    const row = mapOpencodeRow("msg_1", messageData(), "ses_abc");
    expect(row).toMatchObject({
      agent: "opencode",
      provider: "nan",
      model: "glm5.3",
      externalId: "msg_1",
      inputTokens: 100,
      cacheReadTokens: 200,
      cacheWriteTokens: 300,
      // OpenCode's `output` excludes reasoning (its `total` adds both), so the
      // ledger output is 50 + 10.
      outputTokens: 60,
      reasoningTokens: 10,
      reportedCostUsd: 0,
    });
    expect(row?.occurredAt).toBe(new Date(1_700_000_030_000).toISOString());
    expect(row?.sessionId).toBe("ses_abc");
  });

  test("prefers the session_id column over the payload and the message id", () => {
    expect(mapOpencodeRow("msg_1", messageData(), "ses_column")?.sessionId).toBe("ses_column");
    // The payload has no sessionID on real rows; fall back to the message id.
    expect(mapOpencodeRow("msg_1", messageData())?.sessionId).toBe("msg_1");
    expect(
      mapOpencodeRow("msg_1", messageData({ sessionID: "ses_payload" }))?.sessionId,
    ).toBe("ses_payload");
  });

  test("two messages from the same session count as one session", () => {
    const first = mapOpencodeRow("msg_a", messageData(), "ses_same")!;
    const second = mapOpencodeRow("msg_b", messageData(), "ses_same")!;
    expect(first.externalId).not.toBe(second.externalId);
    expect(new Set([first.sessionId, second.sessionId])).toEqual(new Set(["ses_same"]));
  });

  test("never infers the provider from the model id", () => {
    const row = mapOpencodeRow("msg_2", messageData({ providerID: "tokenrouter", modelID: "gpt-5" }));
    expect(row?.provider).toBe("tokenrouter");
  });

  test("uses time.completed, then time.created", () => {
    const onlyCreated = mapOpencodeRow("msg_3", messageData({ time: { created: 1_600_000_000_000 } }));
    expect(onlyCreated?.occurredAt).toBe(new Date(1_600_000_000_000).toISOString());
  });

  test("keeps a reported cost only when it is above zero", () => {
    expect(mapOpencodeRow("msg_4", messageData({ cost: 1.25 }))?.reportedCostUsd).toBe(1.25);
    expect(mapOpencodeRow("msg_5", messageData({ cost: 0 }))?.reportedCostUsd).toBe(0);
  });

  test("ignores user rows", () => {
    expect(mapOpencodeRow("msg_6", messageData({ role: "user" }))).toBeNull();
  });

  test("the copy reader takes the session from the message table column", () => {
    const dir = mkdtempSync(join(tmpdir(), "tokenmaxxing-opencode-"));
    const source = join(dir, "opencode.db");
    const db = new Database(source, { create: true });
    db.exec("CREATE TABLE message (id TEXT, session_id TEXT, data TEXT, time_updated INTEGER)");
    const insert = db.prepare("INSERT INTO message (id, session_id, data, time_updated) VALUES (?, ?, ?, ?)");
    insert.run("m1", "ses_one", messageData(), 1);
    insert.run("m2", "ses_one", messageData({ tokens: { input: 1, output: 1, cache: { read: 0, write: 0 } } }), 2);
    insert.run("m3", "ses_two", messageData(), 3);
    db.close();

    const copy = copyOpencodeDb(source);
    try {
      const read = readOpencodeRows(copy!.path, 0);
      expect(read.rows.map((row) => row.sessionId)).toEqual(["ses_one", "ses_one", "ses_two"]);
      expect(new Set(read.rows.map((row) => row.sessionId)).size).toBe(2);
      expect(read.rows[0].externalId).toBe("m1");
    } finally {
      copy!.cleanup();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("the migration wipes message-id sessions and the watermark", () => {
    const db = openLedger(":memory:");
    try {
      upsertUsage(db, {
        agent: "opencode",
        provider: "opencode-zen",
        model: "m",
        externalId: "msg_broken",
        inputTokens: 1,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        outputTokens: 1,
        reasoningTokens: 0,
        reportedCostUsd: 0,
        occurredAt: "2026-11-01T00:00:00.000Z",
        sessionId: "msg_broken",
      });
      expect(resetBrokenOpencodeSessions(db)).toBe(1);
      const left = db.prepare("SELECT COUNT(*) AS count FROM usage WHERE agent = 'opencode'").get() as { count: number };
      expect(left.count).toBe(0);
      // Idempotent: nothing left to reset.
      expect(resetBrokenOpencodeSessions(db)).toBe(0);
    } finally {
      db.close();
    }
  });

  test("reads the copy incrementally by rowid watermark", () => {
    const dir = mkdtempSync(join(tmpdir(), "tokenmaxxing-opencode-"));
    const source = join(dir, "opencode.db");
    const db = new Database(source, { create: true });
    db.exec("CREATE TABLE message (id TEXT, session_id TEXT, data TEXT, time_updated INTEGER)");
    const insert = db.prepare("INSERT INTO message (id, session_id, data, time_updated) VALUES (?, ?, ?, ?)");
    insert.run("m1", "ses_one", messageData(), 1);
    insert.run("m2", "ses_one", messageData({ role: "user" }), 2);
    insert.run("m3", "ses_two", messageData({ providerID: "opencode" }), 3);
    db.close();

    const copy = copyOpencodeDb(source);
    expect(copy).not.toBeNull();
    try {
      const first = readOpencodeRows(copy!.path, 0);
      expect(first.rows.map((row) => row.externalId)).toEqual(["m1", "m3"]);
      expect(first.rows[1].provider).toBe("opencode-zen");
      expect(first.maxRowid).toBe(3);

      const second = readOpencodeRows(copy!.path, first.maxRowid);
      expect(second.rows).toEqual([]);
      expect(second.maxRowid).toBe(3);
    } finally {
      copy!.cleanup();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

const T0 = 1_700_000_000_000;

function v2Data(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    model: { providerID: "nan", id: "glm5.3" },
    tokens: { input: 100, output: 50, reasoning: 10, cache: { read: 200, write: 300 } },
    cost: 0,
    time: { created: T0, completed: T0 + 30_000 },
    ...overrides,
  });
}

interface Fixture {
  dir: string;
  path: string;
  exec: (fn: (db: Database) => void) => void;
}

/** A synthetic opencode.db; `tables` selects which message formats exist. */
function fixture(tables: ("message" | "session_message")[] = ["message", "session_message"]): Fixture {
  const dir = mkdtempSync(join(tmpdir(), "tokenmaxxing-opencode-"));
  const path = join(dir, "opencode.db");
  let tick = 0;
  const exec = (fn: (db: Database) => void) => {
    const db = new Database(path, { create: true });
    fn(db);
    db.close();
    // Distinct mtimes even when two writes land in the same millisecond.
    tick += 1;
    utimesSync(path, new Date(T0 + tick * 1000), new Date(T0 + tick * 1000));
  };
  exec((db) => {
    if (tables.includes("message")) db.exec("CREATE TABLE message (id TEXT PRIMARY KEY, session_id TEXT, data TEXT)");
    if (tables.includes("session_message")) {
      db.exec(
        "CREATE TABLE session_message (id TEXT PRIMARY KEY, session_id TEXT, type TEXT, time_created INTEGER, time_updated INTEGER, data TEXT)",
      );
    }
  });
  return { dir, path, exec };
}

function putV2(db: Database, id: string, updated: number, data = v2Data(), type = "assistant"): void {
  db.prepare("INSERT OR REPLACE INTO session_message VALUES (?, 'ses_v2', ?, ?, ?, ?)").run(id, type, T0, updated, data);
}

function putLegacy(db: Database, id: string, data = messageData()): void {
  db.prepare("INSERT INTO message VALUES (?, 'ses_legacy', ?)").run(id, data);
}

function emptyStats(): IngestStats {
  return {
    filesRead: 0,
    filesSkipped: 0,
    rowsWritten: 0,
    rowsTotal: 0,
    perAgent: {},
    statsRows: 0,
    statsDatesSkipped: 0,
    statsCacheMissing: false,
  };
}

function ledgerRows(db: Database) {
  return db
    .prepare(
      "SELECT external_id, provider, model, session_id, input_tokens, cache_read_tokens, cache_write_tokens, output_tokens, reasoning_tokens FROM usage ORDER BY external_id",
    )
    .all() as Record<string, unknown>[];
}

function withLedger(source: Fixture, run: (ledger: Database) => void): void {
  const ledger = openLedger(":memory:");
  try {
    run(ledger);
  } finally {
    ledger.close();
    rmSync(source.dir, { recursive: true, force: true });
  }
}

describe("opencode session_message (v2)", () => {
  test("maps a v2 assistant row, folding reasoning into output", () => {
    const source = fixture();
    source.exec((db) => {
      putV2(db, "m1", 1);
      putV2(db, "u1", 2, v2Data(), "user");
      putV2(db, "failed", 3, v2Data({ tokens: undefined }));
    });
    withLedger(source, (ledger) => {
      ingestOpencode(ledger, emptyStats(), source.path);
      expect(ledgerRows(ledger)).toEqual([
        {
          external_id: "m1",
          provider: "nan",
          model: "glm5.3",
          session_id: "ses_v2",
          input_tokens: 100,
          cache_read_tokens: 200,
          cache_write_tokens: 300,
          output_tokens: 60,
          reasoning_tokens: 10,
        },
      ]);
    });
  });

  test("picks up a row updated in place on the next run", () => {
    const source = fixture();
    source.exec((db) => {
      putV2(db, "m1", 10, v2Data({ tokens: { input: 1, output: 1 } }));
      putV2(db, "m2", 20);
    });
    withLedger(source, (ledger) => {
      ingestOpencode(ledger, emptyStats(), source.path);
      // Same rowid-independent identity, later time_updated.
      source.exec((db) => {
        db.prepare("UPDATE session_message SET data = ?, time_updated = 30 WHERE id = 'm1'").run(
          v2Data({ tokens: { input: 7, output: 9 } }),
        );
      });
      ingestOpencode(ledger, emptyStats(), source.path);
      const rows = ledgerRows(ledger);
      expect(rows.length).toBe(2);
      expect(rows[0]).toMatchObject({ external_id: "m1", input_tokens: 7, output_tokens: 9 });
    });
  });

  test("counts a legacy and v2 copy of one id once, whichever is read first", () => {
    const better = v2Data({ tokens: { input: 500, output: 1 } });
    for (const legacyFirst of [true, false]) {
      const source = fixture();
      const legacy = (db: Database) => putLegacy(db, "m1");
      const v2 = (db: Database) => putV2(db, "m1", 5, better);
      source.exec(legacyFirst ? legacy : v2);
      withLedger(source, (ledger) => {
        ingestOpencode(ledger, emptyStats(), source.path);
        source.exec(legacyFirst ? v2 : legacy);
        ingestOpencode(ledger, emptyStats(), source.path);
        expect(ledgerRows(ledger)).toMatchObject([{ external_id: "m1", input_tokens: 500, session_id: "ses_v2" }]);
      });
    }
  });

  test("keeps the legacy row when the v2 copy carries no usage", () => {
    const source = fixture();
    source.exec((db) => {
      putLegacy(db, "m1");
      putV2(db, "m1", 5, v2Data({ tokens: undefined }));
    });
    withLedger(source, (ledger) => {
      ingestOpencode(ledger, emptyStats(), source.path);
      expect(ledgerRows(ledger)).toMatchObject([{ external_id: "m1", input_tokens: 100, output_tokens: 60 }]);
    });
  });

  test("works when either table is missing", () => {
    for (const table of ["message", "session_message"] as const) {
      const source = fixture([table]);
      source.exec((db) => (table === "message" ? putLegacy(db, "m1") : putV2(db, "m1", 1)));
      withLedger(source, (ledger) => {
        ingestOpencode(ledger, emptyStats(), source.path);
        expect(ledgerRows(ledger).length).toBe(1);
      });
    }
  });

  test("skips an unchanged database, but not when only the -wal changed", () => {
    const source = fixture();
    const writer = new Database(source.path);
    writer.exec("PRAGMA journal_mode = WAL; PRAGMA wal_autocheckpoint = 0;");
    putV2(writer, "m1", 1);
    withLedger(source, (ledger) => {
      try {
        const frozen = new Date(T0);
        utimesSync(source.path, frozen, frozen);
        ingestOpencode(ledger, emptyStats(), source.path);
        const again = emptyStats();
        ingestOpencode(ledger, again, source.path);
        expect(again.filesSkipped).toBe(1);

        putV2(writer, "m2", 2);
        utimesSync(source.path, frozen, frozen);
        const later = new Date(Date.now() + 5000);
        utimesSync(`${source.path}-wal`, later, later);
        ingestOpencode(ledger, emptyStats(), source.path);
        expect(ledgerRows(ledger).length).toBe(2);
      } finally {
        writer.close();
      }
    });
  });

  test("adds reasoning to pre-existing opencode rows exactly once", () => {
    const ledger = openLedger(":memory:");
    const base = {
      provider: "nan",
      model: "m",
      inputTokens: 1,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
      outputTokens: 50,
      reasoningTokens: 10,
      reportedCostUsd: 0,
      occurredAt: "2026-11-01T00:00:00.000Z",
      sessionId: "ses",
    };
    try {
      upsertUsage(ledger, { ...base, agent: "opencode", externalId: "gone-from-source" });
      upsertUsage(ledger, { ...base, agent: "pi", externalId: "other" });
      expect(includeOpencodeReasoningOnce(ledger)).toBe(1);
      expect(includeOpencodeReasoningOnce(ledger)).toBe(0);
      expect(ledgerRows(ledger).map((row) => row.output_tokens)).toEqual([60, 50]);
    } finally {
      ledger.close();
    }
  });
});
