"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Howl } from "howler";
import {
  Maximize2,
  Minimize2,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import type { AudioChannel } from "@/lib/audio/config";
import { useI18n } from "@/lib/i18n";
import { LanguageSelector } from "./LanguageSelector";

const REDUCED_MOTION_KEY = "christmas-town-reduced-motion-v1";

export function LandingClient() {
  const router = useRouter();
  const hasActiveSave = useGameStore((s) => s.hasActiveSave);
  const hasHydrated = useGameStore((s) => s.hasHydrated);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const mixer = useGameStore((s) => s.mixer);
  const showSubtitles = useGameStore((s) => s.showSubtitles);

  const toggleMute = useGameStore((s) => s.toggleMute);
  const setChannelVolume = useGameStore((s) => s.setChannelVolume);
  const toggleSubtitles = useGameStore((s) => s.toggleSubtitles);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const { tr } = useI18n();

  const [modal, setModal] = useState<"none" | "settings" | "credits" | "confirm_new">("none");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [ambienceStarted, setAmbienceStarted] = useState(false);

  const ambienceRef = useRef<Howl | null>(null);
  const clickRef = useRef<Howl | null>(null);
  const sampleRef = useRef<HTMLAudioElement | null>(null);
  const exitingRef = useRef(false);

  const playVoiceSample = (url: string) => {
    sampleRef.current?.pause();
    const audio = new Audio(url);
    audio.volume = audioMuted ? 0 : Math.min(1, mixer.master * mixer.dialogue);
    sampleRef.current = audio;
    void audio.play().catch(() => {});
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REDUCED_MOTION_KEY);
      if (saved === "true") {
        window.setTimeout(() => setReducedMotion(true), 0);
      }
    } catch {
      // Ignore
    }
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      ambienceRef.current?.stop();
      ambienceRef.current?.unload();
      ambienceRef.current = null;
      clickRef.current?.unload();
      clickRef.current = null;
      sampleRef.current?.pause();
      sampleRef.current = null;
    };
  }, []);

  // Keep menu ambience volume synced with user settings
  useEffect(() => {
    const howl = ambienceRef.current;
    if (!howl) return;
    const target = audioMuted ? 0 : mixer.master * mixer.ambience * 0.28;
    howl.volume(target);
  }, [audioMuted, mixer.master, mixer.ambience]);

  const ensureAmbience = useCallback(() => {
    if (ambienceStarted || ambienceRef.current || exitingRef.current) return;
    setAmbienceStarted(true);
    const target = audioMuted ? 0 : mixer.master * mixer.ambience * 0.28;
    const howl = new Howl({
      src: ["/audio/ambience/outside-wind.mp3"],
      loop: true,
      html5: true,
      volume: 0,
    });
    ambienceRef.current = howl;
    try {
      howl.play();
      howl.fade(0, target, 2200);
    } catch {
      // Autoplay blocked safely
    }
  }, [ambienceStarted, audioMuted, mixer.ambience, mixer.master]);

  const playClick = useCallback(() => {
    if (audioMuted) return;
    if (!clickRef.current) {
      clickRef.current = new Howl({
        src: ["/audio/sfx/combination-click.mp3"],
        volume: Math.max(0.05, mixer.master * mixer.sfx * 0.25),
      });
    } else {
      clickRef.current.volume(Math.max(0.05, mixer.master * mixer.sfx * 0.25));
    }
    try {
      clickRef.current.play();
    } catch {
      // Non-blocking
    }
  }, [audioMuted, mixer.master, mixer.sfx]);

  const fadeOutAndEnter = useCallback(
    (isNew: boolean) => {
      exitingRef.current = true;
      playClick();
      if (isNew) startNewGame();
      const howl = ambienceRef.current;
      if (howl) {
        howl.fade(howl.volume(), 0, 650);
        window.setTimeout(() => {
          howl.stop();
          howl.unload();
          ambienceRef.current = null;
          router.push("/play");
        }, 420);
      } else {
        router.push("/play");
      }
    },
    [playClick, router, startNewGame],
  );

  const handleToggleReducedMotion = () => {
    playClick();
    const next = !reducedMotion;
    setReducedMotion(next);
    try {
      window.localStorage.setItem(REDUCED_MOTION_KEY, String(next));
    } catch {
      // Ignore
    }
  };

  const handleToggleFullscreen = async () => {
    playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Unsupported or blocked
    }
  };

  const showContinue = hasHydrated && hasActiveSave;

  return (
    <div
      onPointerDown={ensureAmbience}
      className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#05070c] text-zinc-100 select-none"
    >
      {/* Full-screen atmospheric Christmas village / Clock Tower background */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/scenes/chapter-07/clock-tower-entrance.webp"
        alt="Christmas Town Clock Tower glowing beneath falling snow"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-[18s] ease-out ${
          reducedMotion ? "scale-100" : "scale-[1.04]"
        }`}
      />

      {/* Deep midnight blue, vignette, and subtle occasional streetlight flicker */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(127,29,29,0.16),rgba(5,9,18,0.68)_52%,rgba(3,5,10,0.94)_100%)]"
      />
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-amber-400/[0.03] animate-pulse [animation-duration:6.5s]"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80"
      />

      {/* Lightweight ambient CSS snow layer */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-45"
        >
          <div className="absolute -inset-y-full inset-x-0 bg-[radial-gradient(1.5px_1.5px_at_20%_30%,#e2e8f0,transparent),radial-gradient(1.5px_1.5px_at_70%_60%,#cbd5e1,transparent),radial-gradient(2px_2px_at_40%_80%,#f8fafc,transparent),radial-gradient(1px_1px_at_85%_20%,#e2e8f0,transparent)] bg-[length:260px_260px] animate-[pulse_8s_ease-in-out_infinite]" />
        </div>
      )}

      {/* Subtle sound toggle in top-right corner */}
      <button
        type="button"
        onClick={() => {
          ensureAmbience();
          toggleMute();
        }}
        aria-label={audioMuted ? "Unmute audio" : "Mute audio"}
        className="fixed right-5 top-5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-amber-200/20 bg-black/45 text-amber-100/80 backdrop-blur-sm transition hover:border-amber-300/60 hover:text-amber-100"
      >
        {audioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      {/* Main Title & Vertical Menu */}
      <div
        className={`relative z-10 flex w-full max-w-xl flex-col items-center px-6 text-center ${
          reducedMotion ? "" : "animate-[fadeIn_1.4s_ease-out]"
        }`}
      >
        <h1 className="font-serif text-4xl font-medium uppercase tracking-[0.22em] text-zinc-100 drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] sm:text-6xl">
          {tr("CHRISTMAS TOWN")}
        </h1>
        <p className="mt-2 font-serif text-lg uppercase tracking-[0.34em] text-[#d4af6a] drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)] sm:text-2xl">
          {tr("THE THIRTEENTH BELL")}
        </p>

        <p className="mt-5 font-serif text-sm italic tracking-wide text-zinc-300/85 sm:text-base">
          &ldquo;{tr("Some Christmas nights never end.")}&rdquo;
        </p>

        <div className="mt-5">
          <LanguageSelector compact showAudioNote />
        </div>

        <nav
          aria-label="Main Menu"
          className="mt-10 flex w-full max-w-[240px] flex-col items-stretch gap-2.5 sm:mt-12"
        >
          {showContinue && (
            <button
              type="button"
              onClick={() => fadeOutAndEnter(false)}
              className="min-h-[44px] rounded-full border border-[#d4af6a]/70 bg-[#1a140b]/75 px-6 py-2.5 font-serif text-sm uppercase tracking-[0.24em] text-[#f3dfb0] shadow-[0_0_28px_rgba(212,175,106,0.18)] backdrop-blur-md transition hover:border-[#f3dfb0] hover:bg-[#2a2010]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af6a]"
            >
              {tr("Continue")}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              ensureAmbience();
              playClick();
              if (showContinue) {
                setModal("confirm_new");
              } else {
                fadeOutAndEnter(true);
              }
            }}
            className={`min-h-[44px] rounded-full border px-6 py-2.5 font-serif text-sm uppercase tracking-[0.24em] backdrop-blur-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${
              showContinue
                ? "border-zinc-700/75 bg-black/55 text-zinc-200 hover:border-red-700/80 hover:text-zinc-50"
                : "border-red-800/80 bg-red-950/65 text-zinc-50 shadow-[0_0_32px_rgba(127,29,29,0.35)] hover:border-red-500 hover:bg-red-900/75"
            }`}
          >
            {tr("New Game")}
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              const howl = ambienceRef.current;
              if (howl) {
                howl.fade(howl.volume(), 0, 500);
                window.setTimeout(() => {
                  howl.stop();
                  howl.unload();
                  ambienceRef.current = null;
                  router.push("/demo");
                }, 320);
              } else {
                router.push("/demo");
              }
            }}
            className="min-h-[44px] rounded-full border border-amber-300/35 bg-black/45 px-6 py-2.5 font-serif text-xs uppercase tracking-[0.24em] text-amber-200/90 backdrop-blur-md transition hover:border-amber-200 hover:text-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {tr("Quick Demo")}
          </button>

          <button
            type="button"
            onClick={() => {
              ensureAmbience();
              playClick();
              setModal("settings");
            }}
            className="min-h-[44px] rounded-full border border-zinc-800/80 bg-black/45 px-6 py-2.5 font-serif text-xs uppercase tracking-[0.24em] text-zinc-300 backdrop-blur-md transition hover:border-amber-200/40 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {tr("Settings")}
          </button>

          <button
            type="button"
            onClick={() => {
              ensureAmbience();
              playClick();
              setModal("credits");
            }}
            className="min-h-[44px] rounded-full border border-zinc-800/80 bg-black/45 px-6 py-2.5 font-serif text-xs uppercase tracking-[0.24em] text-zinc-300 backdrop-blur-md transition hover:border-amber-200/40 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {tr("Credits")}
          </button>
        </nav>
      </div>

      {/* Confirm Overwrite Modal */}
      {modal === "confirm_new" && (
        <Modal title="Begin a New Night?" onClose={() => setModal("none")}>
          <p className="text-sm leading-relaxed text-zinc-300">
            Starting a new game will overwrite your current chapter progress.
            Discovered endings will remain unlocked.
          </p>
          <div className="mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModal("none")}
              className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs text-zinc-200 hover:border-zinc-500"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => fadeOutAndEnter(true)}
              className="rounded-full border border-red-700 bg-red-900/80 px-4 py-2 text-xs font-medium text-zinc-50 hover:bg-red-800"
            >
              Overwrite &amp; Start
            </button>
          </div>
        </Modal>
      )}

      {/* Settings Modal */}
      {modal === "settings" && (
        <Modal title={tr("Settings")} onClose={() => setModal("none")}>
          <div className="space-y-4 text-xs">
            <div className="flex flex-col gap-2 border-b border-zinc-800 pb-3">
              <span className="text-zinc-300">{tr("Language")}</span>
              <LanguageSelector compact showAudioNote />
            </div>
            {(
              [
                { key: "master", label: tr("Master Volume") },
                { key: "dialogue", label: tr("Dialogue Volume") },
                { key: "sfx", label: tr("Sound Effects") },
                { key: "ambience", label: tr("Background Ambience") },
              ] as { key: AudioChannel; label: string }[]
            ).map((ch) => (
              <label key={ch.key} className="block space-y-1.5">
                <div className="flex justify-between text-zinc-300">
                  <span>{ch.label}</span>
                  <span className="font-mono text-amber-200/85">
                    {Math.round(mixer[ch.key] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(mixer[ch.key] * 100)}
                  onChange={(e) =>
                    setChannelVolume(ch.key, Number(e.target.value) / 100)
                  }
                  className="w-full accent-[#d4af6a]"
                />
              </label>
            ))}

            <div className="flex items-center justify-between border-t border-zinc-800 pt-3">
              <span className="text-zinc-300">Subtitles</span>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  toggleSubtitles();
                }}
                className={`rounded-full border px-3 py-1 text-[11px] ${
                  showSubtitles
                    ? "border-[#d4af6a]/70 bg-amber-950/40 text-amber-100"
                    : "border-zinc-700 bg-zinc-900 text-zinc-400"
                }`}
              >
                {showSubtitles ? "On" : "Off"}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-zinc-300">Reduced Motion</span>
              <button
                type="button"
                onClick={handleToggleReducedMotion}
                className={`rounded-full border px-3 py-1 text-[11px] ${
                  reducedMotion
                    ? "border-[#d4af6a]/70 bg-amber-950/40 text-amber-100"
                    : "border-zinc-700 bg-zinc-900 text-zinc-400"
                }`}
              >
                {reducedMotion ? "On" : "Off"}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-zinc-300">Display Mode</span>
              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-[11px] text-zinc-200 hover:border-amber-200/50"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="h-3 w-3" /> Exit Fullscreen
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3 w-3" /> Fullscreen
                  </>
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Credits Modal */}
      {modal === "credits" && (
        <Modal title="Credits" onClose={() => setModal("none")}>
          <div className="space-y-4 text-center text-sm text-zinc-300">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-500">
                Created By
              </p>
              <p className="mt-1 font-serif text-xl text-[#d4af6a]">Not Insect</p>
            </div>

            <div className="border-t border-zinc-800/80 pt-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-500">
                Voice Technology
              </p>
              <p className="mt-1 text-zinc-100">Powered by Sarvam AI</p>
              <p className="font-mono text-[11px] text-zinc-400">Bulbul v4 Pro</p>
            </div>

            <div className="border-t border-zinc-800/80 pt-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#d4af6a]">
                Behind the Voices
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                <strong className="text-zinc-200">7 chapters</strong> ·{" "}
                <strong className="text-zinc-200">131 voiced dialogue lines</strong> directed
                line-by-line with Sarvam AI <span className="font-mono text-zinc-300">bulbul:v4-pro</span>{" "}
                expression tags, pacing control, and a local development audition workflow.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {[
                  { label: "Player", url: "/audio/dialogue/en-IN/chapter-05/arrival.wav" },
                  { label: "Bellkeeper", url: "/audio/dialogue/en-IN/chapter-05/warning.wav" },
                  { label: "Man in Red", url: "/audio/dialogue/en-IN/chapter-06/welcome.wav" },
                  { label: "Daughter", url: "/audio/dialogue/en-IN/chapter-07/stop-01.wav" },
                ].map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => playVoiceSample(sample.url)}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-700/80 bg-zinc-900/70 px-2.5 py-1 text-[10px] text-zinc-200 hover:border-amber-300/70"
                  >
                    <Play className="h-2.5 w-2.5 text-[#d4af6a]" />
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-zinc-800/80 pt-3 text-xs leading-relaxed text-zinc-400">
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-500">
                Audio &amp; Artwork
              </p>
              <p className="mt-1.5">
                Chapters 6–7 effects synthesized procedurally. Selected third-party
                environmental &amp; Foley recordings sourced from Freesound under CC0
                and CC BY licenses (full attributions maintained in{" "}
                <span className="font-mono text-zinc-300">docs/AUDIO-CREDITS.md</span>).
              </p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-amber-200/20 bg-[#080b12]/95 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <h2 className="font-serif text-xl uppercase tracking-[0.16em] text-zinc-100">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
