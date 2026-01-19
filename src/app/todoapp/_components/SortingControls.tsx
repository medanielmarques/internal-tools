"use client";

import { ArrowUpDown } from "lucide-react";

export type SortField = "date" | "name";
export type SortDirection = "asc" | "desc";

interface SortingControlsProps {
  sortField: SortField;
  sortDirection: SortDirection;
  onSortFieldChange: (field: SortField) => void;
  onSortDirectionChange: (direction: SortDirection) => void;
}

export function SortingControls({
  sortField,
  sortDirection,
  onSortFieldChange,
  onSortDirectionChange,
}: SortingControlsProps) {
  return (
    <div className="space-y-2 min-w-[200px]">
      <div className="text-xs font-medium text-muted-foreground px-2">Sort</div>
      <div className="space-y-1">
        <button
          onClick={() => onSortFieldChange("date")}
          className={`w-full text-left px-2 py-1.5 text-sm rounded hover:bg-accent transition-colors ${
            sortField === "date" ? "bg-accent" : ""
          }`}
        >
          By Due Date
        </button>
        <button
          onClick={() => onSortFieldChange("name")}
          className={`w-full text-left px-2 py-1.5 text-sm rounded hover:bg-accent transition-colors ${
            sortField === "name" ? "bg-accent" : ""
          }`}
        >
          By Name
        </button>
      </div>

      <div className="pt-2 border-t">
        <button
          onClick={() =>
            onSortDirectionChange(sortDirection === "asc" ? "desc" : "asc")
          }
          className="w-full flex items-center justify-between px-2 py-1.5 text-sm rounded hover:bg-accent transition-colors"
        >
          <span>{sortDirection === "asc" ? "Ascending" : "Descending"}</span>
          <ArrowUpDown className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
