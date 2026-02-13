import { NextResponse } from "next/server";
import { getEvents, getJobWithSource } from "@/server/playlist-syncer";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const jobId = Number(id);

  if (!jobId) {
    return NextResponse.json({ error: "jobId inválido" }, { status: 400 });
  }

  const job = await getJobWithSource(jobId);

  if (!job) {
    return NextResponse.json({ error: "Job não encontrado" }, { status: 404 });
  }

  const latestEvents = await getEvents(jobId, 20);

  return NextResponse.json({
    ...job,
    latestEvents: latestEvents.reverse(),
  });
}
