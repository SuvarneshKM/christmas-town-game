import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_SARVAM_CONFIG, synthesizeSpeech } from "@/lib/sarvam/client";

const AUDITION_DIR = path.join(
  process.cwd(),
  "public",
  "audio",
  "auditions",
  "casting",
);
const MANIFEST_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "castingAuditions.json",
);

const MAX_RETRIES = 2;

interface AuditionSpec {
  id: string;
  group: "comparison" | "emotional_takes";
  character: "player" | "radio" | "woman";
  roleLabel: string;
  speaker: string;
  takeLabel: string;
  text: string;
  pace: number;
  pitch: number;
  loudness: number;
  filename: string;
}

const AUDITIONS: AuditionSpec[] = [
  // 1. Identical comparison dialogue for ALL 6 verified speakers
  // Player (Primary: dev_en_conversational | Alt: deven_en_conversation)
  {
    id: "cmp_player_primary",
    group: "comparison",
    character: "player",
    roleLabel: "Player — Primary",
    speaker: "dev_en_conversational",
    takeLabel: "Primary Casting",
    text: "<confused>Wait... eleven forty-seven? That's impossible. My car died twenty minutes ago.",
    pace: 0.98,
    pitch: 0,
    loudness: 1.0,
    filename: "cmp-player-dev.wav",
  },
  {
    id: "cmp_player_alt",
    group: "comparison",
    character: "player",
    roleLabel: "Player — Alternative",
    speaker: "deven_en_conversation",
    takeLabel: "Alternative Casting",
    text: "<confused>Wait... eleven forty-seven? That's impossible. My car died twenty minutes ago.",
    pace: 0.98,
    pitch: 0,
    loudness: 1.0,
    filename: "cmp-player-deven.wav",
  },

  // Radio Stranger (Primary: varun_en_suspense | Alt: rustom_en_suspense)
  {
    id: "cmp_radio_primary",
    group: "comparison",
    character: "radio",
    roleLabel: "Radio Stranger — Primary",
    speaker: "varun_en_suspense",
    takeLabel: "Primary Casting",
    text: "<fear>Hey—listen to me! <whisper>Don't let the bell ring thirteen times.",
    pace: 0.96,
    pitch: 0,
    loudness: 1.02,
    filename: "cmp-radio-varun.wav",
  },
  {
    id: "cmp_radio_alt",
    group: "comparison",
    character: "radio",
    roleLabel: "Radio Stranger — Alternative",
    speaker: "rustom_en_suspense",
    takeLabel: "Alternative Casting",
    text: "<fear>Hey—listen to me! <whisper>Don't let the bell ring thirteen times.",
    pace: 0.96,
    pitch: 0,
    loudness: 1.02,
    filename: "cmp-radio-rustom.wav",
  },

  // Mysterious Woman (Primary: chandrika_en_stories | Alt: neha_en_latenight)
  {
    id: "cmp_woman_primary",
    group: "comparison",
    character: "woman",
    roleLabel: "Mysterious Woman — Primary",
    speaker: "chandrika_en_stories",
    takeLabel: "Primary Casting",
    text: "<confused>Your car? Oh... that's how it happened last time, too.",
    pace: 0.96,
    pitch: 0,
    loudness: 1.0,
    filename: "cmp-woman-chandrika.wav",
  },
  {
    id: "cmp_woman_alt",
    group: "comparison",
    character: "woman",
    roleLabel: "Mysterious Woman — Alternative",
    speaker: "neha_en_latenight",
    takeLabel: "Alternative Casting",
    text: "<confused>Your car? Oh... that's how it happened last time, too.",
    pace: 0.96,
    pitch: 0,
    loudness: 1.0,
    filename: "cmp-woman-neha.wav",
  },

  // 2. Three alternative takes for key emotional dialogue
  // Radio desperate warning (3 takes)
  {
    id: "emo_radio_t1",
    group: "emotional_takes",
    character: "radio",
    roleLabel: "Radio Warning (Key Moment)",
    speaker: "varun_en_suspense",
    takeLabel: "Take 1 — Urgent",
    text: "<fear>Hey—can you hear me? <gasp> Don't let the bell hit thirteen. Please!",
    pace: 1.0,
    pitch: 0.01,
    loudness: 1.04,
    filename: "emo-radio-t1.wav",
  },
  {
    id: "emo_radio_t2",
    group: "emotional_takes",
    character: "radio",
    roleLabel: "Radio Warning (Key Moment)",
    speaker: "varun_en_suspense",
    takeLabel: "Take 2 — Hushed Panic",
    text: "<whisper>Hey... are you at the gate? <fear> Just don't let it ring thirteen times.",
    pace: 0.94,
    pitch: 0,
    loudness: 1.0,
    filename: "emo-radio-t2.wav",
  },
  {
    id: "emo_radio_t3",
    group: "emotional_takes",
    character: "radio",
    roleLabel: "Radio Warning (Key Moment)",
    speaker: "rustom_en_suspense",
    takeLabel: "Take 3 — Alt Speaker",
    text: "<fear>Hey—can you hear me? <whisper>Don't let the bell hit thirteen. Please!",
    pace: 0.95,
    pitch: -0.02,
    loudness: 1.02,
    filename: "emo-radio-t3.wav",
  },

  // Woman terrified warning (3 takes)
  {
    id: "emo_woman_t1",
    group: "emotional_takes",
    character: "woman",
    roleLabel: "Woman — Terrified Warning",
    speaker: "chandrika_en_stories",
    takeLabel: "Take 1 — Breathless",
    text: "<fear>Go inside! You shouldn't be outside when the bells ring.",
    pace: 1.02,
    pitch: 0.02,
    loudness: 1.04,
    filename: "emo-woman-t1.wav",
  },
  {
    id: "emo_woman_t2",
    group: "emotional_takes",
    character: "woman",
    roleLabel: "Woman — Terrified Warning",
    speaker: "chandrika_en_stories",
    takeLabel: "Take 2 — Secretive Whisper",
    text: "<whisper>Go inside right now. <fear> You shouldn't be out here when they ring.",
    pace: 0.95,
    pitch: 0,
    loudness: 0.98,
    filename: "emo-woman-t2.wav",
  },
  {
    id: "emo_woman_t3",
    group: "emotional_takes",
    character: "woman",
    roleLabel: "Woman — Terrified Warning",
    speaker: "neha_en_latenight",
    takeLabel: "Take 3 — Alt Speaker",
    text: "<fear>Go inside! You shouldn't be outside when the bells ring.",
    pace: 0.96,
    pitch: 0,
    loudness: 1.0,
    filename: "emo-woman-t3.wav",
  },

  // Woman cheerful greeting (3 takes)
  {
    id: "emo_greeting_t1",
    group: "emotional_takes",
    character: "woman",
    roleLabel: "Woman — Cheerful Greeting",
    speaker: "chandrika_en_stories",
    takeLabel: "Take 1 — Warm",
    text: "<happy>Oh! Merry Christmas! You're finally here.",
    pace: 1.02,
    pitch: 0.02,
    loudness: 1.02,
    filename: "emo-greeting-t1.wav",
  },
  {
    id: "emo_greeting_t2",
    group: "emotional_takes",
    character: "woman",
    roleLabel: "Woman — Cheerful Greeting",
    speaker: "chandrika_en_stories",
    takeLabel: "Take 2 — Bright & Quick",
    text: "<happy>Merry Christmas! <chuckle> You're finally here!",
    pace: 1.04,
    pitch: 0.02,
    loudness: 1.04,
    filename: "emo-greeting-t2.wav",
  },
  {
    id: "emo_greeting_t3",
    group: "emotional_takes",
    character: "woman",
    roleLabel: "Woman — Cheerful Greeting",
    speaker: "neha_en_latenight",
    takeLabel: "Take 3 — Alt Speaker",
    text: "<happy>Oh! Merry Christmas! You're finally here.",
    pace: 1.0,
    pitch: 0,
    loudness: 1.0,
    filename: "emo-greeting-t3.wav",
  },
];

