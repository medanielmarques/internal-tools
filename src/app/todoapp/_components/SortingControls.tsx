"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowDownAZ, ArrowUpAZ, ArrowUpDown, Calendar } from "lucide-react";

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
  const toggleDirection = () => {
    onSortDirectionChange(sortDirection === "asc" ? "desc" : "asc");
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Sort by:</span>
        <Select value={sortField} onValueChange={onSortFieldChange}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Due Date
              </div>
            </SelectItem>
            <SelectItem value="name">
              <div className="flex items-center gap-2">
                <ArrowDownAZ className="h-4 w-4" />
                Name
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={toggleDirection}
        className="gap-2"
      >
        {sortDirection === "asc" ? (
          <>
            <ArrowUpAZ className="h-4 w-4" />
            Ascending
          </>
        ) : (
          <>
            <ArrowDownAZ className="h-4 w-4" />
            Descending
          </>
        )}
      </Button>

      <div className="text-sm text-muted-foreground">
        {sortField === "date" ? "Due Date" : "Name"} •{" "}
        {sortDirection === "asc" ? "Ascending" : "Descending"}
      </div>
    </div>
  );
}
