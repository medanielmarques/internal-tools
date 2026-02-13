import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  createdAt: integer({ mode: "timestamp" })
    .default(sql`(unixepoch())`)
    .notNull(),
  updatedAt: integer({ mode: "timestamp" }).default(sql`(unixepoch())`),
});

export const tasks = sqliteTable("tasks", {
  id: integer().primaryKey({ autoIncrement: true }),
  title: text().notNull(),
  description: text(),
  completed: integer({ mode: "boolean" }).default(false).notNull(),
  priority: text().default("medium").notNull(),
  dueDate: integer({ mode: "timestamp" }),
  createdAt: integer({ mode: "timestamp" })
    .default(sql`(unixepoch())`)
    .notNull(),
  updatedAt: integer({ mode: "timestamp" })
    .default(sql`(unixepoch())`)
    .notNull(),
});

export const playlistSyncerSources = sqliteTable("playlist-syncer-sources", {
  id: integer().primaryKey({ autoIncrement: true }),
  url: text().notNull(),
  type: text({ enum: ["playlist", "channel"] }).notNull(),
  title: text(),
  createdAt: integer({ mode: "timestamp" })
    .default(sql`(unixepoch())`)
    .notNull(),
});

export const playlistSyncerJobs = sqliteTable("playlist-syncer-jobs", {
  id: integer().primaryKey({ autoIncrement: true }),
  sourceId: integer()
    .notNull()
    .references(() => playlistSyncerSources.id, { onDelete: "cascade" }),
  status: text({ enum: ["queued", "running", "success", "failed"] })
    .default("queued")
    .notNull(),
  startedAt: integer({ mode: "timestamp" }),
  finishedAt: integer({ mode: "timestamp" }),
  exitCode: integer(),
  lastMessage: text(),
  createdAt: integer({ mode: "timestamp" })
    .default(sql`(unixepoch())`)
    .notNull(),
});

export const playlistSyncerJobEvents = sqliteTable("playlist-syncer-job-events", {
  id: integer().primaryKey({ autoIncrement: true }),
  jobId: integer()
    .notNull()
    .references(() => playlistSyncerJobs.id, { onDelete: "cascade" }),
  ts: integer({ mode: "timestamp" }).default(sql`(unixepoch())`).notNull(),
  level: text({ enum: ["info", "warn", "error"] }).default("info").notNull(),
  message: text().notNull(),
  raw: text(),
});
