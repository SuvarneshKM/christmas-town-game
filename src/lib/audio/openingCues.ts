"use client";

import { Howl } from "howler";
import { computeEffectiveGain, type AudioChannel, type MixerVolumes } from "./config";

export interface OpeningTrackOptions {
  loop?: boolean;
  volume?: number;
  channel?: Exclude<AudioChannel, "master">;
  fadeInMs?: number;
  onEnd?: () => void;
}

/**
 * Sequential Howler.js cue controller for the Chapter 01 opening sequence.
 * - Prevents duplicate playback of the same cue.
 * - Supports promise-based sequential playback (`playAndWait`) so audio
 *   events never stack or fire all at once.
 * - Supports smooth crossfading (`crossfade`) between ambience layers.
 */
export class OpeningAudioController {
  private tracks = new Map<
    string,
    { howl: Howl; channel: Exclude<AudioChannel, "master">; baseVol: number; loop: boolean }
  >();
  private muted = false;
  private volumes: MixerVolumes | null = null;
  private disposed = false;
  private duckFactor = 1;
  private errors: string[] = [];
  private listeners = new Set<(snap: { tracks: { src: string; channel: string; volume: number; loop: boolean }[]; errors: string[]; duckFactor: number }) => void>();
  private pausedByVisibility = new Set<Howl>();
  private visibilityListener: (() => void) | null = null;

  constructor() {
    if (typeof document !== "undefined") {
      this.visibilityListener = () => {
        if (this.disposed) return;
        if (document.hidden) {
          this.pausedByVisibility.clear();
          for (const entry of this.tracks.values()) {
            try {
              if (entry.howl.playing()) {
                entry.howl.pause();
                this.pausedByVisibility.add(entry.howl);
              }
            } catch {
              // Ignore unloaded track
            }
          }
        } else {
          for (const howl of this.pausedByVisibility) {
            try {
              howl.play();
            } catch {
              // Ignore resume failure
            }
          }
          this.pausedByVisibility.clear();
        }
      };
      document.addEventListener("visibilitychange", this.visibilityListener);
    }
  }

