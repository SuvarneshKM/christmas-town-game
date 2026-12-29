import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { CHAPTERS } from "@/data/chaptersConfig";
import { STORY_MANIFEST } from "@/data/story";
import { CHAPTER_TWO_DIALOGUE_SUBTITLES } from "@/lib/audio/chapterTwoCues";
import { CHAPTER_THREE_SUBTITLES } from "@/lib/audio/chapterThreeCues";
import { CHAPTER_FOUR_LETTER_LINES } from "@/lib/audio/chapterFourCues";
import { CHAPTER_FIVE_DIALOGUE_TEXT } from "@/lib/audio/chapterFiveCues";
import { CHAPTER_SIX_DIALOGUE_TEXT } from "@/lib/audio/chapterSixCues";
import { CHAPTER_SEVEN_DIALOGUE_TEXT } from "@/lib/audio/chapterSevenCues";
import { formatSubtitleText } from "@/lib/sarvam/sanitizeSpeech";

const MODEL = "sarvam-translate:v1";
const ENDPOINT = "https://api.sarvam.ai/translate";
const LOCALES_DIR = path.join(process.cwd(), "src", "locales");
const CACHE_PATH = path.join(process.cwd(), "scripts", "translation-cache.json");

type TargetLocale = "hi-IN" | "ml-IN";
type CacheMap = Record<string, string>;

const UI_STRINGS: string[] = [
  // Main Menu & Landing
  "CHRISTMAS TOWN",
  "THE THIRTEENTH BELL",
  "Some Christmas nights never end.",
  "New Game",
  "Continue",
  "Quick Demo",
  "Settings",
  "Credits",
  "Language",
  "Spoken dialogue audio remains in English.",
  "Master Volume",
  "Dialogue Volume",
  "Sound Effects",
  "Background Ambience",
  "Subtitles",
  "Reduced Motion",
  "Fullscreen",
  "Enter Fullscreen",
  "Exit Fullscreen",
  "On",
  "Off",
  "Close",
  "Cancel",
  "Start New Game",
  "Overwrite saved game?",
  "Starting a new game will replace your current progress.",
  "Behind the Voices",
  "Created by Not Insect",
  "Voice technology powered by Sarvam AI",
  "Seven chapters",
  "131 voiced dialogue lines",

  // Header & Drawers
  "Title",
  "Dread",
  "Inventory",
  "Evidence",
  "Trust",
  "Log",
  "Audio",
  "Saved",
  "Headphones recommended",
  "Begin Experience",
  "Skip",
  "Replay",
  "Back",
  "Interior",
  "Return to church",
  "Back to nave",

  // Objectives & Hints
  "Enter Christmas Town",
  "Find someone who can help repair your car.",
  "Find the Toymaker.",
  "Speak to the Toymaker",
  "Search the Post Office for your letter",
  "Enter the Post Office",
  "Unlock your private mailbox",
  "Take the envelope",
  "Read the forgotten letter",
  "Find the Bellkeeper.",
  "Enter the church",
  "Open the church door",
  "Explore the church",
  "Inspect the bell rope",
  "Speak with the Bellkeeper",
  "Inspect the church altar",
  "Examine the altar",
  "Examine the photograph",
  "Climb the bell tower.",
  "Inspect the bell mechanism",
  "Align the three gears",
  "Leave the church",
  "Find the man in red",
  "Find the Clockmaker",
  "Approach the Christmas tree",
  "Approach the toy shop",
  "Investigate the clock tower",

  // Interaction Buttons (Ch 1-7)
  "Try Ignition",
  "Exit Car",
  "Approach Post Office",
  "Try Door",
  "Use Brass Key",
  "Discover Mailbox",
  "Private Mailbox",
  "Inspect Nameplate",
  "Open Envelope",
  "Wall Clock",
  "Mail Shelf",
  "Approach church door",
  "Inspect the rope",
  "Inspect altar",
  "Examine photograph",
  "View photograph",
  "Climb bell tower stairs",
  "Climb bell tower",
  "Inspect bell mechanism",
  "Flee the church",
  "Approach the market",
  "Approach the stranger",
  "Accept the gift",
  "Refuse the gift",
  "Follow the footprints",
  "Follow the light",
  "Speak to him",
  "Your letter is where time stopped.",
  "Dear Ethan,",
  "To Ethan",
  "11:47 PM · STOPPED",

  // Puzzles & Endings
  "Check the Clock",
  "Unlock",
  "Incorrect combination",
  "Hint: Check the stopped clock in the post office.",
  "Memories Restored",
  "Tell him the truth",
  "Accept the offer",
  "Ending Discovered",
  "Play Again",
  "Return to Menu",
  "Download Card",
  "Share on X",
  "Chapter Complete",
  "End of Chapter",

  // Quick Demo
  "60–90 Second Preview",
  "Exit Demo",
  "Approach the Man in Red",
  "Open the Gift",
  "Play Full Game",

  // Key standalone captions (Ch 1 & Ch 4)
  "Welcome to Christmas Town... Don't let the bell ring thirteen times.",
  "The post office... this must be it.",
  "Why hasn't anyone collected these?",
  "That time again...",
  "How do they know my name?",
  "That was me... I've been here before.",
  "I need to find the Bellkeeper.",
  "Something in this workshop feels familiar. I should look around first.",

  // Speakers
  "Ethan",
  "You",
  "Woman",
  "Toymaker",
  "Bellkeeper",
  "Man in Red",
  "Clockmaker",
  "Daughter",
  "104.3 FM",
];