function assertValidWav(buf: Buffer, label: string): void {
  if (buf.length < 44) throw new Error(`${label} too small (${buf.length}B)`);
  const riff = buf.subarray(0, 4).toString("ascii");
  const wave = buf.subarray(8, 12).toString("ascii");
  if (riff !== "RIFF" || wave !== "WAVE") {
    throw new Error(`${label} invalid WAV header ${riff}/${wave}`);
  }
}

async function generateWithRetry(spec: AuditionSpec) {
  let attempt = 0;
  while (attempt <= MAX_RETRIES) {
    try {
      return await synthesizeSpeech(
        {
          text: spec.text,
          languageCode: "en-IN",
          speaker: spec.speaker,
          pace: spec.pace,
          pitch: spec.pitch,
          loudness: spec.loudness,
          outputAudioCodec: "wav",
          speechSampleRate: 24000,
        },
        { timeoutMs: 120_000 },
      );
    } catch (err) {
      attempt += 1;
      if (attempt > MAX_RETRIES) throw err;
      const backoff = 1000 * attempt;
      console.warn(`[retry ${attempt}/${MAX_RETRIES}] ${spec.id} waiting ${backoff}ms`);
      await new Promise((r) => setTimeout(r, backoff));
    }
  }
  throw new Error(`Failed to generate ${spec.id}`);
}

