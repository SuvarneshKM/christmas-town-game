"use client";

import { Howl, Howler } from "howler";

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
}

type AudioListener = (snapshot: AudioSnapshot) => void;

class GameAudioManager {
  private currentHowl: Howl | null = null;
  private activeSrc: string | null = null;
  private activeLineId: string | null = null;
  private status: VoiceStatus = "idle";
  private errorMessage: string | null = null;
  private volume = 0.85;
  private muted = false;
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
    this.emit();
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (!this.isBrowser) return;
    Howler.volume(this.muted ? 0 : this.volume);
    if (this.currentHowl) {
      this.currentHowl.volume(this.volume);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.isBrowser) return;
    Howler.mute(muted);
    if (muted && this.currentHowl?.playing()) {
      this.currentHowl.stop();
      this.setState({ status: "muted" });
    } else if (!muted && this.status === "muted") {
      this.setState({ status: "idle" });
    }
  }

  public stopVoice(): void {
    if (this.currentHowl) {
      try {
        this.currentHowl.stop();
        this.currentHowl.unload();
      } catch {
        // Ignore teardown failures in restricted browsers
      }
      this.currentHowl = null;
    }
    if (this.status === "playing" || this.status === "loading") {
      this.setState({ status: "idle", errorMessage: null });
    }
  }

  public playVoice(
    src: string | undefined,
    options?: { lineId?: string; volume?: number; allowRetry?: boolean },
  ): void {
    const lineId = options?.lineId ?? null;
    this.stopVoice();

    if (!src) {
      this.setState({
        status: "unavailable",
        activeSrc: null,
        activeLineId: lineId,
        errorMessage: "Subtitle mode — no local audio clip for this line.",
      });
      return;
    }

    if (!this.isBrowser) {
      return;
    }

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
        errorMessage: "Audio file unavailable — continuing with subtitles.",
      });
      return;
    }

    this.setState({
      status: "loading",
      activeSrc: src,
      activeLineId: lineId,
      errorMessage: null,
    });

    const targetVolume = Math.max(
      0,
      Math.min(1, (options?.volume ?? 1) * this.volume),
    );

    const howl = new Howl({
      src: [src],
      html5: true,
      volume: targetVolume,
      onload: () => {
        if (this.currentHowl !== howl) return;
        this.failedSources.delete(src);
      },
      onplay: () => {
        if (this.currentHowl !== howl) return;
        this.setState({ status: "playing", errorMessage: null });
      },
      onend: () => {
        if (this.currentHowl !== howl) return;
        this.setState({ status: "ended", errorMessage: null });
      },
      onloaderror: () => {
        if (this.currentHowl !== howl) return;
        this.failedSources.add(src);
        this.setState({
          status: "unavailable",
          errorMessage: "Audio file unavailable — continuing with subtitles.",
        });
      },
      onplayerror: () => {
        if (this.currentHowl !== howl) return;
        this.setState({
          status: "unavailable",
          errorMessage: "Click Replay to enable audio playback in this browser.",
        });
      },
    });

    this.currentHowl = howl;
    try {
      howl.play();
    } catch {
      this.setState({
        status: "unavailable",
        errorMessage: "Audio playback blocked — click Replay to try again.",
      });
    }
  }

  public replayVoice(fallbackSrc?: string, lineId?: string): void {
    const src = fallbackSrc ?? this.activeSrc ?? undefined;
    this.playVoice(src, { lineId: lineId ?? this.activeLineId ?? undefined, allowRetry: true });
  }

  public playSfx(kind: "bell" | "static" | "wind" | "footsteps" | "chime"): void {
    if (!this.isBrowser || this.muted || this.volume <= 0.01) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.08 * this.volume, now);
      master.connect(ctx.destination);

      if (kind === "bell" || kind === "chime") {
        const baseFreq = kind === "bell" ? 146.83 : 523.25;
        const partials = kind === "bell" ? [1, 2.0, 2.76, 4.07] : [1, 2];
        partials.forEach((ratio, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(baseFreq * ratio, now);
          const peak = idx === 0 ? 0.4 : 0.16 / (idx + 1);
          gain.gain.setValueAtTime(peak, now);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + (kind === "bell" ? 2.6 : 0.9));
          osc.connect(gain);
          gain.connect(master);
          osc.start(now);
          osc.stop(now + (kind === "bell" ? 2.7 : 1.0));
        });
      } else if (kind === "static") {
        const bufferSize = Math.floor(ctx.sampleRate * 0.45);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i += 1) {
          data[i] = (Math.random() * 2 - 1) * 0.35;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1600, now);
        filter.Q.setValueAtTime(1.8, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        noise.start(now);
      } else {
        const bufferSize = Math.floor(ctx.sampleRate * 0.7);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i += 1) {
          data[i] = (Math.random() * 2 - 1) * 0.2;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(kind === "wind" ? 360 : 520, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        noise.start(now);
      }

      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 3000);
    } catch {
      // Ignore Web Audio autoplay restrictions gracefully
    }
  }
}

export const audioManager = new GameAudioManager();
