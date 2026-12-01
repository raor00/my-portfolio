import { Database } from "bun:sqlite";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { normalizeModel, normalizeProvider } from "../config";
import { num, parseJsonObject, record, str } from "./types";
import type { RawUsage } from "./types";

/**
 * Devin CLI (`~/.local/share/devin/cli/sessions.db`) assistant message_node -> usage row.
 *
 * Multiple message_nodes can share the same `metadata.request_id` (e.g. reasoning + final
 * message or forest copies), so `externalId` is keyed on `request_id` to deduplicate cleanly.
 */
export function mapDevinNode(
  rowId: number,
  sessionId: string,
  chatMessage: string,
  sessionModel?: string,
  createdAtSec?: number,
): RawUsage | null {
  const msg = parseJsonObject(chatMessage);
  if (!msg) return null;
  if (str(msg.role) !== "assistant") return null;

  const meta = record(msg.metadata);
  if (!meta) return null;

  const metrics = record(meta.metrics);
  if (!metrics) return null;

  const inputTokens = num(metrics.input_tokens);
  const cacheReadTokens = num(metrics.cache_read_tokens);
  const cacheWriteTokens = num(metrics.cache_creation_tokens);
  const outputTokens = num(metrics.output_tokens);
  if (inputTokens === 0 && cacheReadTokens === 0 && cacheWriteTokens === 0 && outputTokens === 0) {
    return null;
  }

  const rawModel = str(meta.generation_model) || sessionModel || "";
  if (!rawModel) return null;

  const rawOccurredAt = str(meta.created_at) || str(meta.started_generation_at);
  let occurredAt = "";
  if (rawOccurredAt) {
    const parsed = Date.parse(rawOccurredAt);
    if (Number.isFinite(parsed)) occurredAt = new Date(parsed).toISOString();
  }
  if (!occurredAt && createdAtSec && createdAtSec > 0) {
    occurredAt = new Date(createdAtSec * 1000).toISOString();
  }
  if (!occurredAt) return null;

  const requestId = str(meta.request_id);
  const externalId = requestId || `devin-node-${rowId}`;

  return {
    agent: "devin",
    provider: normalizeProvider("devin"),
    model: normalizeModel(rawModel),
    externalId,
    inputTokens,
    cacheReadTokens,
    cacheWriteTokens,
    outputTokens,
    reasoningTokens: 0,
    reportedCostUsd: 0,
    occurredAt,
    sessionId: sessionId || externalId,
  };
}

export interface DevinCopy {
  path: string;
  cleanup: () => void;
}

/** Copies the live Devin SQLite DB (plus WAL/SHM) into a temp dir. */
export function copyDevinDb(sourcePath: string): DevinCopy | null {
  if (!existsSync(sourcePath)) return null;
  const dir = mkdtempSync(join(tmpdir(), "tokenmaxxing-devin-"));
  const target = join(dir, basename(sourcePath));
  try {
    copyFileSync(sourcePath, target);
    for (const suffix of ["-wal", "-shm"]) {
      const sidecar = `${sourcePath}${suffix}`;
      if (existsSync(sidecar)) copyFileSync(sidecar, `${target}${suffix}`);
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

export interface DevinReadResult {
  rows: RawUsage[];
  maxRowId: number;
}

/** Reads assistant message_nodes past the row_id watermark, in row_id order. */
export function readDevinRows(dbPath: string, afterRowId: number): DevinReadResult {
  const db = new Database(dbPath, { readonly: true });
  try {
    const rows = db
      .prepare(
        `SELECT m.row_id, m.session_id, m.chat_message, m.created_at, s.model AS session_model
         FROM message_nodes m
         LEFT JOIN sessions s ON s.id = m.session_id
         WHERE m.row_id > ?
         ORDER BY m.row_id`,
      )
      .all(afterRowId) as {
      row_id: number;
      session_id: string;
      chat_message: string;
      created_at: number;
      session_model: string | null;
    }[];

    const out: RawUsage[] = [];
    let maxRowId = afterRowId;
    for (const row of rows) {
      if (row.row_id > maxRowId) maxRowId = row.row_id;
      const mapped = mapDevinNode(
        row.row_id,
        str(row.session_id),
        str(row.chat_message),
        str(row.session_model),
        row.created_at,
      );
      if (mapped) out.push(mapped);
    }
    return { rows: out, maxRowId };
  } finally {
    db.close();
  }
}
