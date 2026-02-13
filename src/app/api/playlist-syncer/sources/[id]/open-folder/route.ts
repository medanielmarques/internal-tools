import { spawn } from "node:child_process";
import { NextResponse } from "next/server";
import { getBaseDir } from "@/server/playlist-syncer";

export const runtime = "nodejs";

function platformOpenCommand(target: string) {
  if (process.platform === "darwin") return ["open", [target]];
  if (process.platform === "win32") return ["cmd", ["/c", "start", "", target]];
  return ["xdg-open", [target]];
}

export async function POST() {
  const baseDir = getBaseDir();
  const [command, args] = platformOpenCommand(baseDir);
  const proc = spawn(command, args, { detached: true, stdio: "ignore" });
  proc.unref();

  return NextResponse.json({ opened: true, path: baseDir });
}
