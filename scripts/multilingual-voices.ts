import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_SARVAM_CONFIG, synthesizeSpeech } from "@/lib/sarvam/client";
import { sanitizeSpeechText } from "@/lib/sarvam/sanitizeSpeech";
import { CHAPTER_TWO_DIALOGUE_SUBTITLES } from "@/lib/audio/chapterTwoCues";
import { CHAPTER_THREE_SUBTITLES } from "@/lib/audio/chapterThreeCues";
import { CHAPTER_FOUR_ASSETS, CHAPTER_FOUR_LETTER_LINES } from "@/lib/audio/chapterFourCues";
import { CHAPTER_FIVE_ASSETS, CHAPTER_FIVE_DIALOGUE_TEXT } from "@/lib/audio/chapterFiveCues";
import { CHAPTER_SIX_ASSETS, CHAPTER_SIX_DIALOGUE_TEXT } from "@/lib/audio/chapterSixCues";
import { CHAPTER_SEVEN_ASSETS, CHAPTER_SEVEN_DIALOGUE_TEXT } from "@/lib/audio/chapterSevenCues";
import hiIN from "@/locales/hi-IN.json";
import mlIN from "@/locales/ml-IN.json";

type TargetLang = "hi-IN" | "ml-IN";

interface VoiceLineEntry {
  id: string;
  chapter: string;
  character: string;
  speaker: string;
  enText: string;
  enUrl: string;
  pace: number;
  pitch: number;
  loudness: number;
}

const CHARACTER_SPEAKERS: Record<string, string> = {
  You: "dev_en_conversational",
  Ethan: "dev_en_conversational",
  "104.3 FM": "varun_en_suspense",
  Woman: "ishita_en_stories",
  Toymaker: "shubh_en_narration_gentle",
  Bellkeeper: "rustom_en_suspense",
  "Man in Red": "sarang_en_narration",
  Clockmaker: "shubh_en_narration",
  Daughter: "neha_en_latenight",
};

const CACHE_PATH = path.join(process.cwd(), "scripts", "multilingual-voice-cache.json");

const DICTIONARIES: Record<TargetLang, Record<string, string>> = {
  "hi-IN": hiIN as Record<string, string>,
  "ml-IN": mlIN as Record<string, string>,
};

function localizedRelPath(enUrl: string, lang: TargetLang): string {
  // Normalize legacy chapter-02/03 & first-whisper paths into public/audio/dialogue/<lang>/...
  if (enUrl === "/audio/first-whisper.wav") {
    return `public/audio/dialogue/${lang}/chapter-01/first-whisper.wav`;
  }
  if (enUrl.startsWith("/audio/dialogue/en-IN/")) {
    return `public${enUrl.replace("/audio/dialogue/en-IN/", `/audio/dialogue/${lang}/`)}`;
  }
  if (enUrl.startsWith("/audio/dialogue/")) {
    return `public${enUrl.replace("/audio/dialogue/", `/audio/dialogue/${lang}/`)}`;
  }
  return `public/audio/dialogue/${lang}/${path.basename(enUrl)}`;
}

