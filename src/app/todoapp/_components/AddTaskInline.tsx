"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Flag, Plus } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface AddTaskInlineProps {
  onTaskAdded: () => void;
}

export function AddTaskInline({ onTaskAdded }: AddTaskInlineProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState<Date>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          priority,
          dueDate: dueDate?.toISOString(),
        }),
      });

      if (response.ok) {
        setTitle("");
        setDescription("");
        setPriority("medium");
        setDueDate(undefined);
        setIsAdding(false);
        onTaskAdded();
      }
    } catch (error) {
      console.error("Error creating task:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate(undefined);
    setIsAdding(false);
  };

  if (!isAdding) {
    return (
      <button
        onClick={() => setIsAdding(true)}
        className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-md transition-colors w-full"
      >
        <Plus className="h-4 w-4" />
        <span>Add task</span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border rounded-lg p-3 bg-card shadow-sm">
      <div className="space-y-2">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task name"
          className="border-0 px-0 text-sm focus-visible:ring-0 font-normal"
          autoFocus
        />
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="border-0 px-0 text-sm focus-visible:ring-0 resize-none min-h-[60px]"
          rows={2}
        />
      </div>

      <div className="flex items-center gap-2 mt-3 pt-3 border-t">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "gap-2 h-7 text-xs",
                dueDate && "text-green-600"
              )}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              {dueDate ? format(dueDate, "MMM d") : "Due date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={dueDate}
              onSelect={setDueDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "gap-2 h-7 text-xs",
                priority === "high" && "text-red-600",
                priority === "medium" && "text-yellow-600",
                priority === "low" && "text-blue-600"
              )}
            >
              <Flag className="h-3.5 w-3.5" />
              Priority
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-1" align="start">
            <button
              type="button"
              onClick={() => setPriority("high")}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-sm hover:bg-accent rounded"
            >
              <Flag className="h-4 w-4 text-red-600" />
              <span>High</span>
            </button>
            <button
              type="button"
              onClick={() => setPriority("medium")}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-sm hover:bg-accent rounded"
            >
              <Flag className="h-4 w-4 text-yellow-600" />
              <span>Medium</span>
            </button>
            <button
              type="button"
              onClick={() => setPriority("low")}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-sm hover:bg-accent rounded"
            >
              <Flag className="h-4 w-4 text-blue-600" />
              <span>Low</span>
            </button>
          </PopoverContent>
        </Popover>

        <div className="flex-1" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleCancel}
          className="h-7 text-xs"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={loading || !title.trim()}
          className="h-7 text-xs bg-red-600 hover:bg-red-700"
        >
          Add task
        </Button>
      </div>
    </form>
  );
}