function collectEnglishStrings(): Record<string, string> {
  const dict: Record<string, string> = {};
  const add = (raw?: string) => {
    if (!raw) return;
    const clean = formatSubtitleText(raw);
    if (!clean || clean.length < 2) return;
    // Skip purely numeric/code tokens
    if (/^[\d\s:/·.\-]+$/.test(clean)) return;
    dict[clean] = clean;
  };

  for (const s of UI_STRINGS) add(s);

  // Chapters config
  for (const ch of CHAPTERS) {
    add(ch.title);
  }

  // Chapter 2–7 dialogue subtitles
  for (const l of Object.values(CHAPTER_TWO_DIALOGUE_SUBTITLES)) add(l.text);
  for (const l of Object.values(CHAPTER_THREE_SUBTITLES)) add(l.text);
  for (const l of CHAPTER_FOUR_LETTER_LINES) add(l.text);
  for (const l of Object.values(CHAPTER_FIVE_DIALOGUE_TEXT)) add(l.text);
  for (const l of Object.values(CHAPTER_SIX_DIALOGUE_TEXT)) add(l.text);
  for (const l of Object.values(CHAPTER_SEVEN_DIALOGUE_TEXT)) add(l.text);

  // Inventory & Evidence descriptions from STORY_MANIFEST
  for (const item of Object.values(STORY_MANIFEST.items)) {
    add(item.name);
    add(item.description);
  }

  // Ending titles & taglines from STORY_MANIFEST
  for (const node of Object.values(STORY_MANIFEST.nodes)) {
    if (node.endingTitle) add(node.endingTitle);
    if (node.endingTagline) add(node.endingTagline);
  }

  return dict;
}

function protectTokens(input: string): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  const mask = (m: string) => {
    const id = `__TOK_${tokens.length}__`;
    tokens.push(m);
    return id;
  };
  const masked = input
    .replace(/\{\{?[a-zA-Z0-9_]+\}?\}/g, mask)
    .replace(/\bEthan\b/g, mask)
    .replace(/\b11:47\b/g, mask)
    .replace(/\b11:59\b/g, mask)
    .replace(/\b1147\b/g, mask)
    .replace(/\b104\.3\b/g, mask);
  return { masked, tokens };
}

function restoreTokens(output: string, tokens: string[]): string {
  let result = output;
  for (let i = 0; i < tokens.length; i += 1) {
    result = result.replaceAll(`__TOK_${i}__`, tokens[i]);
    // Handle Sarvam occasionally inserting spaces inside placeholder
    result = result.replace(new RegExp(`__\\s*TOK\\s*_\\s*${i}\\s*__`, "gi"), tokens[i]);
  }
  return result.trim();
}

function cacheKey(target: TargetLocale, text: string): string {
  return createHash("sha256").update(`${MODEL}:${target}:${text}`).digest("hex").slice(0, 20);
}