  public subscribeTelemetry(
    listener: (snap: { tracks: { src: string; channel: string; volume: number; loop: boolean }[]; errors: string[]; duckFactor: number }) => void,
  ): () => void {
    this.listeners.add(listener);
    listener(this.getTelemetry());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getTelemetry() {
    const list: { src: string; channel: string; volume: number; loop: boolean }[] = [];
    for (const [src, entry] of this.tracks.entries()) {
      list.push({
        src,
        channel: entry.channel,
        volume: Number(this.getTargetVolume(entry.channel, entry.baseVol).toFixed(2)),
        loop: entry.loop,
      });
    }
    return {
      tracks: list,
      errors: [...this.errors],
      duckFactor: this.duckFactor,
    };
  }

  private emitTelemetry(): void {
    const snap = this.getTelemetry();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  public setSettings(volumes: MixerVolumes, muted: boolean): void {
    this.volumes = volumes;
    this.muted = muted;
    this.applyVolumes(120);
    this.emitTelemetry();
  }

  public setDucking(factor: number, fadeMs = 300): void {
    this.duckFactor = Math.max(0.05, Math.min(1, factor));
    this.applyVolumes(fadeMs);
    this.emitTelemetry();
  }

  public setTrackVolume(src: string, nextBaseVol: number, fadeMs = 700): void {
    const entry = this.tracks.get(src);
    if (!entry) return;
    entry.baseVol = Math.max(0, Math.min(1, nextBaseVol));
    const target = this.getTargetVolume(entry.channel, entry.baseVol);
    try {
      if (entry.howl.playing() && fadeMs > 0) {
        entry.howl.fade(entry.howl.volume(), target, fadeMs);
      } else {
        entry.howl.volume(target);
      }
    } catch {
      // Ignore unloaded track
    }
    this.emitTelemetry();
  }

  private applyVolumes(fadeMs = 150): void {
    for (const entry of this.tracks.values()) {
      const target = this.getTargetVolume(entry.channel, entry.baseVol);
      try {
        if (entry.howl.playing() && fadeMs > 0) {
          entry.howl.fade(entry.howl.volume(), target, fadeMs);
        } else {
          entry.howl.volume(target);
        }
      } catch {
        // Ignore unloaded track
      }
    }
  }

  private getTargetVolume(
    channel: Exclude<AudioChannel, "master">,
    baseVol: number,
  ): number {
    if (this.muted) return 0;
    const duck = channel === "dialogue" ? 1 : this.duckFactor;
    if (!this.volumes) return Math.max(0, Math.min(1, baseVol * duck));
    return computeEffectiveGain(this.volumes, channel, this.muted, duck) * baseVol;
  }

  public isPlaying(src: string): boolean {
    const entry = this.tracks.get(src);
    if (!entry) return false;
    try {
      return entry.howl.playing();
    } catch {
      return false;
    }
  }

  public play(src: string, options: OpeningTrackOptions = {}): Howl | null {
    if (typeof window === "undefined" || this.disposed) return null;

    const channel = options.channel ?? "sfx";
    const baseVol = options.volume ?? 0.9;
    const targetVol = this.getTargetVolume(channel, baseVol);

    // Prevent overlapping duplicate instances of the same cue
    this.stop(src, 0);

    let finished = false;
    const finishOnce = (errMsg?: string) => {
      if (finished) return;
      finished = true;
      if (errMsg) {
        this.errors = [...this.errors.slice(-7), `${src}: ${errMsg}`];
      }
      if (!options.loop) {
        this.tracks.delete(src);
        options.onEnd?.();
      }
      this.emitTelemetry();
    };

    const howl = new Howl({
      src: [src],
      html5: true,
      loop: Boolean(options.loop),
      volume: options.fadeInMs ? 0 : targetVol,
      onend: () => finishOnce(),
      onloaderror: () => finishOnce("load error"),
      onplayerror: () => finishOnce("play blocked/error"),
    });

    this.tracks.set(src, { howl, channel, baseVol, loop: Boolean(options.loop) });
    this.emitTelemetry();

    try {
      howl.play();
      if (options.fadeInMs && options.fadeInMs > 0) {
        howl.fade(0, targetVol, options.fadeInMs);
      }
    } catch {
      finishOnce("play exception");
      return null;
    }

    return howl;
  }

  /**
   * Plays a one-shot cue and resolves only when playback finishes
   * (or fails/times out safely), preventing overlapping SFX.
   */
  public playAndWait(
    src: string,
    options: Omit<OpeningTrackOptions, "loop" | "onEnd"> & {
      fallbackTimeoutMs?: number;
    } = {},
  ): Promise<void> {
    if (typeof window === "undefined" || this.disposed) {
      return Promise.resolve();
    }

    const fallbackMs = options.fallbackTimeoutMs ?? 12_000;

    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve();
      };

      const timer = window.setTimeout(done, fallbackMs);

      this.play(src, {
        ...options,
        loop: false,
        onEnd: done,
      });
    });
  }

  public crossfade(
    fromSrc: string,
    toSrc: string,
    toOptions: OpeningTrackOptions,
    durationMs = 1200,
  ): void {
    this.stop(fromSrc, durationMs);
    this.play(toSrc, {
      ...toOptions,
      fadeInMs: toOptions.fadeInMs ?? durationMs,
    });
  }

  public stop(src: string, fadeOutMs = 450): void {
    const entry = this.tracks.get(src);
    if (!entry) return;
    this.tracks.delete(src);
    this.emitTelemetry();

    try {
      if (fadeOutMs > 0 && entry.howl.playing()) {
        const currentVol = entry.howl.volume();
        entry.howl.fade(currentVol, 0, fadeOutMs);
        window.setTimeout(() => {
          try {
            entry.howl.stop();
            entry.howl.unload();
          } catch {
            // Ignore teardown failure
          }
        }, fadeOutMs + 40);
      } else {
        entry.howl.stop();
        entry.howl.unload();
      }
    } catch {
      // Ignore teardown failure
    }
  }

  public stopAll(fadeOutMs = 250): void {
    this.disposed = true;
    this.pausedByVisibility.clear();
    if (this.visibilityListener && typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.visibilityListener);
      this.visibilityListener = null;
    }
    const keys = [...this.tracks.keys()];
    for (const src of keys) {
      this.stop(src, fadeOutMs);
    }
  }
}

