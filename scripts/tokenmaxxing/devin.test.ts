import { describe, expect, test } from "bun:test";
import { mapDevinNode } from "./parsers/devin";

function chatMessage(overrides: Record<string, unknown> = {}, metrics: Record<string, unknown> = {}): string {
  return JSON.stringify({
    role: "assistant",
    metadata: {
      generation_model: "swe-2-1-high",
      request_id: "req_123",
      created_at: "2026-11-24T16:00:00.000Z",
      metrics: {
        input_tokens: 100,
        cache_read_tokens: 200,
        cache_creation_tokens: 50,
        output_tokens: 25,
        ...metrics,
      },
      ...overrides,
    },
  });
}

describe("devin parser", () => {
  test("maps assistant usage metrics and dedupe identity", () => {
    expect(mapDevinNode(7, "session-1", chatMessage())).toMatchObject({
      agent: "devin",
      provider: "devin",
      model: "swe-2-1-high",
      externalId: "req_123",
      inputTokens: 100,
      cacheReadTokens: 200,
      cacheWriteTokens: 50,
      outputTokens: 25,
      reasoningTokens: 0,
      reportedCostUsd: 0,
      occurredAt: "2026-11-24T16:00:00.000Z",
      sessionId: "session-1",
    });
  });

  test("different rows with the same request id keep the same external id", () => {
    const first = mapDevinNode(7, "session-1", chatMessage());
    const second = mapDevinNode(8, "session-1", chatMessage({ started_generation_at: "2026-11-24T16:00:01.000Z" }));
    expect(first?.externalId).toBe("req_123");
    expect(second?.externalId).toBe("req_123");
  });

  test("falls back to the session model and row timestamp", () => {
    const raw = JSON.stringify({
      role: "assistant",
      metadata: {
        metrics: { input_tokens: 1, output_tokens: 2 },
      },
    });
    expect(mapDevinNode(9, "session-1", raw, "swe-2-high", 1764000000)).toMatchObject({
      model: "swe-2-high",
      externalId: "devin-node-9",
      inputTokens: 1,
      outputTokens: 2,
      occurredAt: new Date(1764000000 * 1000).toISOString(),
    });
  });

  test("ignores non-assistant rows, missing metrics and zero-usage rows", () => {
    expect(mapDevinNode(1, "s", JSON.stringify({ role: "user", metadata: {} }))).toBeNull();
    expect(mapDevinNode(1, "s", JSON.stringify({ role: "assistant", metadata: {} }))).toBeNull();
    expect(
      mapDevinNode(
        1,
        "s",
        chatMessage({}, { input_tokens: 0, cache_read_tokens: 0, cache_creation_tokens: 0, output_tokens: 0 }),
      ),
    ).toBeNull();
  });
});
