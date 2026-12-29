"use client";

import { Howl, Howler } from "howler";
import type { AtmosphereId } from "@/lib/sceneforge";
import {
  ATMOSPHERE_AUDIO_PROFILES,
  clampVolume,
  computeEffectiveGain,
  DEFAULT_MIXER_VOLUMES,
  type AudioChannel,
  type MixerVolumes,
} from "./config";

export type VoiceStatus =
  | "idle"
  | "loading"
  | "playing"
  | "ended"
  | "unavailable"
  | "muted";

export interface AudioSnapshot {
  status: VoiceStatus;
  activeSrc: string | null;
  activeLineId: string | null;
  errorMessage: string | null;
  ambienceActive: boolean;
  activeAtmosphere: AtmosphereId | null;
  radioFilterEnabled: boolean;
  inSilenceBeat: boolean;
  unlocked: boolean;
}

type AudioListener = (snapshot: AudioSnapshot) => void;

function createPinkNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.14) * 1.4));
  }
  return buffer;
}

function createRadioDistortionCurve(amount = 18): Float32Array<ArrayBuffer> {
  const samples = 256;
  const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
  const curve = new Float32Array(buffer);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i += 1) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

class GameAudioManager {
  private currentHowl: Howl | null = null;
  private activeSrc: string | null = null;
  private activeLineId: string | null = null;
  private status: VoiceStatus = "idle";
  private errorMessage: string | null = null;

  private volumes: MixerVolumes = { ...DEFAULT_MIXER_VOLUMES };
  private muted = false;
  private radioFilterEnabled = true;
  private duckFactor = 1;
  private inSilenceBeat = false;
  private unlocked = false;

  private ctx: AudioContext | null = null;
  private windGain: GainNode | null = null;
  private staticGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private activeAtmosphere: AtmosphereId | null = null;
  private ambienceActive = false;
  private bellTimer: number | null = null;
  private silenceTimer: number | null = null;
  private voiceEndCallback: (() => void) | null = null;
  private filteredVoiceSource: AudioBufferSourceNode | null = null;
  private audioBufferCache = new Map<string, AudioBuffer>();

  private failedSources = new Set<string>();
  private listeners = new Set<AudioListener>();

