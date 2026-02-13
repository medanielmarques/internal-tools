import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const dbUrl = process.env.DATABASE_URL ?? "file:./data/internal-tools.db";

if (dbUrl.startsWith("file:")) {
  const sqlitePath = dbUrl.slice("file:".length);
  const dir = path.dirname(sqlitePath);
  mkdirSync(dir, { recursive: true });
}

const client = createClient({
  url: dbUrl,
  authToken: process.env.DATABASE_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
