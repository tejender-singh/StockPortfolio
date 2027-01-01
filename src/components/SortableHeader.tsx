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
    className={`pb-1 ${alignRight ? "text-right" : ""} ${className}`}
  >
    <button
      type="button"
      onClick={onSort}
      className={`inline-flex min-h-11 touch-manipulation items-center gap-1 whitespace-nowrap rounded text-xs font-semibold uppercase tracking-wider hover:text-foreground focus-visible:outline-2 focus-visible:outline-action sm:min-h-8 ${direction ? "text-foreground" : "text-foreground/50"}`}
    >
      {label}
      {/* Keeps its width when unsorted so columns don't shift. */}
      <span aria-hidden="true" className="w-3">
        {direction === "asc" ? "↑" : direction === "desc" ? "↓" : ""}
      </span>
    </button>
  </th>
);
