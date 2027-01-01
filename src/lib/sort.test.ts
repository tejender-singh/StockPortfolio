import { describe, expect, it } from "vitest";
import { nextSort, sortRows } from "./sort";

const rows = [{ n: 2 }, { n: undefined }, { n: -1 }, { n: 10 }];
const values = (direction: "asc" | "desc") =>
  sortRows(rows, (r) => r.n, direction).map((r) => r.n);

describe("sortRows", () => {
  it("sorts numbers by value, with missing values last both ways", () => {
    expect(values("asc")).toEqual([-1, 2, 10, undefined]);
    expect(values("desc")).toEqual([10, 2, -1, undefined]);
  });

  it("sorts text alphabetically without changing the input", () => {
    const names = ["TCS", "INFY", "RELIANCE"];
    expect(sortRows(names, (n) => n, "asc")).toEqual(["INFY", "RELIANCE", "TCS"]);
    expect(names[0]).toBe("TCS");
  });
});

describe("nextSort", () => {
  it("goes first direction, reverse, then default", () => {
    const first = nextSort(null, "shares", "desc");
    const second = nextSort(first, "shares", "desc");
    expect(first).toEqual({ column: "shares", direction: "desc" });
    expect(second).toEqual({ column: "shares", direction: "asc" });
    expect(nextSort(second, "shares", "desc")).toBeNull();
  });

  it("starts over on a different column", () => {
    expect(nextSort({ column: "shares", direction: "asc" }, "stock", "asc")).toEqual({
      column: "stock",
      direction: "asc",
    });
  });
});
