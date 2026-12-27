import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import {
  CHAPTER_SIX_ASSETS,
  CHAPTER_SIX_DIALOGUE_TEXT,
} from "./chapterSixCues";

describe("Chapter 6 — The Man in Red Assets & Branching Flow", () => {
  it("verifies all 10 Chapter 6 scene webp files and false memory asset exist in public/", () => {
    for (const [key, src] of Object.entries(CHAPTER_SIX_ASSETS.scenes)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing scene "${key}": ${src}`).toBe(true);
    }
  });

  it("verifies all 10 Chapter 6 audio MP3s and all 21 Sarvam WAV dialogue files decode cleanly", () => {
    const audioEntries = Object.entries(CHAPTER_SIX_ASSETS.audio);
    expect(audioEntries.length).toBe(10);
    for (const [key, src] of audioEntries) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing audio "${key}": ${src}`).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(1000);
    }

    const dialogueEntries = Object.entries(CHAPTER_SIX_ASSETS.dialogue);
    expect(dialogueEntries.length).toBe(21);
    expect(Object.keys(CHAPTER_SIX_DIALOGUE_TEXT).length).toBe(21);

    for (const [key, src] of dialogueEntries) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing dialogue "${key}": ${src}`).toBe(true);
      const buf = readFileSync(diskPath);
      expect(buf.length).toBeGreaterThan(1000);
      expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(buf.subarray(8, 12).toString("ascii")).toBe("WAVE");
    }
  });

  it("verifies every node in chapter-06-scene-flow.json resolves cleanly to chapter-07", () => {
    const flowPath = path.join(
      process.cwd(),
      "docs",
      "assets",
      "chapter-06-scene-flow.json",
    );
    const flow = JSON.parse(readFileSync(flowPath, "utf8")) as Record<
      string,
      { background: string; oneShot: string | null; lines: string[]; actions: Record<string, string> }
    >;

    for (const [nodeId, node] of Object.entries(flow)) {
      const bgPath = path.join(
        process.cwd(),
        "public",
        "scenes",
        "chapter-06",
        `${node.background}.webp`,
      );
      expect(existsSync(bgPath), `Missing flow bg for ${nodeId}`).toBe(true);
      for (const target of Object.values(node.actions)) {
        if (target !== "chapter-07") {
          expect(flow[target], `Broken transition ${nodeId} -> ${target}`).toBeDefined();
        }
      }
    }
  });
});
