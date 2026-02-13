import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { playlistSyncerJobs, playlistSyncerSources } from "@/db/schema";

export const runtime = "nodejs";

export async function GET() {
  const sources = await db
    .select()
    .from(playlistSyncerSources)
    .orderBy(desc(playlistSyncerSources.id));

  const result = await Promise.all(
    sources.map(async (source) => {
      const lastJob = await db
        .select()
        .from(playlistSyncerJobs)
        .where(eq(playlistSyncerJobs.sourceId, source.id))
        .orderBy(desc(playlistSyncerJobs.id))
        .limit(1);

      return {
        ...source,
        lastJob: lastJob[0] ?? null,
      };
    }),
  );

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { url, type, title } = body;

  if (!url || !type) {
    return NextResponse.json(
      { error: "url e type são obrigatórios" },
      { status: 400 },
    );
  }

  if (type !== "playlist" && type !== "channel") {
    return NextResponse.json(
      { error: "type deve ser playlist ou channel" },
      { status: 400 },
    );
  }

  const inserted = await db
    .insert(playlistSyncerSources)
    .values({
      url,
      type,
      title: title ?? null,
    })
    .returning({ id: playlistSyncerSources.id });

  return NextResponse.json({ sourceId: inserted[0]?.id }, { status: 201 });
}
