"use client";

import { useSearchParams } from "next/navigation";
import { nextSort, type Sort, type SortDirection } from "@/lib/sort";

/** Table sort kept in the URL as `?sort=column&dir=asc|desc`. */
export function useUrlSort<K extends string>(columns: readonly K[]) {
  const searchParams = useSearchParams();
  const column = columns.find((c) => c === searchParams.get("sort"));
  const sort: Sort<K> | null = column
    ? { column, direction: searchParams.get("dir") === "desc" ? "desc" : "asc" }
    : null;

  const toggleSort = (clicked: K, first: SortDirection) => {
    const next = nextSort(sort, clicked, first);
    const params = new URLSearchParams(window.location.search);
    if (next) {
      params.set("sort", next.column);
      params.set("dir", next.direction);
    } else {
      params.delete("sort");
      params.delete("dir");
    }
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  return { sort, toggleSort };
}
