import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_SARVAM_CONFIG, synthesizeSpeech } from "@/lib/sarvam/client";

const SCRIPT_PATH = path.join(
  process.cwd(),
  "docs",
  "assets",
  "chapter-04-dialogue-script.json",
);
const CACHE_PATH = path.join(
  process.cwd(),
  "scripts",
  "chapter4-voice-cache.json",
);

const PLAYER_SPEAKER = "dev_en_conversational";

interface ScriptLine {
  id: string;
  character: "player" | "previous-loop-player";
  text: string;
  target_file: string;
}

function assertValidWav(buf: Buffer, label: string): void {
  if (buf.length < 44) throw new Error(`${label} too small (${buf.length}B)`);
  if (
    buf.subarray(0, 4).toString("ascii") !== "RIFF" ||
    buf.subarray(8, 12).toString("ascii") !== "WAVE"
  ) {
    throw new Error(`${label} invalid WAV header`);
  }
}

function hashLine(text: string, speaker: string, pace: number, pitch: number): string {
  return createHash("sha256")
    .update(`${DEFAULT_SARVAM_CONFIG.model}:${speaker}:${pace}:${pitch}:${text}`)
    .digest("hex")
    .slice(0, 16);
}

async function synthWithRetry(text: string, speaker: string, pace: number, pitch: number) {
  let attempt = 0;
  while (attempt <= 2) {
    try {
      return await synthesizeSpeech(
        {
          text,
          languageCode: "en-IN",
          speaker,
          pace,
          pitch,
          loudness: 1.0,
          outputAudioCodec: "wav",
          speechSampleRate: 24000,
        },
        { timeoutMs: 120_000 },
      );
    } catch (err) {
      attempt += 1;
      if (attempt > 2) throw err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
  throw new Error("Exhausted retries");
}

async function main() {
  if (!process.env.SARVAM_API_KEY?.trim()) {
    console.error("SARVAM_API_KEY is missing.");
    process.exitCode = 1;
    return;
  }

  const lines = JSON.parse(await readFile(SCRIPT_PATH, "utf8")) as ScriptLine[];
  let cache: Record<string, { hash: string; speaker: string; requestId: string | null }> = {};
  if (existsSync(CACHE_PATH)) {
    try {
      cache = JSON.parse(await readFile(CACHE_PATH, "utf8")) as typeof cache;
    } catch {
      cache = {};
    }
  }

  let generated = 0;
  let cached = 0;

  for (const line of lines) {
    const isPastSelf = line.character === "previous-loop-player";
    const pace = isPastSelf ? 0.91 : 0.96;
    const pitch = isPastSelf ? -0.02 : 0;
    const outPath = path.join(process.cwd(), "public", line.target_file.replace(/^\/+/, ""));
    const hash = hashLine(line.text, PLAYER_SPEAKER, pace, pitch);

    if (cache[line.id]?.hash === hash && existsSync(outPath)) {
      const buf = await readFile(outPath);
      assertValidWav(buf, line.id);
      cached += 1;
      continue;
    }

    await mkdir(path.dirname(outPath), { recursive: true });
    const res = await synthWithRetry(line.text, PLAYER_SPEAKER, pace, pitch);
    const buf = Buffer.from(res.audioBase64, "base64");
    assertValidWav(buf, line.id);
    await writeFile(outPath, buf);

    cache[line.id] = { hash, speaker: PLAYER_SPEAKER, requestId: res.requestId };
    generated += 1;
    console.log(
      `[generated] ${line.id} (${line.character} -> ${PLAYER_SPEAKER}) request_id=${res.requestId} bytes=${buf.length} warnings=${JSON.stringify(res.warnings)}`,
    );
  }

  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
  console.log(`Chapter 4 voice generation complete. Generated=${generated}, Cached=${cached}, Total=${lines.length}`);
}

void main();
