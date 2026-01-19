"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CalendarIcon,
  Flag,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { format, isToday, isTomorrow, isPast } from "date-fns";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface Task {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  priority: string;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface TaskItemProps {
  task: Task;
  onUpdate: () => void;
  onDelete: () => void;
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleToggleComplete = async () => {
    try {
      await fetch("/api/tasks", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: task.id,
          completed: !task.completed,
        }),
      });
      onUpdate();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleDelete = async () => {
    try {
      await fetch(`/api/tasks?id=${task.id}`, {
        method: "DELETE",
      });
      onDelete();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600";
      case "medium":
        return "text-yellow-600";
      case "low":
        return "text-blue-600";
      default:
        return "text-gray-400";
    }
  };

  const formatDueDate = (date: Date) => {
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    return format(date, "MMM d");
  };

  const getDueDateColor = () => {
    if (!task.dueDate || task.completed) return "text-muted-foreground";
    const date = new Date(task.dueDate);
    if (isToday(date)) return "text-green-600";
    if (isPast(date)) return "text-red-600";
    return "text-muted-foreground";
  };

  return (
    <div
      className={cn(
        "group flex items-start gap-3 py-2 px-3 rounded-md hover:bg-accent/50 transition-colors border-b border-transparent",
        isHovered && "bg-accent/30",
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Checkbox */}
      <div className="pt-0.5">
        <Checkbox
          checked={task.completed}
          onCheckedChange={handleToggleComplete}
          className={cn(
            "rounded-full border-2 data-[state=checked]:bg-gray-400 data-[state=checked]:border-gray-400",
            task.priority === "high" && "border-red-600",
            task.priority === "medium" && "border-yellow-600",
            task.priority === "low" && "border-blue-600",
          )}
        />
      </div>

      {/* Task Content */}
      <div className="flex-1 min-w-0">
        <div
          className={cn(
            "text-sm",
            task.completed && "line-through text-muted-foreground",
          )}
        >
          {task.title}
        </div>
        {task.description && (
          <div className="text-xs text-muted-foreground mt-0.5">
            {task.description}
          </div>
        )}

        {/* Due Date & Priority */}
        <div className="flex items-center gap-3 mt-1">
          {task.dueDate && (
            <div
              className={cn(
                "flex items-center gap-1 text-xs",
                getDueDateColor(),
              )}
            >
              <CalendarIcon className="h-3 w-3" />
              <span>{formatDueDate(new Date(task.dueDate))}</span>
            </div>
          )}
          {task.priority !== "medium" && (
            <Flag className={cn("h-3 w-3", getPriorityColor(task.priority))} />
          )}
        </div>
      </div>

      {/* Actions */}
      <div
        className={cn(
          "flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
          isHovered && "opacity-100",
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleDelete} className="text-red-600">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete task
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