async function translateOne(
  apiKey: string,
  target: TargetLocale,
  text: string,
): Promise<string> {
  const { masked, tokens } = protectTokens(text);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": apiKey,
        },
        body: JSON.stringify({
          input: masked,
          source_language_code: "en-IN",
          target_language_code: target,
          model: MODEL,
          mode: "formal",
        }),
        signal: AbortSignal.timeout(25_000),
      });
      if (!res.ok) {
        if (attempt === 4) throw new Error(`HTTP ${res.status}`);
        const backoff = res.status === 429 ? 2200 * (attempt + 1) : 700 * (attempt + 1);
        await new Promise((r) => setTimeout(r, backoff));
        continue;
      }
      const data = (await res.json()) as { translated_text?: string };
      if (!data.translated_text) throw new Error("Empty translated_text");
      return restoreTokens(data.translated_text, tokens);
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
    }
  }
  throw new Error("Exhausted retries");
}

async function main() {
  const en = collectEnglishStrings();
  const keys = Object.keys(en);
  await mkdir(LOCALES_DIR, { recursive: true });
  await writeFile(path.join(LOCALES_DIR, "en-IN.json"), JSON.stringify(en, null, 2) + "\n", "utf8");

  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    console.error("SARVAM_API_KEY is missing. Wrote en-IN.json only.");
    process.exitCode = 1;
    return;
  }

  let cache: CacheMap = {};
  if (existsSync(CACHE_PATH)) {
    try {
      cache = JSON.parse(await readFile(CACHE_PATH, "utf8")) as CacheMap;
    } catch {
      cache = {};
    }
  }

  const report: Record<TargetLocale, { translated: number; cached: number; failed: string[] }> = {
    "hi-IN": { translated: 0, cached: 0, failed: [] },
    "ml-IN": { translated: 0, cached: 0, failed: [] },
  };

  for (const target of ["hi-IN", "ml-IN"] as const) {
    const outPath = path.join(LOCALES_DIR, `${target}.json`);
    const out: Record<string, string> = {};
    // Pre-seed cache from any previously saved locale file
    if (existsSync(outPath)) {
      try {
        const existing = JSON.parse(await readFile(outPath, "utf8")) as Record<string, string>;
        for (const [k, v] of Object.entries(existing)) {
          if (v && typeof v === "string") {
            const ck = cacheKey(target, k);
            if (!cache[ck]) cache[ck] = v;
          }
        }
      } catch {
        // Ignore
      }
    }
    const concurrency = 3;
    for (let i = 0; i < keys.length; i += concurrency) {
      const batch = keys.slice(i, i + concurrency);
      let didFetch = false;
      await Promise.all(
        batch.map(async (k) => {
          const ck = cacheKey(target, k);
          if (cache[ck]) {
            out[k] = cache[ck];
            report[target].cached += 1;
            return;
          }
          didFetch = true;
          try {
            const tr = await translateOne(apiKey, target, k);
            out[k] = tr;
            cache[ck] = tr;
            report[target].translated += 1;
          } catch (err) {
            report[target].failed.push(`${k} (${err instanceof Error ? err.message : "error"})`);
          }
        }),
      );
      if (didFetch) {
        console.log(`[${target}] ${Math.min(i + concurrency, keys.length)}/${keys.length} processed (ok=${report[target].translated + report[target].cached}, fail=${report[target].failed.length})`);
        await writeFile(outPath, JSON.stringify(out, null, 2) + "\n", "utf8");
        await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
        await new Promise((r) => setTimeout(r, 350));
      }
    }
    await writeFile(outPath, JSON.stringify(out, null, 2) + "\n", "utf8");
  }

  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");

  console.log("=== Sarvam Translation Coverage Report ===");
  console.log(`Model: ${MODEL}`);
  console.log(`Total English strings: ${keys.length}`);
  for (const target of ["hi-IN", "ml-IN"] as const) {
    const r = report[target];
    const done = r.translated + r.cached;
    const pct = ((done / keys.length) * 100).toFixed(1);
    console.log(
      `${target}: ${done}/${keys.length} (${pct}%) — generated=${r.translated}, cached=${r.cached}, failed=${r.failed.length}`,
    );
    if (r.failed.length > 0) {
      console.log(`  Failures:`, r.failed.slice(0, 10));
    }
  }
}

void main();
