/**
 * Reusable Sarvam Bulbul v4 Pro dialogue voice-generation script.
 *
 * Features:
 * - Builds a dialogue manifest directly from STORY_MANIFEST.
 * - Preserves existing reference audio (`public/audio/first-whisper.wav`).
 * - Caches content hashes in `scripts/voice-cache.json` to avoid regenerating unchanged lines.
 * - Validates character limits (<= 1200 chars) before issuing requests.
 * - Retries transient failures with exponential backoff.
 * - Logs request IDs & status safely (never prints API keys).
 *
 * Usage:
 *   bun run scripts/generate-voices.ts --dry-run
 *   SARVAM_API_KEY=... bun run scripts/generate-voices.ts
 *   SARVAM_API_KEY=... bun run scripts/generate-voices.ts --only=clara
 *   SARVAM_API_KEY=... bun run scripts/generate-voices.ts --force
 */

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { STORY_MANIFEST } from "@/data/story";
import {
  DEFAULT_SARVAM_CONFIG,
  synthesizeSpeech,
} from "@/lib/sarvam/client";

const MAX_CHAR_LIMIT = 1200;
const MAX_RETRIES = 2;
const OUTPUT_DIR = path.join(process.cwd(), "public", "audio", "generated");
const CACHE_PATH = path.join(process.cwd(), "scripts", "voice-cache.json");
const PROTECTED_FILES = new Set(["/audio/first-whisper.wav"]);

interface ManifestEntry {
  nodeId: string;
  sceneId: string;
  lineId: string;
  speaker: string;
  sarvamSpeaker: string;
  text: string;
  outputPath: string;
  hash: string;
}

interface CacheFile {
  model: string;
  entries: Record<
    string,
    {
      hash: string;
      speaker: string;
      outputPath: string;
      requestId: string | null;
      generatedAt: string;
    }
  >;
}

function buildHash(text: string, speaker: string): string {
  return createHash("sha256")
    .update(`${DEFAULT_SARVAM_CONFIG.model}:${speaker}:${text}`)
    .digest("hex")
    .slice(0, 16);
}

function extractDialogueManifest(onlySpeaker?: string): ManifestEntry[] {
  const entries: ManifestEntry[] = [];

  for (const node of Object.values(STORY_MANIFEST.nodes)) {
    for (const line of node.lines) {
      const text = line.audio?.sarvamText?.trim();
      if (!text) continue;
      if (onlySpeaker && line.speaker !== onlySpeaker) continue;
      if (line.audio?.src && PROTECTED_FILES.has(line.audio.src)) {
        console.log(`[skip:protected] ${line.id} -> ${line.audio.src}`);
        continue;
      }

      const sarvamSpeaker =
        line.audio?.sarvamSpeaker ??
        STORY_MANIFEST.speakers[line.speaker].defaultVoice ??
        DEFAULT_SARVAM_CONFIG.speaker;

      entries.push({
        nodeId: node.id,
        sceneId: node.sceneId,
        lineId: line.id,
        speaker: line.speaker,
        sarvamSpeaker,
        text,
        outputPath: path.join(OUTPUT_DIR, `${line.id}.wav`),
        hash: buildHash(text, sarvamSpeaker),
      });
    }
  }

  return entries;
}

async function loadCache(): Promise<CacheFile> {
  if (!existsSync(CACHE_PATH)) {
    return { model: DEFAULT_SARVAM_CONFIG.model, entries: {} };
  }
  try {
    const raw = await readFile(CACHE_PATH, "utf8");
    return JSON.parse(raw) as CacheFile;
  } catch {
    return { model: DEFAULT_SARVAM_CONFIG.model, entries: {} };
  }
}

async function synthesizeWithRetry(entry: ManifestEntry) {
  let attempt = 0;
  while (attempt <= MAX_RETRIES) {
    try {
      return await synthesizeSpeech({
        text: entry.text,
        speaker: entry.sarvamSpeaker,
      });
    } catch (error) {
      attempt += 1;
      if (attempt > MAX_RETRIES) throw error;
      const delayMs = 800 * 2 ** (attempt - 1);
      console.warn(
        `[retry ${attempt}/${MAX_RETRIES}] ${entry.lineId} failed; waiting ${delayMs}ms`,
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw new Error(`Failed to synthesize ${entry.lineId}`);
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const force = args.has("--force");
  const onlyArg = [...args].find((arg) => arg.startsWith("--only="));
  const onlySpeaker = onlyArg?.split("=")[1]?.trim();

  const entries = extractDialogueManifest(onlySpeaker);
  const invalid = entries.filter((entry) => entry.text.length > MAX_CHAR_LIMIT);

  if (invalid.length > 0) {
    for (const entry of invalid) {
      console.error(
        `[error:limit] ${entry.lineId} exceeds ${MAX_CHAR_LIMIT} chars (${entry.text.length})`,
      );
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `Dialogue manifest: ${entries.length} synthesizable line(s) (model: ${DEFAULT_SARVAM_CONFIG.model})`,
  );

  if (dryRun) {
    for (const entry of entries) {
      console.log(
        `[dry-run] ${entry.sceneId}/${entry.lineId} (${entry.speaker} -> ${entry.sarvamSpeaker}, ${entry.text.length} chars, hash=${entry.hash})`,
      );
    }
    return;
  }

  if (!process.env.SARVAM_API_KEY?.trim()) {
    console.error("SARVAM_API_KEY is missing. Use --dry-run to preview manifest.");
    process.exitCode = 1;
    return;
  }

  await mkdir(OUTPUT_DIR, { recursive: true });
  const cache = await loadCache();
  let generated = 0;
  let skipped = 0;

  for (const entry of entries) {
    const cached = cache.entries[entry.lineId];
    if (!force && cached?.hash === entry.hash && existsSync(entry.outputPath)) {
      console.log(`[skip:cached] ${entry.lineId}`);
      skipped += 1;
      continue;
    }

    const result = await synthesizeWithRetry(entry);
    await writeFile(entry.outputPath, Buffer.from(result.audioBase64, "base64"));
    cache.entries[entry.lineId] = {
      hash: entry.hash,
      speaker: entry.sarvamSpeaker,
      outputPath: path.relative(process.cwd(), entry.outputPath),
      requestId: result.requestId,
      generatedAt: new Date().toISOString(),
    };
    generated += 1;
    console.log(
      `[generated] ${entry.lineId} request_id=${result.requestId ?? "n/a"} warnings=${result.warnings.length}`,
    );
  }

  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
  console.log(`Done. Generated: ${generated}, Skipped (cached): ${skipped}.`);
}

void main();
