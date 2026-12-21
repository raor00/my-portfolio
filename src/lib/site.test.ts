import { expect, test } from "bun:test";
import { whatsappUrl } from "./site";

test("normalises WhatsApp numbers and refuses implausible ones", () => {
  expect(whatsappUrl("+58 (412) 000-0000")).toBe("https://wa.me/584120000000");
  expect(whatsappUrl("584120000000")).toBe("https://wa.me/584120000000");
  for (const value of ["", "   ", "1234567", "1".repeat(16), "abc"]) expect(whatsappUrl(value)).toBeUndefined();
});
