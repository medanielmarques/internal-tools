# Todo App Setup Guide

## Overview
A Todoist-style task management application with sorting and filtering capabilities.

## Features
- ✅ Create, read, update, and delete tasks
- 📅 Due date tracking with overdue indicators
- 🎯 Priority levels (Low, Medium, High)
- 🔄 Filter by: All, Active, Completed tasks
- 📊 Sort by: Due Date or Name (Ascending/Descending)
- ✨ Modern UI with shadcn/ui components

## Installation Steps

### 1. Install Required Dependencies

```bash
# Install shadcn/ui components
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add checkbox
npx shadcn@latest add dialog
npx shadcn@latest add input
npx shadcn@latest add label
npx shadcn@latest add select
npx shadcn@latest add textarea
npx shadcn@latest add calendar
npx shadcn@latest add popover
npx shadcn@latest add dropdown-menu
npx shadcn@latest add tabs
npx shadcn@latest add badge

# Install additional dependencies
bun add date-fns lucide-react clsx tailwind-merge
```

### 2. Update Database Schema

Run the following commands to update your database with the new tasks table:

```bash
# Generate migration
bun run db:generate

# Push changes to database
bun run db:push
```

### 3. Access the Application

Navigate to: `http://localhost:3000/todoapp`

## Database Schema

The tasks table includes:
- `id`: Auto-incrementing primary key
- `title`: Task title (required)
- `description`: Task description (optional)
- `completed`: Boolean completion status
- `priority`: Priority level (low/medium/high)
- `dueDate`: Optional due date
- `createdAt`: Timestamp of creation
- `updatedAt`: Timestamp of last update

## File Structure

```
src/app/todoapp/
├── page.tsx                           # Main todo app page
└── _components/
    ├── AddTaskDialog.tsx              # Dialog for creating new tasks
    ├── TaskItem.tsx                   # Individual task card component
    ├── TaskList.tsx                   # List container for tasks
    └── SortingControls.tsx            # Sorting UI controls

src/app/api/tasks/
└── route.ts                           # API endpoints (GET, POST, PATCH, DELETE)

src/db/
└── schema.ts                          # Database schema (includes tasks table)
```

## API Endpoints

- `GET /api/tasks` - Fetch all tasks
- `POST /api/tasks` - Create a new task
- `PATCH /api/tasks` - Update an existing task
- `DELETE /api/tasks?id={taskId}` - Delete a task

## Usage

1. **Create Task**: Click "Add Task" button, fill in details, and submit
2. **Complete Task**: Click the checkbox next to any task
3. **Delete Task**: Click the three-dot menu and select "Delete"
4. **Filter Tasks**: Use the tabs (All, Active, Completed)
5. **Sort Tasks**: Choose sort field (Date/Name) and direction (Asc/Desc)

## Development Notes

- The app uses Next.js 16 with App Router
- Server components are used where possible for better performance
- Client components are marked with "use client" directive
- API routes handle all database operations
- Shadcn/ui provides consistent, accessible components
