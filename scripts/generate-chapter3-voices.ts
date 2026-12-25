import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_SARVAM_CONFIG, synthesizeSpeech } from "@/lib/sarvam/client";

const AUDITION_DIR = path.join(
  process.cwd(),
  "public",
  "audio",
  "auditions",
  "toymaker",
);
const DIALOGUE_DIR = path.join(
  process.cwd(),
  "public",
  "audio",
  "dialogue",
  "chapter-03",
);
const CACHE_PATH = path.join(
  process.cwd(),
  "scripts",
  "chapter3-voice-cache.json",
);
const AUDITION_MANIFEST_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "toymakerAuditions.json",
);

const PLAYER_SPEAKER = "dev_en_conversational";
const DEFAULT_TOYMAKER_SPEAKER = "shubh_en_narration_gentle";
const TOYMAKER_CANDIDATES = [
  "shubh_en_narration_gentle",
  "rustom_en_suspense",
  "deven_en_conversation",
];

interface LineSpec {
  id: string;
  role: "player" | "toymaker";
  filename: string;
  text: string;
  pace: number;
  pitch: number;
}

const TOYMAKER_AUDITION_TEXT =
  "More times than you'd believe. You always come looking for help... at a place that doesn't know how to end.";

const CHAPTER3_LINES: LineSpec[] = [
  // Entrance
  { id: "ch3_player_01_hello", role: "player", filename: "player-01-hello.wav", text: "Hello? Anyone here?", pace: 0.96, pitch: 0 },
  { id: "ch3_toymaker_01_door", role: "toymaker", filename: "toymaker-01-door.wav", text: "Close the door. The cold gets into the wood.", pace: 0.93, pitch: 0 },
  { id: "ch3_player_02_woman", role: "player", filename: "player-02-woman.wav", text: "A woman outside told me you could help.", pace: 0.98, pitch: 0 },
  { id: "ch3_toymaker_02_did_she", role: "toymaker", filename: "toymaker-02-did-she.wav", text: "Did she now?", pace: 0.92, pitch: 0 },

  // Optional explorations
  { id: "ch3_player_03_car", role: "player", filename: "player-03-car.wav", text: "<confused>That's... my car.", pace: 0.95, pitch: 0 },
  { id: "ch3_player_04_girl", role: "player", filename: "player-04-girl.wav", text: "<confused>That little girl... I've seen her before.", pace: 0.95, pitch: 0 },
  { id: "ch3_player_05_box", role: "player", filename: "player-05-box.wav", text: "<fear>No... I just closed it.", pace: 0.96, pitch: 0 },

  // Workbench & drawer revelation
  { id: "ch3_player_06_me", role: "player", filename: "player-06-me.wav", text: "<confused>Is that supposed to be me?", pace: 0.96, pitch: 0 },
  { id: "ch3_toymaker_03_easier", role: "toymaker", filename: "toymaker-03-easier.wav", text: "It was easier this time.", pace: 0.92, pitch: 0 },
  { id: "ch3_player_07_what", role: "player", filename: "player-07-what.wav", text: "<confused>What?", pace: 0.98, pitch: 0 },
  { id: "ch3_toymaker_04_face", role: "toymaker", filename: "toymaker-04-face.wav", text: "Your face. I remembered it.", pace: 0.91, pitch: 0 },
  { id: "ch3_player_08_met", role: "player", filename: "player-08-met.wav", text: "Have we met before?", pace: 0.96, pitch: 0 },
  { id: "ch3_toymaker_05_more_times", role: "toymaker", filename: "toymaker-05-more-times.wav", text: "More times than you'd believe.", pace: 0.92, pitch: 0 },
  { id: "ch3_toymaker_06_always_come", role: "toymaker", filename: "toymaker-06-always-come.wav", text: "You always come looking for help.", pace: 0.92, pitch: 0 },
  { id: "ch3_player_09_place", role: "player", filename: "player-09-place.wav", text: "<fear>What is this place?", pace: 0.96, pitch: 0 },
  { id: "ch3_toymaker_07_no_end", role: "toymaker", filename: "toymaker-07-no-end.wav", text: "A place that doesn't know how to end.", pace: 0.9, pitch: 0 },

  // Key & warning
  { id: "ch3_toymaker_08_post_office", role: "toymaker", filename: "toymaker-08-post-office.wav", text: "The post office. There's something waiting for you.", pace: 0.93, pitch: 0 },
  { id: "ch3_player_10_what_is_it", role: "player", filename: "player-10-what-is-it.wav", text: "What is it?", pace: 0.98, pitch: 0 },
  { id: "ch3_toymaker_09_left_behind", role: "toymaker", filename: "toymaker-09-left-behind.wav", text: "Something you left behind.", pace: 0.91, pitch: 0 },
  { id: "ch3_toymaker_10_need_to_go", role: "toymaker", filename: "toymaker-10-need-to-go.wav", text: "You need to go.", pace: 0.94, pitch: 0 },
  { id: "ch3_player_11_car_wait", role: "player", filename: "player-11-car-wait.wav", text: "Wait. What about my car?", pace: 1.0, pitch: 0 },
  { id: "ch3_toymaker_11_forget_car", role: "toymaker", filename: "toymaker-11-forget-car.wav", text: "Forget the car.", pace: 0.92, pitch: 0 },
  { id: "ch3_toymaker_12_man_in_red", role: "toymaker", filename: "toymaker-12-man-in-red.wav", text: "<whisper>And whatever he promises you... don't trust the man in red.", pace: 0.92, pitch: 0 },
  { id: "ch3_toymaker_13_remember", role: "toymaker", filename: "toymaker-13-remember.wav", text: "<whisper>Remember your name.", pace: 0.9, pitch: 0 },
];

