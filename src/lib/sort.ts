export type SortDirection = "asc" | "desc";

export interface Sort<K extends string> {
  column: K;
  direction: SortDirection;
}

/** Sorts a copy. Rows with no value stay at the bottom in either direction. */
export function sortRows<T>(
  rows: T[],
  value: (row: T) => string | number | undefined,
  direction: SortDirection,
): T[] {
  const sign = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (x === undefined || y === undefined) {
      return Number(x === undefined) - Number(y === undefined);
    }
    if (typeof x === "string" || typeof y === "string") {
      return sign * String(x).localeCompare(String(y));
    }
    return sign * (x - y);
  });
}

/** Clicking a column: its first direction, then the reverse, then the default order. */
export function nextSort<K extends string>(
  current: Sort<K> | null,
  column: K,
  first: SortDirection,
): Sort<K> | null {
  if (current?.column !== column) return { column, direction: first };
  if (current.direction === first) {
    return { column, direction: first === "asc" ? "desc" : "asc" };
  }
  return null;
}
