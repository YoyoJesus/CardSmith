import { describe, expect, it } from "vitest";
import { normalizeHexColor } from "#lib/hex-color.ts";

describe("normalizeHexColor", () => {
  it.each(["22327F", "#22327F", "abcdef", "#ABCDEF", "000000"])(
    "accepts %s",
    (input) => {
      expect(normalizeHexColor(input)).toBe(input.replace(/^#/, ""));
    },
  );

  it.each([
    "",
    "#",
    "zzz",
    "12345",
    "1234567",
    "12#3456",
    "##123456",
    " 123456",
  ])("rejects %s", (input) => {
    expect(normalizeHexColor(input)).toBeUndefined();
  });
});
