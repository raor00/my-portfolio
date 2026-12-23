import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { decodeFields, mapAntigravityGeneration } from "./parsers/antigravity";
import { ingestAntigravity, type IngestStats } from "./ingest";
import { openLedger } from "./ledger";

/* ── Synthetic protobuf encoder ─────────────────────────── */
function varint(value: number): number[] {
  const out: number[] = [];
  let rest = value;
  while (rest >= 128) {
    out.push((rest % 128) + 128);
    rest = Math.floor(rest / 128);
  }
  out.push(rest);
  return out;
}

type Value = number | string | Uint8Array;

function message(...fields: [number, Value][]): Uint8Array {
  const out: number[] = [];
  for (const [field, value] of fields) {
    if (typeof value === "number") {
      out.push(...varint(field * 8), ...varint(value));
      continue;
    }
    const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
    out.push(...varint(field * 8 + 2), ...varint(bytes.length), ...bytes);
  }
  return new Uint8Array(out);
}

interface Gen {
  input?: number;
  cacheRead?: number;
  output?: number;
  thinking?: number;
  responseId?: string;
  model?: string;
  meta?: Record<string, string>;
}

function generation(gen: Gen = {}): Uint8Array {
  const usage: [number, Value][] = [
    [1, 1133],
    [2, gen.input ?? 100],
    [3, gen.output ?? 50],
    [5, gen.cacheRead ?? 200],
    [9, gen.thinking ?? 10],
  ];
  if (gen.responseId !== "") usage.push([11, gen.responseId ?? "resp-1"]);
  const meta = gen.meta ?? { last_step_index: "2", request_id: "req-1", trajectory_id: "tr-1" };
  const fields: [number, Value][] = [
    [4, message(...usage)],
    // Repeats the same usage; must not be summed.
    [17, message([1, message(...usage)])],
    [19, gen.model ?? "gemini-4-neon"],
    ...Object.entries(meta).map(([key, value]): [number, Value] => [20, message([1, key], [2, value])]),
  ];
  return message([1, message(...fields)]);
}

const SECONDS = 1_700_000_000;
const stepMetadata = (seconds: number) => message([1, message([1, seconds])]);

function writeConversation(db: Database, generations: Uint8Array[], steps: [number, number][] = [[2, SECONDS]]): void {
  db.exec("CREATE TABLE IF NOT EXISTS gen_metadata (idx INTEGER PRIMARY KEY, data BLOB)");
  db.exec("CREATE TABLE IF NOT EXISTS steps (idx INTEGER PRIMARY KEY, metadata BLOB)");
  generations.forEach((data, idx) => db.prepare("INSERT OR REPLACE INTO gen_metadata VALUES (?, ?)").run(idx, data));
  for (const [idx, seconds] of steps) {
    db.prepare("INSERT OR REPLACE INTO steps VALUES (?, ?)").run(idx, stepMetadata(seconds));
  }
}

function createDb(path: string, generations: Uint8Array[], steps?: [number, number][]): void {
  const db = new Database(path, { create: true });
  writeConversation(db, generations, steps);
  db.close();
}

interface Roots {
  dir: string;
  cli: string;
  t3Providers: string;
  t3: string;
}

function roots(): Roots {
  const dir = mkdtempSync(join(tmpdir(), "tokenmaxxing-antigravity-"));
  const cli = join(dir, "cli");
  const t3Providers = join(dir, "providers");
  const t3 = join(t3Providers, "0a1b2c", "antigravity-acp", "conversations");
  mkdirSync(cli, { recursive: true });
  mkdirSync(t3, { recursive: true });
  return { dir, cli, t3Providers, t3 };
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
    antigravityUndated: 0,
    antigravityDbErrors: 0,
  };
}

function ledgerRows(db: Database) {
  return db
    .prepare("SELECT external_id, session_id, input_tokens, output_tokens, usage_date FROM usage ORDER BY external_id")
    .all() as Record<string, unknown>[];
}

function withRoots(run: (source: Roots, ledger: Database) => void): void {
  const source = roots();
  const ledger = openLedger(":memory:");
  try {
    run(source, ledger);
  } finally {
    ledger.close();
    rmSync(source.dir, { recursive: true, force: true });
  }
}

const at = (seconds: number) => new Date(seconds * 1000).toISOString();
const map = (data: Uint8Array, steps: [number, number][] = [[2, SECONDS]]) =>
  mapAntigravityGeneration(data, new Map(steps), "conv", 4);

describe("protobuf wire reader", () => {
  test("decodes varints above 2^32, length-delimited and fixed fields", () => {
    const big = 2 ** 40 + 5;
    const bytes = new Uint8Array([
      ...message([3, big], [2, "hi"]),
      ...[4 * 8 + 5, 1, 2, 3, 4],
      ...[5 * 8 + 1, 1, 2, 3, 4, 5, 6, 7, 8],
    ]);
    const fields = decodeFields(bytes);
    expect(fields.map(([field]) => field)).toEqual([3, 2, 4, 5]);
    expect(fields[0][1]).toBe(big);
    expect(new TextDecoder().decode(fields[1][1] as Uint8Array)).toBe("hi");
  });

  test("throws on truncated input", () => {
    expect(() => decodeFields(new Uint8Array([2 * 8 + 2, 10, 1]))).toThrow();
    expect(() => decodeFields(new Uint8Array([8, 128]))).toThrow();
  });
});