export const OPENING_ASSETS = {
  scenes: {
    driving: "/scenes/chapter-01/car-driving.webp",
    broken: "/scenes/chapter-01/car-broken.webp",
    radioActive: "/scenes/chapter-01/radio-active.webp",
    figureAppears: "/scenes/chapter-01/figure-appears.webp",
    figureDisappears: "/scenes/chapter-01/figure-disappears.webp",
    townEntrance: "/scenes/chapter-01/town-entrance.webp",
  },
  audio: {
    carDriving: "/audio/ambience/car-driving.mp3",
    cabinWind: "/audio/ambience/cabin-wind.mp3",
    outsideWind: "/audio/ambience/outside-wind.mp3",
    radioStatic: "/audio/ambience/radio-static.mp3",
    engineFailure: "/audio/sfx/engine-failure.mp3",
    ignitionFailed: "/audio/sfx/ignition-failed.mp3",
    radioPowerOn: "/audio/sfx/radio-power-on.mp3",
    radioTuning: "/audio/sfx/radio-tuning.mp3",
    radioStaticRise: "/audio/sfx/radio-static-rise.mp3",
    radioCutoff: "/audio/sfx/radio-cutoff.mp3",
    firstWhisper: "/audio/first-whisper.wav",
    carDoorOpen: "/audio/sfx/car-door-open.mp3",
    snowFootsteps: "/audio/sfx/snow-footsteps.mp3",
    churchBell: "/audio/sfx/church-bell.mp3",
  },
} as const;

export const OPENING_AUDIO_LIST: {
  id: string;
  label: string;
  category: "Ambience" | "SFX" | "Dialogue";
  src: string;
}[] = [
  { id: "carDriving", label: "Car Driving", category: "Ambience", src: OPENING_ASSETS.audio.carDriving },
  { id: "cabinWind", label: "Cabin Wind", category: "Ambience", src: OPENING_ASSETS.audio.cabinWind },
  { id: "outsideWind", label: "Outside Wind", category: "Ambience", src: OPENING_ASSETS.audio.outsideWind },
  { id: "radioStatic", label: "Radio Static (Loop)", category: "Ambience", src: OPENING_ASSETS.audio.radioStatic },
  { id: "engineFailure", label: "Engine Failure", category: "SFX", src: OPENING_ASSETS.audio.engineFailure },
  { id: "ignitionFailed", label: "Ignition Failed", category: "SFX", src: OPENING_ASSETS.audio.ignitionFailed },
  { id: "radioPowerOn", label: "Radio Power On", category: "SFX", src: OPENING_ASSETS.audio.radioPowerOn },
  { id: "radioTuning", label: "Radio Tuning", category: "SFX", src: OPENING_ASSETS.audio.radioTuning },
  { id: "radioStaticRise", label: "Radio Static Rise", category: "SFX", src: OPENING_ASSETS.audio.radioStaticRise },
  { id: "firstWhisper", label: "Sarvam Radio Dialogue", category: "Dialogue", src: OPENING_ASSETS.audio.firstWhisper },
  { id: "radioCutoff", label: "Radio Cutoff", category: "SFX", src: OPENING_ASSETS.audio.radioCutoff },
  { id: "carDoorOpen", label: "Car Door Open", category: "SFX", src: OPENING_ASSETS.audio.carDoorOpen },
  { id: "snowFootsteps", label: "Snow Footsteps", category: "SFX", src: OPENING_ASSETS.audio.snowFootsteps },
  { id: "churchBell", label: "Church Bell", category: "SFX", src: OPENING_ASSETS.audio.churchBell },
];
