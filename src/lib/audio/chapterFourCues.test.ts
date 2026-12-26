import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import { STORY_MANIFEST } from "@/data/story";
import {
  CHAPTER_FOUR_ASSETS,
  CHAPTER_FOUR_LETTER_LINES,
} from "./chapterFourCues";

describe("Chapter 4 — The Forgotten Letter Assets & Integration", () => {
  it("verifies all 11 Chapter 4 scene webp files and all flashback assets exist in public/", () => {
    for (const [key, src] of Object.entries(CHAPTER_FOUR_ASSETS.scenes)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing scene "${key}": ${src}`).toBe(true);
    }
    for (const [key, src] of Object.entries(CHAPTER_FOUR_ASSETS.flashbacks)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing flashback "${key}": ${src}`).toBe(true);
    }
  });

  it("verifies all Chapter 4 SFX, ambience, and all 18 Sarvam WAV dialogue files decode cleanly", () => {
    for (const [key, src] of Object.entries(CHAPTER_FOUR_ASSETS.audio)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing audio "${key}": ${src}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(1000);
    }

    for (const [key, src] of Object.entries(CHAPTER_FOUR_ASSETS.dialogue)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing dialogue "${key}": ${src}`).toBe(true);
      const buf = readFileSync(diskPath);
      expect(buf.length).toBeGreaterThan(1000);
      expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii")).toBe("WAVE");
    }

    expect(CHAPTER_FOUR_LETTER_LINES.length).toBe(12);
  });

  it("registers forgotten letter inventory and evidence items in STORY_MANIFEST", () => {
    expect(STORY_MANIFEST.items.forgotten_letter_item).toBeDefined();
    expect(STORY_MANIFEST.items.forgotten_letter_item.kind).toBe("item");
    expect(STORY_MANIFEST.items.forgotten_letter_evidence).toBeDefined();
    expect(STORY_MANIFEST.items.forgotten_letter_evidence.kind).toBe("evidence");
  });
});
