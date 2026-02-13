import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { playlistSyncerJobs, playlistSyncerSources } from "@/db/schema";
import { startYtDlpJob } from "@/server/playlist-syncer";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const sourceId = Number(body.sourceId);

  if (!sourceId) {
    return NextResponse.json({ error: "sourceId inválido" }, { status: 400 });
  }

  const source = await db
    .select()
    .from(playlistSyncerSources)
    .where(eq(playlistSyncerSources.id, sourceId))
    .limit(1);

  if (!source[0]) {
    return NextResponse.json({ error: "Source não encontrado" }, { status: 404 });
  }

  const created = await db
    .insert(playlistSyncerJobs)
    .values({ sourceId, status: "queued", lastMessage: "Na fila" })
    .returning({ id: playlistSyncerJobs.id });

  const jobId = created[0]?.id;

  if (!jobId) {
    return NextResponse.json({ error: "Falha ao criar job" }, { status: 500 });
  }

  void startYtDlpJob(jobId, sourceId, source[0].url);

  return NextResponse.json({ jobId }, { status: 201 });
}
