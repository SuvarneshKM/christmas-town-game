import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ALLOWED_VOICE_TARGETS } from "@/data/voiceScripts";

const CACHE_DIR = path.join(process.cwd(), "scripts", "voice-lab-cache");
const APPROVALS_PATH = path.join(process.cwd(), "scripts", "voice-approvals.json");

const ApproveSchema = z.object({
  lineId: z.string().min(1).max(120),
  targetPath: z.string().min(1).max(200),
  cacheKey: z.string().regex(/^[a-f0-9]{16,32}$/),
  speaker: z.string().min(1).max(80),
  text: z.string().min(1).max(1200),
  pace: z.number(),
  pitch: z.number(),
  loudness: z.number(),
});

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ApproveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid approve request." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const isAllowedPattern =
    /^public\/audio\/(first-whisper\.wav|dialogue\/(chapter-0[23]|en-IN\/chapter-0[4567])\/[a-zA-Z0-9._-]+\.wav)$/.test(
      input.targetPath,
    );
  if (!ALLOWED_VOICE_TARGETS.has(input.targetPath) && !isAllowedPattern) {
    return NextResponse.json(
      { error: "Target path is not an allowed game dialogue file." },
      { status: 400 },
    );
  }

  const sourceWav = path.join(CACHE_DIR, `${input.cacheKey}.wav`);
  if (!existsSync(sourceWav)) {
    return NextResponse.json(
      { error: "Cached take not found. Regenerate the take first." },
      { status: 404 },
    );
  }

  const destWav = path.join(process.cwd(), input.targetPath);
  await mkdir(path.dirname(destWav), { recursive: true });
  await copyFile(sourceWav, destWav);

  let approvals: Record<string, unknown> = {};
  if (existsSync(APPROVALS_PATH)) {
    try {
      approvals = JSON.parse(await readFile(APPROVALS_PATH, "utf8")) as Record<string, unknown>;
    } catch {
      approvals = {};
    }
  }

  approvals[input.lineId] = {
    targetPath: input.targetPath,
    cacheKey: input.cacheKey,
    speaker: input.speaker,
    text: input.text,
    pace: input.pace,
    pitch: input.pitch,
    loudness: input.loudness,
    approvedAt: new Date().toISOString(),
  };

  await writeFile(APPROVALS_PATH, JSON.stringify(approvals, null, 2) + "\n", "utf8");

  return NextResponse.json({
    ok: true,
    targetPath: input.targetPath,
    lineId: input.lineId,
  });
}
