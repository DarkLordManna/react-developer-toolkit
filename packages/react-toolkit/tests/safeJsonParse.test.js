import { describe, it, expect } from "vitest";
import { safeJsonParse } from "../src/utils/safeJsonParse.js";

describe("safeJsonParse", () => {
  it("parses valid JSON", () => {
    expect(safeJsonParse('{"a": 1}', null)).toEqual({ a: 1 });
    expect(safeJsonParse("[1,2,3]", null)).toEqual([1, 2, 3]);
    expect(safeJsonParse('"text"', null)).toBe("text");
    expect(safeJsonParse("42", null)).toBe(42);
    expect(safeJsonParse("null", "x")).toBe(null);
  });

  it("returns fallback for invalid JSON", () => {
    expect(safeJsonParse("not json", "fallback")).toBe("fallback");
    expect(safeJsonParse("", undefined)).toBeUndefined();
    expect(safeJsonParse("{bad", null)).toBeNull();
  });

  it("returns fallback when input is not a string", () => {
    expect(safeJsonParse(123, "no")).toBe("no");
    expect(safeJsonParse(null, "no")).toBe("no");
    expect(safeJsonParse(undefined, "no")).toBe("no");
  });

  it("uses the provided fallback value", () => {
    const fb = { ok: true };
    expect(safeJsonParse("bad", fb)).toBe(fb);
  });
});
