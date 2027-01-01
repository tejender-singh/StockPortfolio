import React from "react";
import type { SortDirection } from "@/lib/sort";

interface SortableHeaderProps {
  label: string;
  /** Set when the table is sorted by this column. */
  direction?: SortDirection;
  onSort: () => void;
  alignRight?: boolean;
  className?: string;
}

export const SortableHeader: React.FC<SortableHeaderProps> = ({
  label,
  direction,
  onSort,
  alignRight,
  className = "",
}) => (
  <th
    scope="col"
    aria-sort={direction ? (direction === "asc" ? "ascending" : "descending") : undefined}
    className={`px-3 py-1 ${alignRight ? "text-right" : ""} ${className}`}
  >
    <button
      type="button"
      onClick={onSort}
      className={`inline-flex min-h-11 touch-manipulation items-center gap-1 whitespace-nowrap cursor-pointer rounded text-sm font-medium hover:text-foreground sm:min-h-9 ${direction ? "text-foreground" : "text-muted"}`}
    >
      {label}
      {/* Keeps its width when unsorted so columns don't shift. */}
      <span aria-hidden="true" className="w-3">
        {direction === "asc" ? "↑" : direction === "desc" ? "↓" : ""}
      </span>
    </button>
  </th>
);
