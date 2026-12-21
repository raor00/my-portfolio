import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { POST } from "./route";

const originalFetch = globalThis.fetch;
const originalKey = process.env.RESEND_API_KEY;
let sent: { url: string; body: Record<string, unknown> }[] = [];
let resendStatus = 200;

beforeEach(() => {
  sent = [];
  resendStatus = 200;
  process.env.RESEND_API_KEY = "test-key";
  // Nothing may leave the machine: any unexpected URL fails the test.
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const isResend = url === "https://api.resend.com/emails";
    if (!isResend && !url.startsWith("https://formsubmit.co/ajax/")) throw new Error(`Unexpected request: ${url}`);
    sent.push({ url, body: JSON.parse(String(init?.body)) as Record<string, unknown> });
    return new Response("{}", { status: isResend ? resendStatus : 200 });
  }) as typeof fetch;
});

afterAll(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = originalKey;
});

const valid = { nombre: "Ana", email: "ana@example.com", mensaje: "Necesito un sistema", servicio: "erp" };
let ip = 0;

function submit(body: unknown, headers: Record<string, string> = {}) {
  ip += 1;
  return POST(
    new Request("https://roviedo.dev/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", host: "roviedo.dev", "x-forwarded-for": `10.0.0.${ip}`, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

const origen = { utm_source: "ig", utm_campaign: "launch", referrer: "l.instagram.com", landing: "/contacto" };

describe("POST /api/contact", () => {
  test("adds the attribution to the Resend email", async () => {
    const response = await submit({ ...valid, origen });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(sent).toHaveLength(1);
    for (const line of ["utm_source: ig", "utm_campaign: launch", "referrer: l.instagram.com", "landing: /contacto"]) {
      expect(sent[0].body.text).toContain(line);
      expect(sent[0].body.html).toContain(line);
    }
  });

  test("adds the attribution to the FormSubmit fallback", async () => {
    delete process.env.RESEND_API_KEY;
    expect((await submit({ ...valid, origen })).status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0].url).toStartWith("https://formsubmit.co/ajax/");
    expect(sent[0].body).toMatchObject({ origen_utm_source: "ig", origen_landing: "/contacto", servicio: "erp" });
  });

  test("leaves the email untouched without attribution", async () => {
    await submit(valid);
    expect(sent[0].body.text).not.toContain("Origen");
    expect(sent[0].body.html).not.toContain("Origen");
  });

  test("neutralises a malicious origen", async () => {
    const malicious =
      '{"__proto__":{"isAdmin":true},"_subject":"pwned","utm_source":"<img src=x onerror=alert(1)>","utm_medium":{"a":{"b":1}},' +
      `"utm_campaign":"${"z".repeat(10_000)}","utm_term":"a\\r\\nBcc: evil@example.com","referrer":"https://evil.test/?t=secret"}`;
    for (const key of ["test-key", ""]) {
      process.env.RESEND_API_KEY = key;
      sent = [];
      const response = await submit(`{"nombre":"Ana","email":"ana@example.com","mensaje":"Necesito un sistema","origen":${malicious}}`);
      expect(response.status).toBe(200);
      const body = sent[0].body;
      expect(JSON.stringify(body)).not.toContain("secret");
      expect(JSON.stringify(body)).not.toContain("z".repeat(101));
      expect(JSON.stringify(body)).not.toContain("isAdmin");
      expect(body._subject ?? body.subject).not.toContain("pwned");
      if (key) {
        expect(body.html).not.toContain("<img");
        expect(body.html).toContain("&lt;img");
        expect(body.text).toContain("utm_term: aBcc: evil@example.com");
        expect(body.text).not.toContain("\nBcc:");
      } else {
        expect(body.origen_utm_term).toBe("aBcc: evil@example.com");
        expect("origen_utm_medium" in body).toBe(false);
      }
    }
    expect(({} as Record<string, unknown>).isAdmin).toBeUndefined();
  });

  test("accepts and drops the honeypot without sending", async () => {
    const response = await submit({ ...valid, website: "http://spam.test" });
    expect(await response.json()).toEqual({ ok: true });
    expect(sent).toHaveLength(0);
  });

  test("rejects a bad email, a bad body and another origin", async () => {
    expect((await submit({ ...valid, email: "nope" })).status).toBe(400);
    expect((await submit("{not json")).status).toBe(400);
    expect((await submit("null")).status).toBe(400);
    expect((await submit(valid, { origin: "https://evil.test" })).status).toBe(403);
    expect(sent).toHaveLength(0);
  });

  test("rate limits a second message from the same address", async () => {
    const headers = { "x-forwarded-for": "192.0.2.1" };
    expect((await submit(valid, headers)).status).toBe(200);
    expect((await submit(valid, headers)).status).toBe(429);
    expect(sent).toHaveLength(1);
  });
});
