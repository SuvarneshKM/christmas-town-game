import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  DEFAULT_SARVAM_CONFIG,
  SarvamServiceError,
  synthesizeSpeech,
} from "@/lib/sarvam/client";

const CACHE_DIR = path.join(process.cwd(), "scripts", "voice-lab-cache");

const GenerateSchema = z.object({
  lineId: z.string().min(1).max(120),
  text: z.string().trim().min(1).max(1200),
  speaker: z.string().trim().min(1).max(80),
  pace: z.number().min(0.5).max(2).default(0.95),
  pitch: z.number().min(-0.5).max(0.5).default(0),
  loudness: z.number().min(0.5).max(2).default(1),
});

function computeCacheKey(input: z.infer<typeof GenerateSchema>): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        model: DEFAULT_SARVAM_CONFIG.model,
        text: input.text,
        speaker: input.speaker,
        pace: Number(input.pace.toFixed(2)),
        pitch: Number(input.pitch.toFixed(2)),
        loudness: Number(input.loudness.toFixed(2)),
      }),
    )
    .digest("hex")
    .slice(0, 20);
}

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

  const parsed = GenerateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid voice lab request." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const cacheKey = computeCacheKey(input);
  const wavPath = path.join(CACHE_DIR, `${cacheKey}.wav`);
  const metaPath = path.join(CACHE_DIR, `${cacheKey}.json`);

  await mkdir(CACHE_DIR, { recursive: true });

  // Return cached audio to avoid wasting API usage
  if (existsSync(wavPath) && existsSync(metaPath)) {
    try {
      const [buf, metaRaw] = await Promise.all([
        readFile(wavPath),
        readFile(metaPath, "utf8"),
      ]);
      const meta = JSON.parse(metaRaw) as {
        requestId?: string | null;
        warnings?: string[];
        latencyMs?: number;
      };
      return NextResponse.json({
        cacheKey,
        cached: true,
        audioBase64: buf.toString("base64"),
        mimeType: "audio/wav",
        model: DEFAULT_SARVAM_CONFIG.model,
        speaker: input.speaker,
        pace: input.pace,
        pitch: input.pitch,
        loudness: input.loudness,
        requestId: meta.requestId ?? null,
        warnings: meta.warnings ?? [],
        latencyMs: 0,
      });
    } catch {
      // Fall through to regenerate if cache file is unreadable
    }
  }

  try {
    const result = await synthesizeSpeech({
      text: input.text,
      speaker: input.speaker,
      pace: input.pace,
      pitch: input.pitch,
      loudness: input.loudness,
      outputAudioCodec: "wav",
      speechSampleRate: 24000,
    });

    const audioBuf = Buffer.from(result.audioBase64, "base64");
    await Promise.all([
      writeFile(wavPath, audioBuf),
      writeFile(
        metaPath,
        JSON.stringify(
          {
            lineId: input.lineId,
            text: input.text,
            speaker: input.speaker,
            pace: input.pace,
            pitch: input.pitch,
            loudness: input.loudness,
            requestId: result.requestId,
            warnings: result.warnings,
            latencyMs: result.latencyMs,
            model: result.model,
            createdAt: new Date().toISOString(),
          },
          null,
          2,
        ),
        "utf8",
      ),
    ]);

    return NextResponse.json({
      cacheKey,
      cached: false,
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      model: result.model,
      speaker: input.speaker,
      pace: input.pace,
      pitch: input.pitch,
      loudness: input.loudness,
      requestId: result.requestId,
      warnings: result.warnings,
      latencyMs: result.latencyMs,
    });
  } catch (error) {
    if (error instanceof SarvamServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: "Unexpected error generating take." },
      { status: 500 },
    );
  }
}