describe("antigravity mapping", () => {
  test("maps usage fields without re-adding thinking or field 17", () => {
    expect(map(generation())).toEqual({
      agent: "antigravity",
      provider: "antigravity",
      model: "gemini-4-neon",
      externalId: "resp-1",
      inputTokens: 100,
      cacheReadTokens: 200,
      cacheWriteTokens: 0,
      outputTokens: 50,
      reasoningTokens: 10,
      reportedCostUsd: 0,
      occurredAt: at(SECONDS),
      sessionId: "conv",
    });
  });

  test("falls back from response id to request id to db and idx", () => {
    expect(map(generation({ responseId: "" }))).toMatchObject({ externalId: "req-1" });
    expect(map(generation({ responseId: "", meta: {} }), [[0, SECONDS]])).toMatchObject({ externalId: "conv:4" });
  });

  test("takes the step at last_step_index, then +1, then nearest earlier, then earliest", () => {
    const data = generation();
    expect(map(data, [[2, 20], [3, 30]])).toMatchObject({ occurredAt: at(20) });
    expect(map(data, [[1, 10], [3, 30]])).toMatchObject({ occurredAt: at(30) });
    expect(map(data, [[0, 5], [1, 10], [9, 90]])).toMatchObject({ occurredAt: at(10) });
    expect(map(data, [[8, 80], [9, 90]])).toMatchObject({ occurredAt: at(80) });
  });

  test("reports a row with no timestamp as undated, never inventing a date", () => {
    expect(map(generation(), [])).toBe("undated");
  });

  test("skips zero-token and malformed blobs", () => {
    expect(map(generation({ input: 0, output: 0, cacheRead: 0 }))).toBeNull();
    expect(map(new Uint8Array([255, 255, 255]))).toBeNull();
    expect(map(message([1, message([19, "gemini-4-neon"])]))).toBeNull();
  });
});

describe("antigravity ingest", () => {
  test("counts an id shared by both roots once", () => {
    withRoots((source, ledger) => {
      createDb(join(source.cli, "a.db"), [generation()]);
      createDb(join(source.t3, "b.db"), [generation(), generation({ responseId: "resp-2" })]);
      ingestAntigravity(ledger, emptyStats(), source);
      expect(ledgerRows(ledger).map((row) => [row.external_id, row.session_id])).toEqual([
        ["resp-1", "a"],
        ["resp-2", "b"],
      ]);
    });
  });

  test("a later fork does not move an already counted row", () => {
    withRoots((source, ledger) => {
      createDb(join(source.cli, "a.db"), [generation()]);
      ingestAntigravity(ledger, emptyStats(), source);
      createDb(join(source.t3, "fork.db"), [generation()], [[2, SECONDS + 7 * 86400]]);
      ingestAntigravity(ledger, emptyStats(), source);
      expect(ledgerRows(ledger)).toMatchObject([{ session_id: "a" }]);
    });
  });

  test("an unreadable DB does not abort the run and is not marked read", () => {
    withRoots((source, ledger) => {
      writeFileSync(join(source.cli, "bad.db"), "not a database, long enough to be rejected by sqlite".repeat(20));
      createDb(join(source.cli, "good.db"), [generation(), new Uint8Array([255])]);
      const stats = emptyStats();
      ingestAntigravity(ledger, stats, source);
      expect(stats.antigravityDbErrors).toBe(1);
      expect(ledgerRows(ledger).length).toBe(1);
      const again = emptyStats();
      ingestAntigravity(ledger, again, source);
      expect(again).toMatchObject({ antigravityDbErrors: 1, filesSkipped: 1 });
    });
  });

  test("counts undated rows", () => {
    withRoots((source, ledger) => {
      createDb(join(source.cli, "a.db"), [generation()], []);
      const stats = emptyStats();
      ingestAntigravity(ledger, stats, source);
      expect(stats.antigravityUndated).toBe(1);
    });
  });

  test("re-reads a DB when only its -wal changed", () => {
    withRoots((source, ledger) => {
      const writer = new Database(join(source.cli, "a.db"), { create: true });
      try {
        writer.exec("PRAGMA journal_mode = WAL; PRAGMA wal_autocheckpoint = 0;");
        writeConversation(writer, [generation()]);
        ingestAntigravity(ledger, emptyStats(), source);
        const skipped = emptyStats();
        ingestAntigravity(ledger, skipped, source);
        expect(skipped.filesSkipped).toBe(1);

        writer.prepare("INSERT INTO gen_metadata VALUES (9, ?)").run(generation({ responseId: "resp-9" }));
        ingestAntigravity(ledger, emptyStats(), source);
        expect(ledgerRows(ledger).length).toBe(2);
      } finally {
        writer.close();
      }
    });
  });

  test("missing source directories are fine", () => {
    withRoots((source, ledger) => {
      const stats = emptyStats();
      ingestAntigravity(ledger, stats, { cli: join(source.dir, "no"), t3Providers: join(source.dir, "nope") });
      expect(stats.filesRead).toBe(0);
    });
  });
});
