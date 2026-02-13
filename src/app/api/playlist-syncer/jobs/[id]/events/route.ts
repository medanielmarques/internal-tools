import { NextRequest, NextResponse } from "next/server";
import { getEvents } from "@/server/playlist-syncer";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const jobId = Number(id);
  const limit = Number(request.nextUrl.searchParams.get("limit") ?? "150");

  if (!jobId) {
    return NextResponse.json({ error: "jobId inválido" }, { status: 400 });
  }

  const events = await getEvents(jobId, Math.min(Math.max(limit, 1), 500));

  return NextResponse.json(events.reverse());
}
