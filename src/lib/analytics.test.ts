import { describe, expect, test } from "bun:test";
import { eventAttrs, ga4EventName, limitProperties, pixelEventName } from "./analytics";
import { gaId, pixelId } from "./measurement";

describe("analytics mapping", () => {
  test("renames only the lead for GA4", () => {
    expect(ga4EventName("contact_submit_success")).toBe("generate_lead");
    expect(ga4EventName("section_view")).toBe("section_view");
  });

  test("maps leads and direct contact to Pixel standard events", () => {
    expect(pixelEventName("contact_submit_success")).toBe("Lead");
    expect(pixelEventName("whatsapp_click")).toBe("Contact");
    expect(pixelEventName("email_click")).toBe("Contact");
    expect(pixelEventName("github_click")).toBeUndefined();
    expect(pixelEventName("contact_submit_error")).toBeUndefined();
  });

  test("sends Vercel at most two properties", () => {
    expect(limitProperties({ a: "1", b: "2", c: "3" })).toEqual({ a: "1", b: "2" });
    expect(limitProperties(undefined)).toBeUndefined();
  });

  test("declares events as data attributes", () => {
    expect(eventAttrs("email_click", "footer")).toEqual({
      "data-event": "email_click",
      "data-event-placement": "footer",
    });
  });
});

test("measurement ids are validated before they reach a script", () => {
  expect(gaId("G-TEST123456")).toBe("G-TEST123456");
  expect(pixelId("1234567890")).toBe("1234567890");
  for (const value of [undefined, "", "UA-1", "G-X');alert(1)//", "12345'", "abc"]) {
    expect(gaId(value)).toBeUndefined();
    expect(pixelId(value)).toBeUndefined();
  }
});