function assertValidWav(buf: Buffer, label: string): void {
  if (buf.length < 44) throw new Error(`${label} too small (${buf.length}B)`);
  if (buf.subarray(0, 4).toString("ascii") !== "RIFF" || buf.subarray(8, 12).toString("ascii") !== "WAVE") {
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

  await mkdir(AUDITION_DIR, { recursive: true });
  await mkdir(DIALOGUE_DIR, { recursive: true });

  // 1. Generate Toymaker speaker comparison samples first
  const auditionEntries = [];
  for (const speaker of TOYMAKER_CANDIDATES) {
    const filename = `toymaker-audition-${speaker}.wav`;
    const outPath = path.join(AUDITION_DIR, filename);
    if (!existsSync(outPath)) {
      const res = await synthWithRetry(TOYMAKER_AUDITION_TEXT, speaker, 0.92, 0);
      const buf = Buffer.from(res.audioBase64, "base64");
      assertValidWav(buf, filename);
      await writeFile(outPath, buf);
      console.log(`[audition] ${speaker} request_id=${res.requestId} bytes=${buf.length} warnings=${JSON.stringify(res.warnings)}`);
    }
    auditionEntries.push({
      speaker,
      text: TOYMAKER_AUDITION_TEXT,
      publicUrl: `/audio/auditions/toymaker/${filename}`,
    });
  }

  await writeFile(
    AUDITION_MANIFEST_PATH,
    JSON.stringify({ model: DEFAULT_SARVAM_CONFIG.model, entries: auditionEntries }, null, 2) + "\n",
    "utf8",
  );

  // 2. Generate all 24 Chapter 3 dialogue clips (cached)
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

  for (const line of CHAPTER3_LINES) {
    const speaker = line.role === "player" ? PLAYER_SPEAKER : DEFAULT_TOYMAKER_SPEAKER;
    const hash = hashLine(line.text, speaker, line.pace, line.pitch);
    const outPath = path.join(DIALOGUE_DIR, line.filename);
    if (cache[line.id]?.hash === hash && existsSync(outPath)) {
      const buf = await readFile(outPath);
      assertValidWav(buf, line.filename);
      cached += 1;
      continue;
    }

    const res = await synthWithRetry(line.text, speaker, line.pace, line.pitch);
    const buf = Buffer.from(res.audioBase64, "base64");
    assertValidWav(buf, line.filename);
    await writeFile(outPath, buf);
    cache[line.id] = { hash, speaker, requestId: res.requestId };
    generated += 1;
    console.log(`[generated] ${line.id} (${speaker}) request_id=${res.requestId} bytes=${buf.length} warnings=${JSON.stringify(res.warnings)}`);
  }

  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
  console.log(`Chapter 3 voice generation complete. Auditions=${auditionEntries.length}, Generated=${generated}, Cached=${cached}`);
}

void main();
