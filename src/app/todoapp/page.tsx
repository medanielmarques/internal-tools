"use client";

import { useEffect, useState } from "react";
import { AddTaskDialog } from "./_components/AddTaskDialog";
import { TaskList } from "./_components/TaskList";
import { SortingControls, SortField, SortDirection } from "./_components/SortingControls";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Circle, ListTodo } from "lucide-react";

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
  const [activeTab, setActiveTab] = useState("all");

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
        // Handle null dates - put them at the end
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
    switch (activeTab) {
      case "active":
        return tasksToFilter.filter((task) => !task.completed);
      case "completed":
        return tasksToFilter.filter((task) => task.completed);
      default:
        return tasksToFilter;
    }
  };

  const filteredAndSortedTasks = sortTasks(filterTasks(tasks));

  const activeTasks = tasks.filter((task) => !task.completed).length;
  const completedTasks = tasks.filter((task) => task.completed).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container max-w-4xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold tracking-tight mb-2">
                My Tasks
              </h1>
              <p className="text-muted-foreground">
                {activeTasks} active • {completedTasks} completed
              </p>
            </div>
            <AddTaskDialog onTaskAdded={fetchTasks} />
          </div>
        </div>

        {/* Tabs for filtering */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="all" className="gap-2">
              <ListTodo className="h-4 w-4" />
              All ({tasks.length})
            </TabsTrigger>
            <TabsTrigger value="active" className="gap-2">
              <Circle className="h-4 w-4" />
              Active ({activeTasks})
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Completed ({completedTasks})
            </TabsTrigger>
          </TabsList>

          {/* Sorting Controls */}
          <div className="mb-6 p-4 bg-card rounded-lg border">
            <SortingControls
              sortField={sortField}
              sortDirection={sortDirection}
              onSortFieldChange={setSortField}
              onSortDirectionChange={setSortDirection}
            />
          </div>

          <TabsContent value={activeTab} className="mt-0">
            <TaskList tasks={filteredAndSortedTasks} onUpdate={fetchTasks} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
