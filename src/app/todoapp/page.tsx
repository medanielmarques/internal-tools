"use client";

import { isFuture, isPast, isToday } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { AddTaskInline } from "@/app/todoapp/_components/AddTaskInline";
import { Sidebar } from "@/app/todoapp/_components/Sidebar";
import {
  type SortDirection,
  type SortField,
  SortingControls,
} from "@/app/todoapp/_components/SortingControls";
import { TaskList } from "@/app/todoapp/_components/TaskList";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

export default function TodoAppPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [activeView, setActiveView] = useState("inbox");

  const fetchTasks = async () => {
    try {
      const response = await fetch("/api/tasks");
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const sortTasks = (tasksToSort: Task[]) => {
    return [...tasksToSort].sort((a, b) => {
      let comparison = 0;

      if (sortField === "date") {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;

        const dateA = new Date(a.dueDate).getTime();
        const dateB = new Date(b.dueDate).getTime();
        comparison = dateA - dateB;
      } else if (sortField === "name") {
        comparison = a.title.localeCompare(b.title);
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  };

  const filterTasks = (tasksToFilter: Task[]) => {
    const activeTasks = tasksToFilter.filter((task) => !task.completed);

    switch (activeView) {
      case "today":
        return activeTasks.filter((task) => {
          if (!task.dueDate) return false;
          const date = new Date(task.dueDate);
          return isToday(date) || isPast(date);
        });
      case "upcoming":
        return activeTasks.filter((task) => {
          if (!task.dueDate) return false;
          return (
            isFuture(new Date(task.dueDate)) && !isToday(new Date(task.dueDate))
          );
        });
      default:
        return activeTasks;
    }
  };

  const filteredAndSortedTasks = sortTasks(filterTasks(tasks));
  const completedTasks = tasks.filter((task) => task.completed);
  const sortedCompletedTasks = sortTasks(completedTasks);

  const getViewTitle = () => {
    switch (activeView) {
      case "today":
        return "Today";
      case "upcoming":
        return "Upcoming";
      default:
        return "Inbox";
    }
  };

  const taskCounts = {
    inbox: tasks.filter((task) => !task.completed).length,
    today: tasks.filter((task) => {
      if (!task.dueDate || task.completed) return false;
      const date = new Date(task.dueDate);
      return isToday(date) || isPast(date);
    }).length,
    upcoming: tasks.filter((task) => {
      if (!task.dueDate || task.completed) return false;
      return (
        isFuture(new Date(task.dueDate)) && !isToday(new Date(task.dueDate))
      );
    }).length,
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-sm text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        taskCounts={taskCounts}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">{getViewTitle()}</h1>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="p-2">
                  <SortingControls
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSortFieldChange={setSortField}
                    onSortDirectionChange={setSortDirection}
                  />
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="max-w-3xl">
            {/* Active Tasks */}
            <TaskList tasks={filteredAndSortedTasks} onUpdate={fetchTasks} />

            {/* Add Task */}
            <div className="mt-2">
              <AddTaskInline onTaskAdded={fetchTasks} />
            </div>

            {/* Completed Tasks */}
            {sortedCompletedTasks.length > 0 && (
              <div className="mt-8">
                <details className="group">
                  <summary className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground cursor-pointer hover:text-foreground">
                    <span className="transition-transform group-open:rotate-90">
                      ▶
                    </span>
                    <span>Completed</span>
                    <span className="text-xs">
                      ({sortedCompletedTasks.length})
                    </span>
                  </summary>
                  <div className="mt-2">
                    <TaskList
                      tasks={sortedCompletedTasks}
                      onUpdate={fetchTasks}
                    />
                  </div>
                </details>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
