/**
 * Antigravity (Gemini) CLI and T3-hosted conversations: one SQLite DB per
 * conversation, with protobuf blobs. Only the usage fields are decoded; the
 * conversation content is never read.
 *
 * gen_metadata(idx, data): data.1 = generation M; M.4 = usage (2 uncached
 * input, 3 output including thinking, 5 cache read, 9 thinking, 11 response
 * id); M.19 = model id; M.20 = repeated {1: key, 2: value}.
 * steps(idx, metadata): metadata.1.1 = epoch seconds.
 */
import { Database } from "bun:sqlite";
import { constants, copyFileSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { normalizeModel } from "../config";
import type { RawUsage } from "./types";

export type Field = [field: number, value: number | Uint8Array];

/** Minimal protobuf wire reader. Throws on truncated or unsupported input. */
export function decodeFields(bytes: Uint8Array): Field[] {
  const fields: Field[] = [];
  let offset = 0;

  // Arithmetic instead of shifts: JS bit operators truncate to 32 bits.
  const varint = (): number => {
    let value = 0;
    let scale = 1;
    for (;;) {
      if (offset >= bytes.length) throw new Error("truncated varint");
      const byte = bytes[offset++];
      value += (byte & 0x7f) * scale;
      if (byte < 0x80) return value;
      scale *= 128;
    }
  };
  const take = (length: number): Uint8Array => {
    if (offset + length > bytes.length) throw new Error("truncated field");
    const slice = bytes.subarray(offset, offset + length);
    offset += length;
    return slice;
  };

  while (offset < bytes.length) {
    const tag = varint();
    const field = Math.floor(tag / 8);
    const wire = tag % 8;
    if (wire === 0) fields.push([field, varint()]);
    else if (wire === 2) fields.push([field, take(varint())]);
    else if (wire === 1) fields.push([field, take(8)]);
    else if (wire === 5) fields.push([field, take(4)]);
    else throw new Error("unsupported wire type");
  }
  return fields;
}

function intOf(fields: Field[], field: number): number {
  for (const [key, value] of fields) if (key === field && typeof value === "number") return value;
  return 0;
}

function bytesOf(fields: Field[], field: number): Uint8Array | null {
  for (const [key, value] of fields) if (key === field && typeof value !== "number") return value;
  return null;
}

function textOf(fields: Field[], field: number): string {
  const bytes = bytesOf(fields, field);
  return bytes ? new TextDecoder().decode(bytes) : "";
}

function messageOf(fields: Field[], field: number): Field[] {
  const bytes = bytesOf(fields, field);
  return bytes ? decodeFields(bytes) : [];
}

/** Step timestamp in epoch seconds, or 0 when absent or malformed. */
function stepSeconds(metadata: Uint8Array): number {
  try {
    return intOf(messageOf(decodeFields(metadata), 1), 1);
  } catch {
    return 0;
  }
}

/** Step at `index`, then the next one, then the nearest earlier, then the earliest. */
function timestampFor(steps: Map<number, number>, index: number): number {
  const direct = steps.get(index) || steps.get(index + 1);
  if (direct) return direct;
  let nearest = -Infinity;
  for (const step of steps.keys()) if (step <= index && step > nearest) nearest = step;
  if (nearest !== -Infinity) return steps.get(nearest)!;
  let earliest = 0;
  for (const seconds of steps.values()) if (!earliest || seconds < earliest) earliest = seconds;
  return earliest;
}

/**
 * One generation blob -> usage row. Returns null for malformed or zero-token
 * blobs, and "undated" when no step can date it (a date is never invented).
 */
export function mapAntigravityGeneration(
  data: Uint8Array,
  steps: Map<number, number>,
  conversation: string,
  index: number,
): RawUsage | "undated" | null {
  let generation: Field[];
  let usage: Field[];
  const meta = new Map<string, string>();
  try {
    generation = messageOf(decodeFields(data), 1);
    usage = messageOf(generation, 4);
    for (const [field, value] of generation) {
      if (field !== 20 || typeof value === "number") continue;
      const pair = decodeFields(value);
      meta.set(textOf(pair, 1), textOf(pair, 2));
    }
  } catch {
    return null;
  }

  const inputTokens = intOf(usage, 2);
  const outputTokens = intOf(usage, 3);
  const cacheReadTokens = intOf(usage, 5);
  if (inputTokens + outputTokens + cacheReadTokens === 0) return null;

  const lastStep = Number.parseInt(meta.get("last_step_index") ?? "", 10);
  const seconds = timestampFor(steps, Number.isNaN(lastStep) ? -1 : lastStep);
  if (!seconds) return "undated";

  return {
    agent: "antigravity",
    provider: "antigravity",
    model: normalizeModel(textOf(generation, 19)),
    externalId: textOf(usage, 11) || meta.get("request_id") || `${conversation}:${index}`,
    inputTokens,
    cacheReadTokens,
    cacheWriteTokens: 0,
    outputTokens,
    reasoningTokens: intOf(usage, 9),
    reportedCostUsd: 0,
    occurredAt: new Date(seconds * 1000).toISOString(),
    sessionId: conversation,
  };
}

/** Change signature of a conversation DB, covering its -wal file. */
export function antigravitySignature(path: string): { size: number; mtimeMs: number } {
  let size = 0;
  let mtimeMs = 0;
  for (const file of [path, `${path}-wal`]) {
    try {
      const info = statSync(file);
      size += info.size;
      mtimeMs = Math.max(mtimeMs, Math.floor(info.mtimeMs));
    } catch {
      // No WAL.
    }
  }
  return { size, mtimeMs };
}

export interface AntigravityReadResult {
  rows: RawUsage[];
  undated: number;
}

/**
 * Reads one conversation from a temporary clone, so the live DB is never
 * opened. Throws when the DB cannot be copied or read.
 */
export function readAntigravityDb(sourcePath: string): AntigravityReadResult {
  const dir = mkdtempSync(join(tmpdir(), "tokenmaxxing-antigravity-"));
  try {
    const target = join(dir, basename(sourcePath));
    copyFileSync(sourcePath, target, constants.COPYFILE_FICLONE);
    for (const suffix of ["-wal", "-shm"]) {
      try {
        copyFileSync(`${sourcePath}${suffix}`, `${target}${suffix}`, constants.COPYFILE_FICLONE);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }
    }

    const db = new Database(target);
    try {
      const tables = new Set(
        (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]).map(
          (row) => row.name,
        ),
      );
      const result: AntigravityReadResult = { rows: [], undated: 0 };
      if (!tables.has("gen_metadata")) return result;

      const steps = new Map<number, number>();
      if (tables.has("steps")) {
        for (const row of db.prepare("SELECT idx, metadata FROM steps").all() as {
          idx: number;
          metadata: Uint8Array | null;
        }[]) {
          const seconds = row.metadata ? stepSeconds(row.metadata) : 0;
          if (seconds) steps.set(row.idx, seconds);
        }
      }

      const conversation = basename(sourcePath, ".db");
      for (const row of db.prepare("SELECT idx, data FROM gen_metadata ORDER BY idx").all() as {
        idx: number;
        data: Uint8Array | null;
      }[]) {
        if (!row.data) continue;
        const mapped = mapAntigravityGeneration(row.data, steps, conversation, row.idx);
        if (mapped === "undated") result.undated += 1;
        else if (mapped) result.rows.push(mapped);
      }
      return result;
    } finally {
      db.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
