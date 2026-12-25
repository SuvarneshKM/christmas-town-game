import type { AtmosphereId } from "@/lib/sceneforge";

export type AudioChannel =
  | "master"
  | "dialogue"
  | "ambience"
  | "radio"
  | "bells"
  | "sfx";

export interface MixerVolumes {
  master: number;
  dialogue: number;
  ambience: number;
  radio: number;
  bells: number;
  sfx: number;
}

export const DEFAULT_MIXER_VOLUMES: MixerVolumes = {
  master: 0.9,
  dialogue: 0.95,
  ambience: 0.55,
  radio: 0.45,
  bells: 0.6,
  sfx: 0.65,
};

export interface AmbienceBedProfile {
  wind: number;
  static: number;
  drone: number;
  bellIntervalMs: number | null;
}

export const ATMOSPHERE_AUDIO_PROFILES: Record<AtmosphereId, AmbienceBedProfile> = {
  foggy_gate: {
    wind: 0.72,
    static: 0.08,
    drone: 0.16,
    bellIntervalMs: null,
  },
  radio_cabin: {
    wind: 0.28,
    static: 0.68,
    drone: 0.24,
    bellIntervalMs: null,
  },
  frozen_square: {
    wind: 0.52,
    static: 0.05,
    drone: 0.52,
    bellIntervalMs: 14_000,
  },
  belfry_shadow: {
    wind: 0.3,
    static: 0.12,
    drone: 0.82,
    bellIntervalMs: 9_500,
  },
  toy_shop: {
    wind: 0.18,
    static: 0.08,
    drone: 0.34,
    bellIntervalMs: 18_000,
  },
  church_nave: {
    wind: 0.22,
    static: 0.04,
    drone: 0.62,
    bellIntervalMs: 16_000,
  },
  post_office: {
    wind: 0.34,
    static: 0.28,
    drone: 0.28,
    bellIntervalMs: null,
  },
  santas_parlor: {
    wind: 0.14,
    static: 0.2,
    drone: 0.46,
    bellIntervalMs: 15_000,
  },
};

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeEffectiveGain(
  volumes: MixerVolumes,
  channel: Exclude<AudioChannel, "master">,
  muted: boolean,
  duckFactor = 1,
): number {
  if (muted) return 0;
  const master = clampVolume(volumes.master);
  const chan = clampVolume(volumes[channel]);
  const duck = clampVolume(duckFactor);
  return clampVolume(master * chan * duck);
}

export function estimateReadingDurationMs(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  // Comfortable horror reading cadence: ~145 wpm + breathing room
  const raw = 1900 + words * 330;
  return Math.max(2400, Math.min(7200, raw));
}
