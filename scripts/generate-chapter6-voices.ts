import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_SARVAM_CONFIG, synthesizeSpeech } from "@/lib/sarvam/client";
import { sanitizeSpeechText } from "@/lib/sarvam/sanitizeSpeech";

const SCRIPT_PATH = path.join(
  process.cwd(),
  "docs",
  "assets",
  "chapter-06-dialogue-script.json",
);
const CACHE_PATH = path.join(
  process.cwd(),
  "scripts",
  "chapter6-voice-cache.json",
);

const PLAYER_SPEAKER = "dev_en_conversational";
const RED_MAN_SPEAKER = "sarang_en_narration";

interface ScriptLine {
  id: string;
  character: "player" | "man-in-red";
  performance_direction: string;
  text: string;
  target_file: string;
}

interface DeliveryConfig {
  spokenText: string;
  pace: number;
  pitch: number;
  loudness: number;
}

function getDelivery(line: ScriptLine): DeliveryConfig {
  const plain = sanitizeSpeechText(line.text, { keepSupportedTags: false });
  switch (line.id) {
    // Player lines
    case "arrival":
      return { spokenText: plain, pace: 0.96, pitch: 0, loudness: 0.96 };
    case "steps":
      return { spokenText: plain, pace: 0.93, pitch: -0.01, loudness: 0.9 };
    case "question":
      return { spokenText: plain, pace: 1.0, pitch: 0.01, loudness: 1.02 };
    case "warning":
      return { spokenText: plain, pace: 0.92, pitch: -0.01, loudness: 0.88 };
    case "accept":
      return { spokenText: plain, pace: 0.95, pitch: 0, loudness: 0.96 };
    case "memory":
      return { spokenText: "I remember driving home. I remember... driving past this stall.", pace: 0.92, pitch: 0.01, loudness: 0.98 };
    case "refuse":
      return { spokenText: plain, pace: 0.95, pitch: -0.01, loudness: 1.02 };
    case "photo":
      return { spokenText: plain, pace: 0.99, pitch: 0.01, loudness: 1.02 };
    case "letter":
      return { spokenText: plain, pace: 0.95, pitch: 0, loudness: 0.98 };
    case "doubt":
      return { spokenText: plain, pace: 0.97, pitch: 0, loudness: 1.0 };
    case "prints":
      return { spokenText: plain, pace: 0.95, pitch: 0, loudness: 0.98 };
    case "end":
      return { spokenText: plain, pace: 0.94, pitch: -0.01, loudness: 0.98 };

    // Man in Red lines: warm & welcoming -> amused -> cold menace -> distant resigned
    case "welcome":
      return { spokenText: plain, pace: 0.94, pitch: -0.01, loudness: 0.98 };
    case "wish":
      return { spokenText: plain, pace: 0.92, pitch: -0.02, loudness: 0.96 };
    case "offer":
      return { spokenText: plain, pace: 0.9, pitch: -0.02, loudness: 0.94 };
    case "response":
      return { spokenText: "That's a first.", pace: 0.9, pitch: -0.02, loudness: 0.96 };
    case "lie":
      return { spokenText: plain, pace: 0.93, pitch: -0.02, loudness: 0.98 };
    case "answer":
      return { spokenText: plain, pace: 0.89, pitch: -0.03, loudness: 1.0 };
    case "call":
      return { spokenText: plain, pace: 0.91, pitch: -0.02, loudness: 0.94 };
    case "back":
      return { spokenText: plain, pace: 0.88, pitch: -0.02, loudness: 0.9 };
    case "tower":
      return { spokenText: "Go on, then. Ask him what happened.", pace: 0.89, pitch: -0.03, loudness: 0.94 };
    default:
      return { spokenText: plain, pace: 0.94, pitch: -0.01, loudness: 0.96 };
  }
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

function hashLine(d: DeliveryConfig, speaker: string): string {
  return createHash("sha256")
    .update(
      `${DEFAULT_SARVAM_CONFIG.model}:${speaker}:${d.pace}:${d.pitch}:${d.loudness}:${d.spokenText}`,
    )
    .digest("hex")
    .slice(0, 16);
}

async function synthWithRetry(d: DeliveryConfig, speaker: string) {
  let attempt = 0;
  while (attempt <= 2) {
    try {
      return await synthesizeSpeech(
        {
          text: d.spokenText,
          languageCode: "en-IN",
          speaker,
          pace: d.pace,
          pitch: d.pitch,
          loudness: d.loudness,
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
  let cache: Record<
    string,
    { hash: string; speaker: string; requestId: string | null }
  > = {};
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
    const speaker =
      line.character === "man-in-red" ? RED_MAN_SPEAKER : PLAYER_SPEAKER;
    const delivery = getDelivery(line);
    const outPath = path.join(
      process.cwd(),
      "public",
      line.target_file.replace(/^\/+/, ""),
    );
    const hash = hashLine(delivery, speaker);

    if (cache[line.id]?.hash === hash && existsSync(outPath)) {
      const buf = await readFile(outPath);
      assertValidWav(buf, line.id);
      cached += 1;
      continue;
    }

    await mkdir(path.dirname(outPath), { recursive: true });
    const res = await synthWithRetry(delivery, speaker);
    const buf = Buffer.from(res.audioBase64, "base64");
    assertValidWav(buf, line.id);
    await writeFile(outPath, buf);

    cache[line.id] = { hash, speaker, requestId: res.requestId };
    generated += 1;
    console.log(
      `[generated] ${line.id} (${line.character} -> ${speaker}) request_id=${res.requestId} bytes=${buf.length} warnings=${JSON.stringify(res.warnings)}`,
    );
  }

  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
  console.log(
    `Chapter 6 voice generation complete. Generated=${generated}, Cached=${cached}, Total=${lines.length}`,
  );
}

void main();
