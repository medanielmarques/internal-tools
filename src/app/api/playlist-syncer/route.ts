import { NextResponse } from "next/server";
import { getBaseDir } from "@/server/playlist-syncer";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    baseDir: getBaseDir(),
  });
}
