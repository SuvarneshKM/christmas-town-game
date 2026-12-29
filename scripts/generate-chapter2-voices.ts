import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_SARVAM_CONFIG, synthesizeSpeech } from "@/lib/sarvam/client";

const OUTPUT_DIR = path.join(
  process.cwd(),
  "public",
  "audio",
  "dialogue",
  "chapter-02",
);
const CACHE_PATH = path.join(
  process.cwd(),
  "scripts",
  "chapter2-voice-cache.json",
);

const WOMAN_SPEAKER = "ishita_en_stories";
const PLAYER_SPEAKER = "dev_en_conversational";

interface LineSpec {
  id: string;
  role: "woman" | "player";
  filename: string;
  text: string;
}

const CHAPTER2_LINES: LineSpec[] = [
  // Player narration (6)
  {
    id: "ch2_player_n01_arrival",
    role: "player",
    filename: "player-n01-arrival.wav",
    text: "Finally... a town. Maybe someone here can help me.",
  },
  {
    id: "ch2_player_n02_empty",
    role: "player",
    filename: "player-n02-empty.wav",
    text: "All these decorations... but where is everyone?",
  },
  {
    id: "ch2_player_n03_present",
    role: "player",
    filename: "player-n03-present.wav",
    text: "Ethan? That's my name... How does someone here know my name?",
  },
  {
    id: "ch2_player_n04_clock",
    role: "player",
    filename: "player-n04-clock.wav",
    text: "<confused>Eleven forty-seven? That's impossible. I've been walking for ages.",
  },
  {
    id: "ch2_player_n05_hello",
    role: "player",
    filename: "player-n05-hello.wav",
    text: "Hello? Is anyone there?",
  },
  {
    id: "ch2_player_n06_after_woman",
    role: "player",
    filename: "player-n06-after-woman.wav",
    text: "<confused>What did she mean by last time?",
  },

  // Woman conversation (8)
  {
    id: "ch2_woman_01_greeting",
    role: "woman",
    filename: "woman-01-greeting.wav",
    text: "<happy>Merry Christmas! You're finally here.",
  },
  {
    id: "ch2_player_01_car",
    role: "player",
    filename: "player-01-car.wav",
    text: "My car broke down. Is there a mechanic nearby?",
  },
  {
    id: "ch2_woman_02_last_time",
    role: "woman",
    filename: "woman-02-last-time.wav",
    text: "<confused>Your car? Oh... that's how it happened last time, too.",
  },
  {
    id: "ch2_player_02_last_time",
    role: "player",
    filename: "player-02-last-time.wav",
    text: "<confused>Last time?",
  },
  {
    id: "ch2_woman_03_remember",
    role: "woman",
    filename: "woman-03-remember.wav",
    text: "<fear>Oh... you don't remember, do you?",
  },
  {
    id: "ch2_player_03_what_was_that",
    role: "player",
    filename: "player-03-what-was-that.wav",
    text: "<fear>What was that?",
  },
  {
    id: "ch2_woman_04_go_inside",
    role: "woman",
    filename: "woman-04-go-inside.wav",
    text: "<whisper>Go inside. The Toymaker can help you.",
  },
  {
    id: "ch2_woman_05_bells",
    role: "woman",
    filename: "woman-05-bells.wav",
    text: "<fear>You shouldn't be outside when the bells ring.",
  },
];

interface CacheFile {
  model: string;
  womanSpeaker: string;
  playerSpeaker: string;
  entries: Record<
    string,
    {
      hash: string;
      speaker: string;
      outputPath: string;
      requestId: string | null;
      warnings: string[];
      generatedAt: string;
    }
  >;
}

function hashLine(text: string, speaker: string): string {
  return createHash("sha256")
    .update(`${DEFAULT_SARVAM_CONFIG.model}:${speaker}:${text}`)
    .digest("hex")
    .slice(0, 16);
}

async function loadCache(): Promise<CacheFile> {
  if (!existsSync(CACHE_PATH)) {
    return {
      model: DEFAULT_SARVAM_CONFIG.model,
      womanSpeaker: WOMAN_SPEAKER,
      playerSpeaker: PLAYER_SPEAKER,
      entries: {},
    };
  }
  try {
    return JSON.parse(await readFile(CACHE_PATH, "utf8")) as CacheFile;
  } catch {
    return {
      model: DEFAULT_SARVAM_CONFIG.model,
      womanSpeaker: WOMAN_SPEAKER,
      playerSpeaker: PLAYER_SPEAKER,
      entries: {},
    };
  }
}

function assertValidWav(buf: Buffer, label: string): void {
  if (buf.length < 44) {
    throw new Error(`${label} is too small to be a valid WAV (${buf.length} bytes)`);
  }
  const riff = buf.subarray(0, 4).toString("ascii");
  const wave = buf.subarray(8, 12).toString("ascii");
  if (riff !== "RIFF" || wave !== "WAVE") {
    throw new Error(`${label} has invalid WAV header (${riff}/${wave})`);
  }
}

async function main() {
  if (!process.env.SARVAM_API_KEY?.trim()) {
    console.error("SARVAM_API_KEY is missing.");
    process.exitCode = 1;
    return;
  }

  await mkdir(OUTPUT_DIR, { recursive: true });
  const cache = await loadCache();
  cache.womanSpeaker = WOMAN_SPEAKER;
  cache.playerSpeaker = PLAYER_SPEAKER;

  let generated = 0;
  let cached = 0;

  for (const line of CHAPTER2_LINES) {
    const speaker = line.role === "woman" ? WOMAN_SPEAKER : PLAYER_SPEAKER;
    const hash = hashLine(line.text, speaker);
    const outPath = path.join(OUTPUT_DIR, line.filename);
    const existing = cache.entries[line.id];

    if (existing?.hash === hash && existsSync(outPath)) {
      const buf = await readFile(outPath);
      assertValidWav(buf, line.filename);
      console.log(`[skip:cached] ${line.id} (${buf.length} bytes)`);
      cached += 1;
      continue;
    }

    const result = await synthesizeSpeech({
      text: line.text,
      speaker,
      pace: line.role === "woman" ? 0.95 : 0.94,
    });

    const audioBuf = Buffer.from(result.audioBase64, "base64");
    assertValidWav(audioBuf, line.filename);
    await writeFile(outPath, audioBuf);

    cache.entries[line.id] = {
      hash,
      speaker,
      outputPath: path.relative(process.cwd(), outPath),
      requestId: result.requestId,
      warnings: result.warnings,
      generatedAt: new Date().toISOString(),
    };
    generated += 1;
    console.log(
      `[generated] ${line.id} -> ${line.filename} (${audioBuf.length} bytes) speaker=${speaker} request_id=${result.requestId ?? "n/a"}`,
    );
  }

  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
  console.log(`Done. Generated=${generated}, Cached=${cached}, Total=${CHAPTER2_LINES.length}`);
}

void main();