function collectAllLines(): VoiceLineEntry[] {
  const lines: VoiceLineEntry[] = [];
  const push = (
    id: string,
    chapter: string,
    character: string,
    enText: string,
    enUrl: string,
    pace = 0.95,
  ) => {
    lines.push({
      id,
      chapter,
      character,
      speaker: CHARACTER_SPEAKERS[character] ?? "dev_en_conversational",
      enText: sanitizeSpeechText(enText, { keepSupportedTags: false }),
      enUrl,
      pace,
      pitch: 0,
      loudness: 1.0,
    });
  };

  push(
    "ch1-radio",
    "chapter-01",
    "104.3 FM",
    "Welcome to Christmas Town... Don't let the bell ring thirteen times.",
    "/audio/first-whisper.wav",
    0.92,
  );

  for (const [k, v] of Object.entries(CHAPTER_TWO_DIALOGUE_SUBTITLES)) {
    push(`ch2-${k}`, "chapter-02", v.speaker, v.text, v.src, 0.96);
  }
  for (const [k, v] of Object.entries(CHAPTER_THREE_SUBTITLES)) {
    push(`ch3-${k}`, "chapter-03", v.speaker, v.text, v.src, 0.94);
  }
  push("ch4-arrival", "chapter-04", "Ethan", "The post office... this must be it.", CHAPTER_FOUR_ASSETS.dialogue.arrival, 0.95);
  push("ch4-letters", "chapter-04", "Ethan", "Why hasn't anyone collected these?", CHAPTER_FOUR_ASSETS.dialogue.letters, 0.95);
  push("ch4-clock", "chapter-04", "Ethan", "That time again...", CHAPTER_FOUR_ASSETS.dialogue.clock, 0.94);
  push("ch4-mailbox", "chapter-04", "Ethan", "How do they know my name?", CHAPTER_FOUR_ASSETS.dialogue.mailbox, 0.95);
  for (const l of CHAPTER_FOUR_LETTER_LINES) {
    push(`ch4-${l.id}`, "chapter-04", "Ethan", l.text, l.src, 0.92);
  }
  push("ch4-memory-realization", "chapter-04", "Ethan", "That was me... I've been here before.", CHAPTER_FOUR_ASSETS.dialogue.memoryRealization, 0.93);
  push("ch4-exit", "chapter-04", "Ethan", "I need to find the Bellkeeper.", CHAPTER_FOUR_ASSETS.dialogue.exit, 0.95);

  for (const [k, v] of Object.entries(CHAPTER_FIVE_DIALOGUE_TEXT)) {
    const src = CHAPTER_FIVE_ASSETS.dialogue[k as keyof typeof CHAPTER_FIVE_ASSETS.dialogue];
    push(`ch5-${k}`, "chapter-05", v.speaker, v.text, src, v.speaker === "Bellkeeper" ? 0.94 : 0.96);
  }
  for (const [k, v] of Object.entries(CHAPTER_SIX_DIALOGUE_TEXT)) {
    const src = CHAPTER_SIX_ASSETS.dialogue[k as keyof typeof CHAPTER_SIX_ASSETS.dialogue];
    push(`ch6-${k}`, "chapter-06", v.speaker, v.text, src, v.speaker === "Man in Red" ? 0.91 : 0.96);
  }
  for (const [k, v] of Object.entries(CHAPTER_SEVEN_DIALOGUE_TEXT)) {
    const src = CHAPTER_SEVEN_ASSETS.dialogue[k as keyof typeof CHAPTER_SEVEN_ASSETS.dialogue];
    push(`ch7-${k}`, "chapter-07", v.speaker, v.text, src, v.speaker === "Clockmaker" ? 0.9 : 0.95);
  }

  return lines;
}

function resolveText(enText: string, lang: TargetLang): string {
  const translated = DICTIONARIES[lang][enText] ?? enText;
  return sanitizeSpeechText(translated, { keepSupportedTags: false });
}

function hashEntry(lang: TargetLang, speaker: string, text: string, pace: number): string {
  return createHash("sha256")
    .update(`${DEFAULT_SARVAM_CONFIG.model}:${lang}:${speaker}:${pace}:${text}`)
    .digest("hex")
    .slice(0, 20);
}

function isValidWav(diskPath: string): boolean {
  if (!existsSync(diskPath)) return false;
  try {
    if (statSync(diskPath).size < 1000) return false;
    const buf = readFileSync(diskPath);
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WAVE"
    );
  } catch {
    return false;
  }
}

async function synthLine(line: VoiceLineEntry, lang: TargetLang, text: string) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      return await synthesizeSpeech(
        {
          text,
          languageCode: lang,
          speaker: line.speaker,
          pace: line.pace,
          pitch: line.pitch,
          loudness: line.loudness,
          outputAudioCodec: "wav",
          speechSampleRate: 24000,
        },
        { timeoutMs: 120_000 },
      );
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
  throw new Error("Exhausted retries");
}

function parseLangArg(): TargetLang {
  const arg = process.argv.find((a) => a.startsWith("--lang="));
  const val = arg?.split("=")[1];
  if (val === "ml-IN") return "ml-IN";
  return "hi-IN";
}

async function runEstimate(lines: VoiceLineEntry[]) {
  console.log("=== Multilingual Voice Generation Estimate ===");
  console.log(`Model: ${DEFAULT_SARVAM_CONFIG.model} · Sample Rate: 24000 Hz WAV`);
  console.log(`Total lines per language: ${lines.length}`);
  console.log("\nSpeaker assignments:");
  for (const [role, spk] of Object.entries(CHARACTER_SPEAKERS)) {
    console.log(`  ${role.padEnd(12)} -> ${spk}`);
  }
  for (const lang of ["hi-IN", "ml-IN"] as const) {
    let chars = 0;
    let existing = 0;
    for (const l of lines) {
      const text = resolveText(l.enText, lang);
      chars += text.length;
      if (isValidWav(path.join(process.cwd(), localizedRelPath(l.enUrl, lang)))) {
        existing += 1;
      }
    }
    console.log(
      `\n[${lang}] chars=${chars.toLocaleString()}, existing=${existing}/${lines.length}, remaining=${lines.length - existing}`,
    );
  }
  console.log(
    "\nNote: Exact billing depends on your Sarvam plan tier. Run voices:sample:hi / voices:sample:ml first.",
  );
}

