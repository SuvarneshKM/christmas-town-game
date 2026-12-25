import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import { OPENING_ASSETS, OPENING_AUDIO_LIST } from "./openingCues";

describe("Chapter 01 Opening Assets", () => {
  it("verifies every opening scene webp exists in public/", () => {
    for (const [key, src] of Object.entries(OPENING_ASSETS.scenes)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing scene asset "${key}": ${src}`).toBe(true);
    }
  });

  it("verifies all 14 processed opening audio recordings exist in public/", () => {
    expect(OPENING_AUDIO_LIST.length).toBe(14);
    for (const [key, src] of Object.entries(OPENING_ASSETS.audio)) {
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      expect(existsSync(diskPath), `Missing audio asset "${key}": ${src}`).toBe(true);
    }
  });
});