async function main() {
  if (!process.env.SARVAM_API_KEY?.trim()) {
    console.error("SARVAM_API_KEY is missing.");
    process.exitCode = 1;
    return;
  }

  await mkdir(AUDITION_DIR, { recursive: true });

  const entries: Array<
    AuditionSpec & {
      publicUrl: string;
      requestId: string | null;
      warnings: string[];
      latencyMs: number;
      bytes: number;
      model: string;
      languageCode: string;
      sampleRate: number;
    }
  > = [];

  for (const spec of AUDITIONS) {
    const outPath = path.join(AUDITION_DIR, spec.filename);
    if (existsSync(outPath)) {
      const existing = await readFile(outPath);
      assertValidWav(existing, spec.filename);
      console.log(`[skip:exists] ${spec.id} -> ${spec.filename} (${existing.length} bytes)`);
      entries.push({
        ...spec,
        publicUrl: `/audio/auditions/casting/${spec.filename}`,
        requestId: null,
        warnings: [],
        latencyMs: 0,
        bytes: existing.length,
        model: DEFAULT_SARVAM_CONFIG.model,
        languageCode: "en-IN",
        sampleRate: 24000,
      });
      continue;
    }

    const res = await generateWithRetry(spec);
    const buf = Buffer.from(res.audioBase64, "base64");
    assertValidWav(buf, spec.filename);
    await writeFile(outPath, buf);

    console.log(
      `[generated] ${spec.id} speaker=${spec.speaker} request_id=${res.requestId ?? "n/a"} latency=${res.latencyMs}ms bytes=${buf.length} warnings=${JSON.stringify(res.warnings)}`,
    );

    entries.push({
      ...spec,
      publicUrl: `/audio/auditions/casting/${spec.filename}`,
      requestId: res.requestId,
      warnings: res.warnings,
      latencyMs: res.latencyMs,
      bytes: buf.length,
      model: res.model,
      languageCode: "en-IN",
      sampleRate: 24000,
    });
  }

  await writeFile(
    MANIFEST_PATH,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        model: DEFAULT_SARVAM_CONFIG.model,
        languageCode: "en-IN",
        sampleRate: 24000,
        casting: {
          player: {
            primary: "dev_en_conversational",
            alternative: "deven_en_conversation",
          },
          radio: {
            primary: "varun_en_suspense",
            alternative: "rustom_en_suspense",
          },
          woman: {
            primary: "chandrika_en_stories",
            alternative: "neha_en_latenight",
          },
        },
        entries,
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  console.log(`Casting auditions complete: ${entries.length} WAV files saved.`);
}

void main();
