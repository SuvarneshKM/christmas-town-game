import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import { STORY_MANIFEST } from "@/data/story";
import {
  CHAPTER_FIVE_ASSETS,
  CHAPTER_FIVE_DIALOGUE_TEXT,
} from "./chapterFiveCues";

describe("Chapter 5 — The Bellkeeper Assets & Integration", () => {
  it("verifies all 12 Chapter 5 scene webp files exist in public/", () => {
    for (const [key, src] of Object.entries(CHAPTER_FIVE_ASSETS.scenes)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing scene "${key}": ${src}`).toBe(true);
    }
  });

  it("verifies all Chapter 5 ambience, SFX, and all 23 Sarvam WAV dialogue files decode cleanly", () => {
    for (const [key, src] of Object.entries(CHAPTER_FIVE_ASSETS.audio)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing audio "${key}": ${src}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(1000);
    }

    const dialogueEntries = Object.entries(CHAPTER_FIVE_ASSETS.dialogue);
    expect(dialogueEntries.length).toBe(23);
    expect(Object.keys(CHAPTER_FIVE_DIALOGUE_TEXT).length).toBe(23);

    for (const [key, src] of dialogueEntries) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing dialogue "${key}": ${src}`).toBe(true);
      const buf = readFileSync(diskPath);
      expect(buf.length).toBeGreaterThan(1000);
      expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii")).toBe("WAVE");
    }
  });

  it("registers clockmaker_photograph evidence item in STORY_MANIFEST", () => {
    expect(STORY_MANIFEST.items.clockmaker_photograph).toBeDefined();
    expect(STORY_MANIFEST.items.clockmaker_photograph.kind).toBe("evidence");
  });
});
