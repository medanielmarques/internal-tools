"use client";

import { Calendar, CalendarDays, Inbox, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  taskCounts: {
    inbox: number;
    today: number;
    upcoming: number;
  };
}

export function Sidebar({
  activeView,
  onViewChange,
  taskCounts,
}: SidebarProps) {
  const menuItems = [
    { id: "inbox", label: "Inbox", icon: Inbox, count: taskCounts.inbox },
    {
      id: "today",
      label: "Today",
      icon: CalendarDays,
      count: taskCounts.today,
    },
    {
      id: "upcoming",
      label: "Upcoming",
      icon: Calendar,
      count: taskCounts.upcoming,
    },
  ];

  return (
    <div className="w-64 border-r bg-background h-screen flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <h1 className="text-xl font-bold text-red-600">Todoist</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3">
        <ul className="space-y-0.5">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "flex items-center justify-between w-full px-3 py-2 text-sm rounded-md transition-colors",
                  activeView === item.id
                    ? "bg-accent text-foreground font-medium"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </div>
                {item.count > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {item.count}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
