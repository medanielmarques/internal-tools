import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  playlistSyncerJobEvents,
  playlistSyncerJobs,
  playlistSyncerSources,
} from "@/db/schema";

export function getBaseDir() {
  const configured = process.env.PLAYLIST_SYNCER_BASE_DIR;
  return configured ?? path.join(os.homedir(), "Media", "PlaylistSyncer");
}

function pushBufferedLines(
  chunk: Buffer,
  buffer: string,
  onLine: (line: string) => void,
) {
  const nextBuffer = `${buffer}${chunk.toString("utf8")}`;
  const lines = nextBuffer.split(/\r?\n/);
  const pending = lines.pop() ?? "";
  for (const line of lines) {
    if (line.trim().length > 0) {
      onLine(line);
    }
  }
  return pending;
}

function getLevel(message: string): "info" | "warn" | "error" {
  const normalized = message.toLowerCase();
  if (normalized.includes("error")) return "error";
  if (normalized.includes("warn")) return "warn";
  return "info";
}

export async function appendJobEvent(jobId: number, rawLine: string) {
  const message = rawLine.slice(0, 900);
  await db.insert(playlistSyncerJobEvents).values({
    jobId,
    message,
    raw: rawLine,
    level: getLevel(rawLine),
  });

  await db
    .update(playlistSyncerJobs)
    .set({ lastMessage: message })
    .where(eq(playlistSyncerJobs.id, jobId));
}

export async function startYtDlpJob(jobId: number, sourceId: number, sourceUrl: string) {
  const baseDir = getBaseDir();
  mkdirSync(baseDir, { recursive: true });

  const archivePath = path.join(baseDir, `.archive_${sourceId}.txt`);
  const outputTemplate = path.join(
    baseDir,
    "%(uploader)s",
    "%(playlist_title)s",
    "%(title)s.%(ext)s",
  );

  const args = [
    sourceUrl,
    "-o",
    outputTemplate,
    "--download-archive",
    archivePath,
    "--continue",
    "--no-overwrites",
    "--ignore-errors",
    "-f",
    "bestvideo+bestaudio/best",
  ];

  await db
    .update(playlistSyncerJobs)
    .set({ status: "running", startedAt: new Date(), lastMessage: "Iniciando yt-dlp" })
    .where(eq(playlistSyncerJobs.id, jobId));

  const proc = spawn("yt-dlp", args, { cwd: baseDir, stdio: ["ignore", "pipe", "pipe"] });

  let stdoutBuffer = "";
  let stderrBuffer = "";

  proc.stdout.on("data", (chunk: Buffer) => {
    stdoutBuffer = pushBufferedLines(chunk, stdoutBuffer, (line) => {
      void appendJobEvent(jobId, line);
    });
  });

  proc.stderr.on("data", (chunk: Buffer) => {
    stderrBuffer = pushBufferedLines(chunk, stderrBuffer, (line) => {
      void appendJobEvent(jobId, line);
    });
  });

  proc.on("error", async (error) => {
    await appendJobEvent(jobId, `Process error: ${error.message}`);
    await db
      .update(playlistSyncerJobs)
      .set({
        status: "failed",
        finishedAt: new Date(),
        exitCode: -1,
        lastMessage: `Falha ao iniciar yt-dlp: ${error.message}`,
      })
      .where(eq(playlistSyncerJobs.id, jobId));
  });

  proc.on("close", async (code) => {
    if (stdoutBuffer.trim()) {
      await appendJobEvent(jobId, stdoutBuffer.trim());
    }
    if (stderrBuffer.trim()) {
      await appendJobEvent(jobId, stderrBuffer.trim());
    }

    const status = code === 0 ? "success" : "failed";

    await db
      .update(playlistSyncerJobs)
      .set({
        status,
        finishedAt: new Date(),
        exitCode: code,
        lastMessage: code === 0 ? "Sync concluído" : `yt-dlp finalizou com código ${code}`,
      })
      .where(eq(playlistSyncerJobs.id, jobId));
  });
}

export async function getJobWithSource(jobId: number) {
  const rows = await db
    .select({
      id: playlistSyncerJobs.id,
      sourceId: playlistSyncerJobs.sourceId,
      status: playlistSyncerJobs.status,
      startedAt: playlistSyncerJobs.startedAt,
      finishedAt: playlistSyncerJobs.finishedAt,
      exitCode: playlistSyncerJobs.exitCode,
      lastMessage: playlistSyncerJobs.lastMessage,
      sourceUrl: playlistSyncerSources.url,
      sourceType: playlistSyncerSources.type,
    })
    .from(playlistSyncerJobs)
    .innerJoin(
      playlistSyncerSources,
      eq(playlistSyncerJobs.sourceId, playlistSyncerSources.id),
    )
    .where(eq(playlistSyncerJobs.id, jobId));

  return rows[0] ?? null;
}

export async function getLatestJobForSource(sourceId: number) {
  const rows = await db
    .select()
    .from(playlistSyncerJobs)
    .where(eq(playlistSyncerJobs.sourceId, sourceId))
    .orderBy(desc(playlistSyncerJobs.id))
    .limit(1);

  return rows[0] ?? null;
}

export async function getEvents(jobId: number, limit = 100) {
  return db
    .select()
    .from(playlistSyncerJobEvents)
    .where(eq(playlistSyncerJobEvents.jobId, jobId))
    .orderBy(desc(playlistSyncerJobEvents.id))
    .limit(limit);
}

export async function sourceExists(sourceId: number) {
  const source = await db
    .select({ id: playlistSyncerSources.id })
    .from(playlistSyncerSources)
    .where(eq(playlistSyncerSources.id, sourceId))
    .limit(1);

  return source.length > 0;
}

export async function getSourceById(sourceId: number) {
  const source = await db
    .select()
    .from(playlistSyncerSources)
    .where(eq(playlistSyncerSources.id, sourceId))
    .limit(1);

  return source[0] ?? null;
}