  private get isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): AudioSnapshot {
    return {
      status: this.status,
      activeSrc: this.activeSrc,
      activeLineId: this.activeLineId,
      errorMessage: this.errorMessage,
      ambienceActive: this.ambienceActive,
      activeAtmosphere: this.activeAtmosphere,
      radioFilterEnabled: this.radioFilterEnabled,
      inSilenceBeat: this.inSilenceBeat,
      unlocked: this.unlocked,
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private setState(partial: Partial<AudioSnapshot>): void {
    if (partial.status !== undefined) this.status = partial.status;
    if (partial.activeSrc !== undefined) this.activeSrc = partial.activeSrc;
    if (partial.activeLineId !== undefined)
      this.activeLineId = partial.activeLineId;
    if (partial.errorMessage !== undefined)
      this.errorMessage = partial.errorMessage;
    if (partial.ambienceActive !== undefined)
      this.ambienceActive = partial.ambienceActive;
    if (partial.activeAtmosphere !== undefined)
      this.activeAtmosphere = partial.activeAtmosphere;
    if (partial.radioFilterEnabled !== undefined)
      this.radioFilterEnabled = partial.radioFilterEnabled;
    if (partial.inSilenceBeat !== undefined)
      this.inSilenceBeat = partial.inSilenceBeat;
    if (partial.unlocked !== undefined) this.unlocked = partial.unlocked;
    this.emit();
  }

  private ensureAudioContext(): AudioContext | null {
    if (!this.isBrowser) return null;
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      this.ctx = new AudioCtx();
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock(): void {
    const ctx = this.ensureAudioContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    this.initAmbienceBeds();
    this.emit();
  }

  public setMixerVolumes(volumes: MixerVolumes): void {
    this.volumes = {
      master: clampVolume(volumes.master),
      dialogue: clampVolume(volumes.dialogue),
      ambience: clampVolume(volumes.ambience),
      radio: clampVolume(volumes.radio),
      bells: clampVolume(volumes.bells),
      sfx: clampVolume(volumes.sfx),
    };
    this.applyLiveGains(0.18);
  }

  public setChannelVolume(channel: AudioChannel, value: number): void {
    this.volumes = { ...this.volumes, [channel]: clampVolume(value) };
    this.applyLiveGains(0.12);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.isBrowser) return;
    Howler.mute(muted);
    this.applyLiveGains(0.25);

    if (muted) {
      this.stopFilteredVoice();
      if (this.currentHowl?.playing()) {
        this.currentHowl.stop();
        this.setState({ status: "muted" });
      } else if (this.status === "playing" || this.status === "loading") {
        this.setState({ status: "muted" });
      }
    } else if (this.status === "muted") {
      this.setState({ status: "idle" });
    }
  }

  public setRadioFilterEnabled(enabled: boolean): void {
    this.radioFilterEnabled = enabled;
    this.emit();
  }

  private initAmbienceBeds(): void {
    if (this.ambienceActive || !this.isBrowser) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    try {
      const noiseBuffer = createPinkNoiseBuffer(ctx, 4);

      // 1. Winter Wind Bed (low-passed pink noise with slow gust LFO)
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuffer;
      windSource.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "lowpass";
      windFilter.frequency.value = 340;
      windFilter.Q.value = 1.2;

      const windLfo = ctx.createOscillator();
      const windLfoGain = ctx.createGain();
      windLfo.frequency.value = 0.14;
      windLfoGain.gain.value = 140;
      windLfo.connect(windLfoGain);
      windLfoGain.connect(windFilter.frequency);

      const windGain = ctx.createGain();
      windGain.gain.value = 0;

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ctx.destination);
      windSource.start();
      windLfo.start();
      this.windGain = windGain;

      // 2. Radio Static & Valve Hum Bed
      const staticSource = ctx.createBufferSource();
      staticSource.buffer = noiseBuffer;
      staticSource.loop = true;
      const staticFilter = ctx.createBiquadFilter();
      staticFilter.type = "bandpass";
      staticFilter.frequency.value = 1550;
      staticFilter.Q.value = 1.6;

      const staticGain = ctx.createGain();
      staticGain.gain.value = 0;

      staticSource.connect(staticFilter);
      staticFilter.connect(staticGain);
      staticGain.connect(ctx.destination);
      staticSource.start();
      this.staticGain = staticGain;

      // 3. Low Belfry / Psychological Drone Bed
      const droneOsc1 = ctx.createOscillator();
      const droneOsc2 = ctx.createOscillator();
      droneOsc1.type = "sine";
      droneOsc2.type = "triangle";
      droneOsc1.frequency.value = 55;
      droneOsc2.frequency.value = 82.4;

      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = "lowpass";
      droneFilter.frequency.value = 180;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0;

      droneOsc1.connect(droneFilter);
      droneOsc2.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(ctx.destination);
      droneOsc1.start();
      droneOsc2.start();
      this.droneGain = droneGain;

      this.ambienceActive = true;
      if (this.activeAtmosphere) {
        this.crossfadeToAtmosphere(this.activeAtmosphere, 1.8);
      }
      this.emit();
    } catch {
      this.ambienceActive = false;
    }
  }

  private applyLiveGains(fadeSeconds = 0.6): void {
    if (!this.isBrowser) return;

    const dialogueGain = computeEffectiveGain(
      this.volumes,
      "dialogue",
      this.muted,
    );
    Howler.volume(this.muted ? 0 : this.volumes.master);
    if (this.currentHowl) {
      this.currentHowl.volume(dialogueGain);
    }

    if (!this.ctx || !this.activeAtmosphere) return;
    const now = this.ctx.currentTime;
    const profile = ATMOSPHERE_AUDIO_PROFILES[this.activeAtmosphere];

    const windTarget =
      computeEffectiveGain(this.volumes, "ambience", this.muted, this.duckFactor) *
      profile.wind *
      0.16;
    const staticTarget =
      computeEffectiveGain(this.volumes, "radio", this.muted, this.duckFactor) *
      profile.static *
      0.09;
    const droneTarget =
      computeEffectiveGain(this.volumes, "ambience", this.muted, this.duckFactor) *
      profile.drone *
      0.11;

    const ramp = Math.max(0.05, fadeSeconds);
    if (this.windGain) {
      this.windGain.gain.cancelScheduledValues(now);
      this.windGain.gain.setValueAtTime(this.windGain.gain.value, now);
      this.windGain.gain.linearRampToValueAtTime(windTarget, now + ramp);
    }
    if (this.staticGain) {
      this.staticGain.gain.cancelScheduledValues(now);
      this.staticGain.gain.setValueAtTime(this.staticGain.gain.value, now);
      this.staticGain.gain.linearRampToValueAtTime(staticTarget, now + ramp);
    }
    if (this.droneGain) {
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, now);
      this.droneGain.gain.linearRampToValueAtTime(droneTarget, now + ramp);
    }
  }

  public crossfadeToAtmosphere(
    atmosphere: AtmosphereId,
    fadeSeconds = 1.4,
  ): void {
    const changed = this.activeAtmosphere !== atmosphere;
    this.activeAtmosphere = atmosphere;

    if (!this.isBrowser) return;
    if (this.unlocked && !this.ambienceActive) {
      this.initAmbienceBeds();
    }

    this.applyLiveGains(fadeSeconds);

    if (changed) {
      this.scheduleDistantBells(ATMOSPHERE_AUDIO_PROFILES[atmosphere].bellIntervalMs);
      this.emit();
    }
  }

  private scheduleDistantBells(intervalMs: number | null): void {
    if (!this.isBrowser) return;
    if (this.bellTimer !== null) {
      window.clearInterval(this.bellTimer);
      this.bellTimer = null;
    }
    if (!intervalMs) return;

    this.bellTimer = window.setInterval(() => {
      if (!this.muted && this.unlocked && !this.inSilenceBeat) {
        this.playSfx("bell", 0.55);
      }
    }, intervalMs);
  }

  public triggerSilenceBeat(durationMs = 850): void {
    if (!this.isBrowser) return;
    if (this.silenceTimer !== null) {
      window.clearTimeout(this.silenceTimer);
    }

    this.duckFactor = 0.08;
    this.setState({ inSilenceBeat: true });
    this.applyLiveGains(0.28);

    this.silenceTimer = window.setTimeout(() => {
      this.duckFactor = 1;
      this.setState({ inSilenceBeat: false });
      this.applyLiveGains(0.95);
      this.silenceTimer = null;
    }, Math.max(250, durationMs));
  }

  private stopFilteredVoice(): void {
    if (this.filteredVoiceSource) {
      try {
        this.filteredVoiceSource.onended = null;
        this.filteredVoiceSource.stop();
        this.filteredVoiceSource.disconnect();
      } catch {
        // Ignore stopped buffer errors
      }
      this.filteredVoiceSource = null;
    }
  }

  public stopVoice(): void {
    this.voiceEndCallback = null;
    this.stopFilteredVoice();

    if (this.currentHowl) {
      const howl = this.currentHowl;
      this.currentHowl = null;
      try {
        howl.stop();
        if (howl.state() === "loading") {
          // Defer unload until in-flight decodeAudioData settles so Howler
          // does not clear _sounds and emit a false "Decoding audio data failed."
          const finalize = () => {
            try {
              howl.stop();
              howl.unload();
            } catch {
              // Ignore teardown failures in restricted browsers
            }
          };
          howl.once("load", finalize);
          howl.once("loaderror", finalize);
        } else {
          howl.unload();
        }
      } catch {
        // Ignore teardown failures in restricted browsers
      }
    }

    if (this.status === "playing" || this.status === "loading") {
      this.duckFactor = 1;
      this.applyLiveGains(0.6);
      this.setState({ status: "idle", errorMessage: null });
    }
  }

  private async playWithRadioFilter(
    src: string,
    lineId: string | null,
    volumeMultiplier: number,
  ): Promise<boolean> {
    const ctx = this.ensureAudioContext();
    if (!ctx) return false;

    try {
      let decoded = this.audioBufferCache.get(src);
      if (!decoded) {
        const res = await fetch(src);
        if (!res.ok) throw new Error("Missing audio");
        const arr = await res.arrayBuffer();
        decoded = await ctx.decodeAudioData(arr);
        this.audioBufferCache.set(src, decoded);
      }

      const source = ctx.createBufferSource();
      source.buffer = decoded;

      // Vintage radio chain: highpass -> bandpass -> soft saturation -> lowpass
      const highpass = ctx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 320;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.value = 1480;
      bandpass.Q.value = 0.85;

      const shaper = ctx.createWaveShaper();
      shaper.curve = createRadioDistortionCurve(14);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 3100;

      const gain = ctx.createGain();
      const target =
        computeEffectiveGain(this.volumes, "dialogue", this.muted) *
        volumeMultiplier *
        1.15;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.08);

      source.connect(highpass);
      highpass.connect(bandpass);
      bandpass.connect(shaper);
      shaper.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(ctx.destination);

      source.onended = () => {
        if (this.filteredVoiceSource !== source) return;
        this.filteredVoiceSource = null;
        this.duckFactor = 1;
        this.applyLiveGains(0.8);
        this.setState({ status: "ended", errorMessage: null });
        const cb = this.voiceEndCallback;
        this.voiceEndCallback = null;
        cb?.();
      };

      this.filteredVoiceSource = source;
      this.duckFactor = 0.42;
      this.applyLiveGains(0.35);
      this.setState({
        status: "playing",
        activeSrc: src,
        activeLineId: lineId,
        errorMessage: null,
      });
      source.start();
      return true;
    } catch {
      return false;
    }
  }

  public playVoice(
    src: string | undefined,
    options?: {
      lineId?: string;
      volume?: number;
      allowRetry?: boolean;
      applyRadioFilter?: boolean;
      onEnd?: () => void;
    },
  ): void {
    const lineId = options?.lineId ?? null;
    this.stopVoice();
    this.voiceEndCallback = options?.onEnd ?? null;

    if (!src) {
      this.setState({
        status: "unavailable",
        activeSrc: null,
        activeLineId: lineId,
        errorMessage: "Subtitle mode — no local audio clip for this line.",
      });
      return;
    }

    if (!this.isBrowser) return;

    if (this.muted) {
      this.setState({
        status: "muted",
        activeSrc: src,
        activeLineId: lineId,
        errorMessage: null,
      });
      return;
    }

    if (this.failedSources.has(src) && !options?.allowRetry) {
      this.setState({
        status: "unavailable",
        activeSrc: src,
        activeLineId: lineId,
        errorMessage: "Audio unavailable — continuing with subtitles.",
      });
      return;
    }

    const useRadioChain =
      Boolean(options?.applyRadioFilter && this.radioFilterEnabled);

    if (useRadioChain) {
      this.setState({
        status: "loading",
        activeSrc: src,
        activeLineId: lineId,
        errorMessage: null,
      });
      void this.playWithRadioFilter(
        src,
        lineId,
        options?.volume ?? 1,
      ).then((ok) => {
        if (!ok) {
          this.playViaHowler(src, lineId, options?.volume ?? 1);
        }
      });
      return;
    }

    this.playViaHowler(src, lineId, options?.volume ?? 1);
  }

  private playViaHowler(
    src: string,
    lineId: string | null,
    volumeMultiplier: number,
  ): void {
    this.setState({
      status: "loading",
      activeSrc: src,
      activeLineId: lineId,
      errorMessage: null,
    });

    const targetVolume =
      computeEffectiveGain(this.volumes, "dialogue", this.muted) *
      volumeMultiplier;

    const howl = new Howl({
      src: [src],
      html5: true,
      volume: Math.max(0, Math.min(1, targetVolume)),
      onload: () => {
        if (this.currentHowl !== howl) return;
        this.failedSources.delete(src);
      },
      onplay: () => {
        if (this.currentHowl !== howl) return;
        this.duckFactor = 0.42;
        this.applyLiveGains(0.3);
        this.setState({ status: "playing", errorMessage: null });
      },
      onend: () => {
        if (this.currentHowl !== howl) return;
        this.duckFactor = 1;
        this.applyLiveGains(0.8);
        this.setState({ status: "ended", errorMessage: null });
        const cb = this.voiceEndCallback;
        this.voiceEndCallback = null;
        cb?.();
      },
      onloaderror: () => {
        if (this.currentHowl !== howl) return;
        this.failedSources.add(src);
        this.duckFactor = 1;
        this.applyLiveGains(0.5);
        this.setState({
          status: "unavailable",
          errorMessage: "Audio unavailable — continuing with subtitles.",
        });
      },
      onplayerror: () => {
        if (this.currentHowl !== howl) return;
        this.duckFactor = 1;
        this.applyLiveGains(0.5);
        this.setState({
          status: "unavailable",
          errorMessage: "Click Replay to enable audio playback.",
        });
      },
    });

    this.currentHowl = howl;
    try {
      howl.play();
    } catch {
      this.setState({
        status: "unavailable",
        errorMessage: "Audio blocked — click Replay to try again.",
      });
    }
  }

  public replayVoice(
    fallbackSrc?: string,
    lineId?: string,
    applyRadioFilter?: boolean,
  ): void {
    const src = fallbackSrc ?? this.activeSrc ?? undefined;
    this.playVoice(src, {
      lineId: lineId ?? this.activeLineId ?? undefined,
      allowRetry: true,
      applyRadioFilter,
    });
  }

  public playSfx(
    kind: "bell" | "static" | "wind" | "footsteps" | "chime" | "ignition",
    gainScale = 1,
    pan = 0,
  ): void {
    if (!this.isBrowser || this.muted) return;
    const channel: Exclude<AudioChannel, "master"> =
      kind === "bell" || kind === "chime"
        ? "bells"
        : kind === "static"
          ? "radio"
          : "sfx";
    const level = computeEffectiveGain(this.volumes, channel, this.muted) * gainScale;
    if (level <= 0.01) return;

    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.14 * level, now);

      const safePan = Math.max(-1, Math.min(1, pan));
      if (typeof ctx.createStereoPanner === "function" && safePan !== 0) {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(safePan, now);
        master.connect(panner);
        panner.connect(ctx.destination);
      } else {
        master.connect(ctx.destination);
      }

      if (kind === "ignition") {
        // Dead engine click + low starter cough
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(92, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.45, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (kind === "bell" || kind === "chime") {
        const baseFreq = kind === "bell" ? 130.81 : 523.25;
        const partials = kind === "bell" ? [1, 2.0, 2.756, 4.07] : [1, 2];
        const decay = kind === "bell" ? 3.8 : 1.0;

        partials.forEach((ratio, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(baseFreq * ratio, now);
          const peak = idx === 0 ? 0.52 : 0.22 / (idx + 1);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(peak, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + decay);
          osc.connect(gain);
          gain.connect(master);
          osc.start(now);
          osc.stop(now + decay + 0.1);
        });
      } else if (kind === "static") {
        const buffer = createPinkNoiseBuffer(ctx, 0.55);
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1650, now);
        filter.Q.setValueAtTime(2.0, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.42, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        noise.start(now);
        noise.stop(now + 0.55);
      } else {
        const buffer = createPinkNoiseBuffer(ctx, 0.8);
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(kind === "wind" ? 360 : 540, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.32, now + 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        noise.start(now);
        noise.stop(now + 0.8);
      }
    } catch {
      // Ignore Web Audio autoplay restrictions gracefully
    }
  }

  public dispose(): void {
    this.stopVoice();
    if (this.bellTimer !== null) {
      window.clearInterval(this.bellTimer);
      this.bellTimer = null;
    }
    if (this.silenceTimer !== null) {
      window.clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.windGain = null;
    this.staticGain = null;
    this.droneGain = null;
    this.ambienceActive = false;
    this.unlocked = false;
  }
}

export const audioManager = new GameAudioManager();
