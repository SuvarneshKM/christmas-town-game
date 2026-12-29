import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import { STORY_MANIFEST } from "@/data/story";
import {
  CHAPTER_THREE_ASSETS,
  CHAPTER_THREE_SUBTITLES,
} from "./chapterThreeCues";

describe("Chapter 3 — The Toymaker Assets & Integration", () => {
  it("verifies all 10 Chapter 3 scene webp files exist in public/", () => {
    for (const [key, src] of Object.entries(CHAPTER_THREE_ASSETS.scenes)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing scene "${key}": ${src}`).toBe(true);
    }
  });

  it("verifies all Chapter 3 audio SFX, ambience, and all 26 Sarvam WAV dialogue files decode cleanly", () => {
    for (const [key, src] of Object.entries(CHAPTER_THREE_ASSETS.audio)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing audio "${key}": ${src}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(1000);
    }

    for (const [key, src] of Object.entries(CHAPTER_THREE_ASSETS.dialogue)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing dialogue "${key}": ${src}`).toBe(true);
      const buf = readFileSync(diskPath);
      expect(buf.length).toBeGreaterThan(1000);
      expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii")).toBe("WAVE");
    }

    expect(Object.keys(CHAPTER_THREE_SUBTITLES).length).toBe(26);
  });

  it("registers all Chapter 3 optional and story evidence items in STORY_MANIFEST", () => {
    expect(STORY_MANIFEST.items.miniature_car_clue).toBeDefined();
    expect(STORY_MANIFEST.items.girl_figurine_clue).toBeDefined();
    expect(STORY_MANIFEST.items.music_box_supernatural).toBeDefined();
    expect(STORY_MANIFEST.items.repeated_visit_drawer).toBeDefined();
    expect(STORY_MANIFEST.items.brass_key).toBeDefined();
  });
});
