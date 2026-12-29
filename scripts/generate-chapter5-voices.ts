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
  "chapter-05-dialogue-script.json",
);
const CACHE_PATH = path.join(
  process.cwd(),
  "scripts",
  "chapter5-voice-cache.json",
);

const PLAYER_SPEAKER = "dev_en_conversational";
// Default pending audition approval — replace with approved choice from:
// dev-assets/audio/bellkeeper-auditions/ (rustom_en_suspense, dev_en_recovery, rohan_en_recovery)
const BELLKEEPER_SPEAKER = process.env.BELLKEEPER_SPEAKER?.trim() || "rustom_en_suspense";

interface ScriptLine {
  id: string;
  character: "player" | "bellkeeper";
  text: string;
  performance_direction: string;
  target_file: string;
}

interface DeliveryConfig {
  spokenText: string;
  pace: number;
  pitch: number;
  loudness: number;
}

function getDelivery(line: ScriptLine): DeliveryConfig {
  const isBellkeeper = line.character === "bellkeeper";
  const basePace = isBellkeeper ? 0.94 : 0.97;
  const basePitch = isBellkeeper ? -0.04 : 0;
  // Always strip XML/expression tags for plain-text synthesis so Sarvam never speaks markup aloud.
  const plain = sanitizeSpeechText(line.text, { keepSupportedTags: false });

  switch (line.id) {
    case "arrival":
      return { spokenText: plain, pace: 0.95, pitch: 0, loudness: 0.95 };
    case "rope-warning":
      return { spokenText: plain, pace: 1.04, pitch: 0.0, loudness: 1.1 };
    case "letter-found":
      return { spokenText: plain, pace: 0.95, pitch: 0, loudness: 0.95 };
    case "letter-request":
      return { spokenText: plain, pace: 0.95, pitch: -0.02, loudness: 0.98 };
    case "remembered":
      return { spokenText: plain, pace: 0.92, pitch: -0.04, loudness: 0.92 };
    case "girl-recognized":
      return { spokenText: "That girl... I saw her outside my car.", pace: 0.92, pitch: 0, loudness: 0.98 };
    case "girl-question":
      return { spokenText: plain, pace: 0.98, pitch: -0.02, loudness: 1.02 };
    case "girl-identity":
      return { spokenText: plain, pace: 0.98, pitch: 0, loudness: 1.0 };
    case "daughter":
      return { spokenText: plain, pace: 0.9, pitch: -0.04, loudness: 0.92 };
    case "wish":
      return { spokenText: plain, pace: 0.9, pitch: -0.04, loudness: 0.92 };
    case "curse":
      return { spokenText: plain, pace: 0.91, pitch: -0.04, loudness: 0.92 };
    case "mechanism-awakes":
      return { spokenText: "No, no... it's moving again!", pace: 1.05, pitch: 0.0, loudness: 1.08 };
    case "gear-instruction":
      return { spokenText: plain, pace: 1.03, pitch: -0.02, loudness: 1.06 };
    case "gear-solved":
      return { spokenText: plain, pace: 0.94, pitch: -0.03, loudness: 0.96 };
    case "end-loop":
      return { spokenText: plain, pace: 0.96, pitch: 0.0, loudness: 1.02 };
    case "undo-wish":
      return { spokenText: plain, pace: 0.94, pitch: -0.03, loudness: 1.0 };
    case "clockmaker-question":
      return { spokenText: plain, pace: 1.02, pitch: 0.0, loudness: 1.04 };
    case "clockmaker-location":
      return { spokenText: plain, pace: 0.92, pitch: -0.04, loudness: 0.95 };
    case "granter":
      return { spokenText: plain, pace: 0.93, pitch: -0.03, loudness: 0.96 };
    case "red-man":
      return { spokenText: plain, pace: 0.95, pitch: 0.0, loudness: 0.98 };
    case "warning":
      return { spokenText: plain, pace: 0.9, pitch: -0.04, loudness: 0.9 };
    case "escape":
      return { spokenText: plain, pace: 1.08, pitch: 0.0, loudness: 1.12 };
    case "objective":
      return { spokenText: plain, pace: 0.94, pitch: -0.01, loudness: 0.98 };
    default:
      return { spokenText: plain, pace: basePace, pitch: basePitch, loudness: 1.0 };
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
      line.character === "bellkeeper" ? BELLKEEPER_SPEAKER : PLAYER_SPEAKER;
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
    `Chapter 5 voice generation complete. Generated=${generated}, Cached=${cached}, Total=${lines.length}`,
  );
}

void main();
