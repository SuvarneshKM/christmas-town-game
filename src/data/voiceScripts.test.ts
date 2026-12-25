import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "bun:test";
import { BULBUL_V4_PRO_ENGLISH_SPEAKERS } from "@/lib/sarvam/client";
import { ALLOWED_VOICE_TARGETS, VOICE_SCRIPTS } from "./voiceScripts";

describe("Voice Director's Lab scripts & targets", () => {
  it("uses only verified bulbul:v4-pro English speakers", () => {
    const validIds = new Set(BULBUL_V4_PRO_ENGLISH_SPEAKERS.map((s) => s.id));
    for (const line of VOICE_SCRIPTS) {
      expect(validIds.has(line.defaultSpeaker)).toBe(true);
      for (const alt of line.altSpeakers) {
        expect(validIds.has(alt)).toBe(true);
      }
    }
  });

  it("maps every script line to an existing safe public/audio/ target path", () => {
    expect(VOICE_SCRIPTS.length).toBe(15);
    expect(ALLOWED_VOICE_TARGETS.size).toBe(15);
    for (const line of VOICE_SCRIPTS) {
      expect(line.targetPath.startsWith("public/audio/")).toBe(true);
      expect(line.targetPath.includes("..")).toBe(false);
      expect(existsSync(path.join(process.cwd(), line.targetPath))).toBe(true);
    }
  });
});
