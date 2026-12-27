import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import {
  CHAPTER_SEVEN_ASSETS,
  CHAPTER_SEVEN_DIALOGUE_TEXT,
  CHAPTER_SEVEN_ENDINGS,
} from "./chapterSevenCues";

describe("Chapter 7 — The Thirteenth Bell Assets & Endings", () => {
  it("verifies all 19 Chapter 7 scene webp files exist in public/", () => {
    const entries = Object.entries(CHAPTER_SEVEN_ASSETS.scenes);
    expect(entries.length).toBe(19);
    for (const [key, src] of entries) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing scene "${key}": ${src}`).toBe(true);
    }
  });

  it("verifies all 15 Chapter 7 MP3s, 3 reused Ch 1 SFX, and all 30 Sarvam WAVs", () => {
    for (const [key, src] of Object.entries(CHAPTER_SEVEN_ASSETS.audio)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing audio "${key}": ${src}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(1000);
    }

    const dialogueEntries = Object.entries(CHAPTER_SEVEN_ASSETS.dialogue);
    expect(dialogueEntries.length).toBe(30);
    expect(Object.keys(CHAPTER_SEVEN_DIALOGUE_TEXT).length).toBe(30);

    for (const [key, src] of dialogueEntries) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing dialogue "${key}": ${src}`).toBe(true);
      const buf = readFileSync(diskPath);
      expect(buf.length).toBeGreaterThan(1000);
      expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii")).toBe("WAVE");
    }
  });

  it("verifies every transition in chapter-07-scene-flow.json and all 3 endings", () => {
    const flowPath = path.join(
      process.cwd(),
      "docs",
      "assets",
      "chapter-07-scene-flow.json",
    );
    const flow = JSON.parse(readFileSync(flowPath, "utf8")) as {
      start: string;
      placeOnce: string[];
      whenComplete: string;
      requiresGiftRefused: string;
      endings: string[];
      scenes: Record<
        string,
        { background: string; oneShot: string | null; lines: string[]; actions: Record<string, string> }
      >;
    };

    expect(flow.placeOnce).toEqual(["letter", "photo", "timepiece"]);
    expect(flow.whenComplete).toBe("restored");
    expect(flow.requiresGiftRefused).toBe("chance");
    expect(flow.endings).toEqual(["home", "loop", "secret"]);
    expect(Object.keys(CHAPTER_SEVEN_ENDINGS)).toEqual([
      "christmas-morning",
      "fourteenth-christmas",
      "one-more-chance",
    ]);

    for (const [sceneId, scene] of Object.entries(flow.scenes)) {
      const bgPath = path.join(
        process.cwd(),
        "public",
        "scenes",
        "chapter-07",
        `${scene.background}.webp`,
      );
      expect(existsSync(bgPath), `Missing bg for ${sceneId}`).toBe(true);
      for (const target of Object.values(scene.actions)) {
        expect(flow.scenes[target], `Broken transition ${sceneId} -> ${target}`).toBeDefined();
      }
    }
  });
});