async function runGenerate(lines: VoiceLineEntry[], lang: TargetLang, sampleOnly: boolean) {
  if (!process.env.SARVAM_API_KEY?.trim()) {
    console.error("SARVAM_API_KEY is missing.");
    process.exitCode = 1;
    return;
  }

  let cache: Record<string, { hash: string; speaker: string; requestId: string | null }> = {};
  if (existsSync(CACHE_PATH)) {
    try {
      cache = JSON.parse(await readFile(CACHE_PATH, "utf8")) as typeof cache;
    } catch {
      cache = {};
    }
  }

  const targets = sampleOnly
    ? [
        lines.find((l) => l.id === "ch2-womanGreeting"),
        lines.find((l) => l.id === "ch5-girlRecognized"),
        lines.find((l) => l.id === "ch6-welcome"),
      ].filter((x): x is VoiceLineEntry => Boolean(x))
    : lines;

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const line of targets) {
    const text = resolveText(line.enText, lang);
    const outRel = localizedRelPath(line.enUrl, lang);
    const outPath = path.join(process.cwd(), outRel);
    const cacheId = `${lang}:${line.id}`;
    const h = hashEntry(lang, line.speaker, text, line.pace);

    if (cache[cacheId]?.hash === h && isValidWav(outPath)) {
      skipped += 1;
      continue;
    }

    try {
      await mkdir(path.dirname(outPath), { recursive: true });
      const res = await synthLine(line, lang, text);
      const buf = Buffer.from(res.audioBase64, "base64");
      if (buf.subarray(0, 4).toString("ascii") !== "RIFF") {
        throw new Error("Invalid WAV header");
      }
      await writeFile(outPath, buf);
      cache[cacheId] = { hash: h, speaker: line.speaker, requestId: res.requestId };
      generated += 1;
      console.log(
        `[${lang}] ${line.id} (${line.speaker}) -> ${outRel} (${buf.length}B, req=${res.requestId})`,
      );
      await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
      await new Promise((r) => setTimeout(r, 250));
    } catch (err) {
      failed += 1;
      console.error(
        `[FAIL ${lang}] ${line.id}: ${err instanceof Error ? err.message : "unknown"}`,
      );
    }
  }

  console.log(
    `\nDone (${sampleOnly ? "sample" : "generate"} ${lang}): generated=${generated}, skipped=${skipped}, failed=${failed}`,
  );
}

function runVerify(lines: VoiceLineEntry[]) {
  console.log("=== Multilingual Voice Verification Report ===");
  for (const lang of ["en-IN", "hi-IN", "ml-IN"] as const) {
    let valid = 0;
    const missing: string[] = [];
    for (const l of lines) {
      const diskPath =
        lang === "en-IN"
          ? path.join(process.cwd(), "public", l.enUrl.replace(/^\/+/, ""))
          : path.join(process.cwd(), localizedRelPath(l.enUrl, lang));
      if (isValidWav(diskPath)) valid += 1;
      else missing.push(`${l.id} (${path.relative(process.cwd(), diskPath)})`);
    }
    const pct = ((valid / lines.length) * 100).toFixed(1);
    console.log(`[${lang}] ${valid}/${lines.length} valid (${pct}%), missing=${missing.length}`);
    if (missing.length > 0 && missing.length <= 10) {
      console.log("  Missing:", missing);
    } else if (missing.length > 10) {
      console.log("  Sample missing:", missing.slice(0, 5), `... (+${missing.length - 5} more)`);
    }
  }
}

async function main() {
  const mode = process.argv[2] ?? "estimate";
  const lines = collectAllLines();
  if (mode === "estimate") await runEstimate(lines);
  else if (mode === "sample") await runGenerate(lines, parseLangArg(), true);
  else if (mode === "generate") await runGenerate(lines, parseLangArg(), false);
  else if (mode === "verify") runVerify(lines);
  else {
    console.error(`Unknown mode: ${mode}`);
    process.exitCode = 1;
  }
}

void main();
