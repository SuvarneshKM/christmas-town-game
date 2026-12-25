import { describe, expect, it } from "bun:test";
import {
  ATMOSPHERE_AUDIO_PROFILES,
  clampVolume,
  computeEffectiveGain,
  DEFAULT_MIXER_VOLUMES,
  estimateReadingDurationMs,
} from "./config";

describe("Audio direction config & mixer math", () => {
  it("clamps invalid and out-of-range volume levels safely", () => {
    expect(clampVolume(-0.4)).toBe(0);
    expect(clampVolume(1.7)).toBe(1);
    expect(clampVolume(Number.NaN)).toBe(0);
    expect(clampVolume(0.42)).toBe(0.42);
  });

  it("computes independent effective gains with master, ducking, and mute", () => {
    expect(computeEffectiveGain(DEFAULT_MIXER_VOLUMES, "dialogue", true)).toBe(0);
    expect(
      computeEffectiveGain(
        { ...DEFAULT_MIXER_VOLUMES, master: 0.8, dialogue: 0.5 },
        "dialogue",
        false,
        0.5,
      ),
    ).toBeCloseTo(0.2, 5);
  });

  it("defines distinct layered ambience profiles for all four atmospheres", () => {
    expect(ATMOSPHERE_AUDIO_PROFILES.radio_cabin.static).toBeGreaterThan(
      ATMOSPHERE_AUDIO_PROFILES.foggy_gate.static,
    );
    expect(ATMOSPHERE_AUDIO_PROFILES.belfry_shadow.drone).toBeGreaterThan(
      ATMOSPHERE_AUDIO_PROFILES.foggy_gate.drone,
    );
    expect(ATMOSPHERE_AUDIO_PROFILES.frozen_square.bellIntervalMs).not.toBeNull();
    expect(ATMOSPHERE_AUDIO_PROFILES.belfry_shadow.bellIntervalMs).not.toBeNull();
  });

  it("estimates readable subtitle pacing within sensible bounds", () => {
    expect(estimateReadingDurationMs("Run.")).toBeGreaterThanOrEqual(2400);
    expect(
      estimateReadingDurationMs("word ".repeat(40)),
    ).toBeLessThanOrEqual(7200);
  });
});
