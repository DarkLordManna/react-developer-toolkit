import { describe, it, expect } from "vitest";
import { groupBy } from "../src/utils/groupBy.js";

describe("groupBy", () => {
  it("groups by string key", () => {
    const data = [
      { name: "a", type: "x" },
      { name: "b", type: "y" },
      { name: "c", type: "x" },
    ];
    const result = groupBy(data, (item) => item.type);
    expect(result.x).toEqual([data[0], data[2]]);
    expect(result.y).toEqual([data[1]]);
    expect(Object.keys(result)).toEqual(["x", "y"]);
  });

  it("groups by numeric key", () => {
    const result = groupBy([1, 2, 3, 4], (n) => n % 2);
    expect(result[1]).toEqual([1, 3]);
    expect(result[0]).toEqual([2, 4]);
  });

  it("returns empty object for empty array", () => {
    expect(groupBy([], () => "k")).toEqual({});
  });

  it("preserves insertion order within groups", () => {
    const result = groupBy(["b", "a", "c", "b"], (s) => s);
    expect(result.b).toEqual(["b", "b"]);
    expect(result.a).toEqual(["a"]);
    expect(result.c).toEqual(["c"]);
    expect(Object.keys(result)).toEqual(["b", "a", "c"]);
  });

  it("handles items with null or undefined key results", () => {
    const result = groupBy([1, 2], () => null);
    expect(result.null).toEqual([1, 2]);
  });
});
