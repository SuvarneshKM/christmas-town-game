import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_SARVAM_CONFIG, synthesizeSpeech } from "@/lib/sarvam/client";

const SCRIPT_PATH = path.join(
  process.cwd(),
  "docs",
  "assets",
  "chapter-07-dialogue-script.json",
);
const CACHE_PATH = path.join(
  process.cwd(),
  "scripts",
  "chapter7-voice-cache.json",
);

const SPEAKERS: Record<string, string> = {
  player: "dev_en_conversational",
  clockmaker: "shubh_en_narration",
  "man-in-red": "sarang_en_narration",
  daughter: "neha_en_latenight",
  radio: "varun_en_suspense",
};

interface ScriptLine {
  id: string;
  character: "player" | "clockmaker" | "man-in-red" | "daughter" | "radio";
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
  switch (line.id) {
    // Clockmaker
    case "door-01":
      return { spokenText: `<sigh>${line.text}`, pace: 0.9, pitch: -0.02, loudness: 0.92 };
    case "slam-01":
      return { spokenText: `<sad>${line.text}`, pace: 0.91, pitch: -0.02, loudness: 0.95 };
    case "room-01":
      return { spokenText: line.text, pace: 0.91, pitch: -0.01, loudness: 0.94 };
    case "father-02":
      return { spokenText: `<sad>${line.text}`, pace: 0.87, pitch: -0.02, loudness: 0.92 };
    case "father-03":
      return { spokenText: `<whisper>${line.text}`, pace: 0.88, pitch: -0.02, loudness: 0.88 };
    case "portrait-01":
      return { spokenText: `<happy>She made me sit still for that picture. <pause> The longest minute of my life.`, pace: 0.91, pitch: -0.01, loudness: 0.94 };
    case "girl-03":
      return { spokenText: `<whisper>${line.text}`, pace: 0.9, pitch: -0.02, loudness: 0.92 };
    case "photo-01":
      return { spokenText: line.text, pace: 0.91, pitch: -0.01, loudness: 0.95 };
    case "restored-01":
      return { spokenText: `<surprised>${line.text}`, pace: 0.96, pitch: 0.01, loudness: 0.98 };
    case "choice-01":
      return { spokenText: `<sad>Please. <pause> Let me see her again.`, pace: 0.89, pitch: -0.01, loudness: 0.98 };
    case "truth-03":
      return { spokenText: `<sigh>${line.text}`, pace: 0.89, pitch: -0.02, loudness: 0.94 };
    case "truth-04":
      return { spokenText: `<pause>${line.text}`, pace: 0.92, pitch: -0.02, loudness: 1.02 };

    // Player
    case "door-02":
      return { spokenText: `<confused>${line.text}`, pace: 0.95, pitch: 0, loudness: 0.95 };
    case "father-01":
      return { spokenText: line.text, pace: 0.92, pitch: 0, loudness: 0.92 };
    case "watch-01":
      return { spokenText: `<surprised>Eleven forty-seven. <pause> That's when my car stopped.`, pace: 0.94, pitch: 0, loudness: 0.97 };
    case "road-01":
      return { spokenText: `<fear>Wait. <pause> The engine was still running.`, pace: 0.94, pitch: 0.01, loudness: 0.96 };
    case "girl-01":
      return { spokenText: `<sad>I saw her. <pause> I was afraid to stop.`, pace: 0.89, pitch: -0.01, loudness: 0.94 };
    case "girl-02":
      return { spokenText: `<sad>${line.text}`, pace: 0.88, pitch: -0.02, loudness: 0.92 };
    case "letter-01":
      return { spokenText: `My handwriting. <pause> I've been trying to tell myself for twelve nights.`, pace: 0.93, pitch: 0, loudness: 0.96 };
    case "timepiece-01":
      return { spokenText: `Eleven forty-seven. <pause> I remember what I did.`, pace: 0.93, pitch: -0.01, loudness: 0.98 };
    case "truth-01":
      return { spokenText: `<sad>She needed my help. <pause> I kept driving. <pause> I'm sorry.`, pace: 0.9, pitch: -0.01, loudness: 0.96 };
    case "truth-02":
      return { spokenText: line.text, pace: 0.91, pitch: -0.01, loudness: 0.95 };
    case "loop-01":
      return { spokenText: `<sad>${line.text}`, pace: 0.89, pitch: -0.02, loudness: 0.9 };
    case "chance-01":
      return { spokenText: `<fear>There she is. <pause> I can still stop.`, pace: 1.03, pitch: 0.01, loudness: 1.02 };

    // Man in Red
    case "twelve-01":
      return { spokenText: `<happy>${line.text}`, pace: 0.92, pitch: -0.02, loudness: 0.96 };
    case "forget-01":
      return { spokenText: `<happy>${line.text}`, pace: 0.9, pitch: -0.02, loudness: 0.96 };

    // Daughter
    case "choice-02":
      return { spokenText: line.text, pace: 0.93, pitch: 0.02, loudness: 0.95 };
    case "reunion-01":
      return { spokenText: `<happy>Dad. <pause> It's snowing.`, pace: 0.94, pitch: 0.02, loudness: 0.96 };
    case "stop-01":
      return { spokenText: `<sigh>${line.text}`, pace: 0.93, pitch: 0.02, loudness: 0.96 };

    // Radio
    case "home-01":
      return { spokenText: `Merry Christmas... <pause> and thank you.`, pace: 0.92, pitch: -0.01, loudness: 0.96 };

    default:
      return { spokenText: line.text, pace: 0.94, pitch: 0, loudness: 0.96 };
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
    const speaker = SPEAKERS[line.character];
    if (!speaker) throw new Error(`No speaker configured for ${line.character}`);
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
    `Chapter 7 voice generation complete. Generated=${generated}, Cached=${cached}, Total=${lines.length}`,
  );
}

void main();
