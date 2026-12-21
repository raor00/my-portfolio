import { describe, expect, test } from "bun:test";
import { attributionLines, readAttribution, sanitizeAttribution, utmSlug } from "./attribution";

describe("readAttribution", () => {
  test("keeps campaign params, the referrer host and the landing path only", () => {
    expect(
      readAttribution(
        "https://roviedo.dev/contacto?utm_source=ig&utm_medium=paid&utm_campaign=launch&utm_content=a&utm_term=erp&email=a@b.co",
        "https://www.google.com/search?q=secret",
      ),
    ).toEqual({
      utm_source: "ig",
      utm_medium: "paid",
      utm_campaign: "launch",
      utm_content: "a",
      utm_term: "erp",
      referrer: "www.google.com",
      landing: "/contacto",
    });
  });

  test("ignores its own host and unparsable referrers", () => {
    expect(readAttribution("https://roviedo.dev/", "https://roviedo.dev/proyectos")).toEqual({ landing: "/" });
    expect(readAttribution("https://roviedo.dev/", "not a url")).toEqual({ landing: "/" });
    expect(readAttribution("https://roviedo.dev/en", "")).toEqual({ landing: "/en" });
  });
});

describe("sanitizeAttribution", () => {
  test("rejects anything that is not a plain object", () => {
    for (const input of [null, undefined, "utm_source=x", 4, ["a"], new Date()]) {
      expect(sanitizeAttribution(input)).toEqual({});
    }
  });

  test("keeps only known string keys", () => {
    const input = JSON.parse(
      '{"__proto__":{"polluted":true},"constructor":"x","evil":"x","utm_source":{"a":1},"utm_medium":["x"],"utm_term":7,"utm_campaign":" ok "}',
    );
    const result = sanitizeAttribution(input);
    expect(result).toEqual({ utm_campaign: "ok" });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  test("strips control characters and caps length", () => {
    const result = sanitizeAttribution({
      utm_source: "a\r\nBcc: x@y.z\u0000\u2028\u202e!",
      utm_campaign: "x".repeat(5000),
      utm_content: " \n\t ",
    });
    expect(result.utm_source).toBe("aBcc: x@y.z!");
    expect(result.utm_campaign).toHaveLength(100);
    expect("utm_content" in result).toBe(false);
  });

  test("accepts a referrer host and a landing path, never a full URL", () => {
    expect(sanitizeAttribution({ referrer: "https://a.com/x?token=1", landing: "https://a.com" })).toEqual({});
    expect(sanitizeAttribution({ referrer: "a.com", landing: "/en/contact?email=a@b.co#x" })).toEqual({
      referrer: "a.com",
      landing: "/en/contact",
    });
  });
});

test("attributionLines labels each value", () => {
  expect(attributionLines({ utm_source: "ig", landing: "/" })).toEqual(["utm_source: ig", "landing: /"]);
});

test("utmSlug keeps analytics values low cardinality and impersonal", () => {
  expect(utmSlug("Instagram_Ads")).toBe("instagram_ads");
  expect(utmSlug(undefined)).toBe("none");
  for (const value of ["someone@mail.com", "a b", "x".repeat(60), "+58 412 000"]) expect(utmSlug(value)).toBe("other");
});
