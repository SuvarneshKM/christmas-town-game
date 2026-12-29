import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import {
  findUnsupportedTags,
  formatSubtitleText,
  sanitizeSpeechText,
} from "./sanitizeSpeech";

describe("sanitizeSpeechText", () => {
  it("replaces unsupported <pause> with natural punctuation and never leaves angle brackets", () => {
    const out = sanitizeSpeechText("<fear>No, no... <pause> it's moving again!");
    expect(out).toBe("<fear>No, no... ... it's moving again!");
    expect(out.includes("<pause>")).toBe(false);
    expect(findUnsupportedTags("<fear>Hello <pause> <custom>")).toEqual([
      "<pause>",
      "<custom>",
    ]);
  });

  it("resolves player name placeholders to canonical Ethan", () => {
    expect(sanitizeSpeechText("You've been here before, {playerName}.")).toBe(
      "You've been here before, Ethan.",
    );
    expect(formatSubtitleText("<whisper>Hello {{playerName}}")).toBe("Hello Ethan");
  });

  it("strips unknown tags and HTML entities cleanly", () => {
    const out = sanitizeSpeechText("<unknown>Wait &lt;here&gt; please</unknown>");
    expect(out).toBe("Wait here please");
    expect(out.includes("<")).toBe(false);
    expect(out.includes(">")).toBe(false);
  });

  it("sanitizes all chapter dialogue scripts without leaving angle brackets, entities, or placeholders", () => {
    const scripts = [
      "docs/assets/chapter-04-dialogue-script.json",
      "docs/assets/chapter-05-dialogue-script.json",
      "docs/assets/chapter-06-dialogue-script.json",
      "docs/assets/chapter-07-dialogue-script.json",
    ];
    for (const rel of scripts) {
      const full = path.join(process.cwd(), rel);
      if (!existsSync(full)) continue;
      const entries = JSON.parse(readFileSync(full, "utf8")) as { id: string; text: string }[];
      for (const entry of entries) {
        const plain = sanitizeSpeechText(entry.text, { keepSupportedTags: false });
        expect(plain.includes("<"), `${rel}:${entry.id} has '<'`).toBe(false);
        expect(plain.includes(">"), `${rel}:${entry.id} has '>'`).toBe(false);
        expect(plain.includes("{"), `${rel}:${entry.id} has '{'`).toBe(false);
        expect(plain.includes("}"), `${rel}:${entry.id} has '}'`).toBe(false);
        expect(/&(?:lt|gt|amp|quot);|#39;/i.test(plain), `${rel}:${entry.id} has entity`).toBe(false);
      }
    }
  });

  it("ensures Chapters 5, 6, and 7 voice generator scripts contain no hardcoded XML tags", () => {
    for (const script of [
      "generate-chapter5-voices.ts",
      "generate-chapter6-voices.ts",
      "generate-chapter7-voices.ts",
    ]) {
      const genPath = path.join(process.cwd(), "scripts", script);
      const src = readFileSync(genPath, "utf8");
      const rawTags =
        src.match(
          /<(?:fear|whisper|sad|confused|surprised|gasp|sigh|pause|shout|angry|happy|chuckle|laughter)>/gi,
        ) ?? [];
      expect(rawTags, `${script} has hardcoded XML tags`).toEqual([]);
    }
  });
});
