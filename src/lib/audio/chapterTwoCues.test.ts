import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import { STORY_MANIFEST } from "@/data/story";
import {
  CHAPTER_TWO_ASSETS,
  CHAPTER_TWO_AUDIO_LIST,
  CHAPTER_TWO_DIALOGUE_SUBTITLES,
} from "./chapterTwoCues";

describe("Chapter 2 — The Town Square Assets & Integration", () => {
  it("verifies all 6 Chapter 2 scene webp files exist in public/", () => {
    for (const [key, src] of Object.entries(CHAPTER_TWO_ASSETS.scenes)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing scene "${key}": ${src}`).toBe(true);
    }
  });

  it("verifies all Chapter 2 ambience, SFX, and all 14 Sarvam WAV dialogue files decode cleanly", () => {
    for (const [key, src] of Object.entries(CHAPTER_TWO_ASSETS.audio)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing audio "${key}": ${src}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(1000);
    }

    for (const [key, src] of Object.entries(CHAPTER_TWO_ASSETS.dialogue)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing dialogue "${key}": ${src}`).toBe(true);
      const buf = readFileSync(diskPath);
      expect(buf.length).toBeGreaterThan(1000);
      expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii")).toBe("WAVE");
    }

    expect(CHAPTER_TWO_AUDIO_LIST.length).toBe(22);
    expect(Object.keys(CHAPTER_TWO_DIALOGUE_SUBTITLES).length).toBe(14);
  });

  it("registers optional Chapter 2 evidence items in STORY_MANIFEST", () => {
    expect(STORY_MANIFEST.items.mysterious_present_note).toBeDefined();
    expect(STORY_MANIFEST.items.frozen_clock_1147).toBeDefined();
    expect(STORY_MANIFEST.items.mysterious_present_note.kind).toBe("evidence");
    expect(STORY_MANIFEST.items.frozen_clock_1147.kind).toBe("evidence");
  });
});
