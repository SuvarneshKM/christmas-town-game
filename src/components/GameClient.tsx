"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  History,
  Lock,
  Package,
  Radio,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Subtitles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PROLOGUE_MANIFEST } from "@/data/prologue";
import {
  getAvailableChoices,
  getCurrentNode,
  getProgress,
  type DialogueLine,
  type ResolvedChoice,
} from "@/lib/sceneforge";
import { estimateReadingDurationMs } from "@/lib/audio/config";
import { audioManager, type AudioSnapshot } from "@/lib/audio/manager";
import { useGameStore } from "@/store/gameStore";
import { AtmosphereBackdrop } from "./AtmosphereBackdrop";
import { SnowOverlay } from "./SnowOverlay";
import { GameDrawer } from "./GameDrawer";
import { AudioMixerPanel } from "./AudioMixerPanel";
import { ExperienceGate } from "./ExperienceGate";

const TONE_STYLES = {
  cautious:
    "border-zinc-700/80 bg-zinc-950/70 hover:border-slate-400/70 hover:bg-slate-900/80",
  curious:
    "border-amber-900/50 bg-zinc-950/70 hover:border-amber-500/70 hover:bg-amber-950/30",
  bold:
    "border-red-900/60 bg-zinc-950/70 hover:border-red-500/70 hover:bg-red-950/35",
  dread:
    "border-red-800/75 bg-red-950/25 hover:border-red-400/80 hover:bg-red-950/50",
};

export function GameClient() {
  const prefersReducedMotion = useReducedMotion();

  const engine = useGameStore((s) => s.engine);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);
  const lastError = useGameStore((s) => s.lastError);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const mixer = useGameStore((s) => s.mixer);
  const radioFilterEnabled = useGameStore((s) => s.radioFilterEnabled);
  const showSubtitles = useGameStore((s) => s.showSubtitles);
  const mixerOpen = useGameStore((s) => s.mixerOpen);
  const drawerTab = useGameStore((s) => s.drawerTab);
  const hasHydrated = useGameStore((s) => s.hasHydrated);

  const choose = useGameStore((s) => s.choose);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const setChannelVolume = useGameStore((s) => s.setChannelVolume);
  const toggleRadioFilter = useGameStore((s) => s.toggleRadioFilter);
  const resetMixer = useGameStore((s) => s.resetMixer);
  const setMixerOpen = useGameStore((s) => s.setMixerOpen);
  const toggleSubtitles = useGameStore((s) => s.toggleSubtitles);
  const setDrawerTab = useGameStore((s) => s.setDrawerTab);
  const clearError = useGameStore((s) => s.clearError);

  const [sessionEntered, setSessionEntered] = useState(false);
  const [audioSnap, setAudioSnap] = useState<AudioSnapshot>(
    audioManager.getSnapshot(),
  );
  const [sarvamConfigured, setSarvamConfigured] = useState<boolean | null>(null);
  const [synthesizingLineId, setSynthesizingLineId] = useState<string | null>(
    null,
  );
  const [synthesizedAudioUrl, setSynthesizedAudioUrl] = useState<
    Record<string, string>
  >({});

  // Beat-by-beat pacing state keyed to nodeId so node transitions reset cleanly without an effect
  const [beatState, setBeatState] = useState<{
    nodeId: string;
    lineIndex: number;
    choicesVisible: boolean;
  }>({
    nodeId: "",
    lineIndex: 0,
    choicesVisible: false,
  });

  const lastPlayedBeatRef = useRef<string | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const silenceBeatTimerRef = useRef<number | null>(null);

  const currentNode = useMemo(
    () => getCurrentNode(PROLOGUE_MANIFEST, engine),
    [engine],
  );
  const currentScene = PROLOGUE_MANIFEST.scenes[currentNode.sceneId];
  const resolvedChoices = useMemo(
    () => getAvailableChoices(PROLOGUE_MANIFEST, engine),
    [engine],
  );
  const progress = useMemo(
    () => getProgress(PROLOGUE_MANIFEST, engine),
    [engine],
  );

  const lineIndex =
    beatState.nodeId === currentNode.id ? beatState.lineIndex : 0;
  const choicesVisible =
    beatState.nodeId === currentNode.id ? beatState.choicesVisible : false;

  const clampedLineIndex = Math.min(
    lineIndex,
    Math.max(0, currentNode.lines.length - 1),
  );
  const activeLine = currentNode.lines[clampedLineIndex];
  const isLastLine = clampedLineIndex >= currentNode.lines.length - 1;

  const clearBeatTimers = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (silenceBeatTimerRef.current !== null) {
      window.clearTimeout(silenceBeatTimerRef.current);
      silenceBeatTimerRef.current = null;
    }
  }, []);

  // Subscribe to layered audio snapshots
  useEffect(() => {
    const unsubscribe = audioManager.subscribe(setAudioSnap);
    return () => {
      unsubscribe();
      clearBeatTimers();
      audioManager.stopVoice();
    };
  }, [clearBeatTimers]);

  // Sync mixer volumes, mute, and radio filter with audio engine
  useEffect(() => {
    audioManager.setMixerVolumes(mixer);
  }, [mixer]);

  useEffect(() => {
    audioManager.setMuted(audioMuted);
  }, [audioMuted]);

  useEffect(() => {
    audioManager.setRadioFilterEnabled(radioFilterEnabled);
  }, [radioFilterEnabled]);

  // Crossfade environmental ambience when scene atmosphere changes
  useEffect(() => {
    if (!sessionEntered || !hasHydrated) return;
    audioManager.crossfadeToAtmosphere(currentNode.atmosphere, 1.5);
  }, [sessionEntered, hasHydrated, currentNode.atmosphere]);

  // Clear pending beat timers when entering a new story node
  useEffect(() => {
    clearBeatTimers();
    lastPlayedBeatRef.current = null;
  }, [currentNode.id, clearBeatTimers]);

  // Check server-side Sarvam availability (boolean only, never exposes keys)
  useEffect(() => {
    let active = true;
    fetch("/api/tts")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active && data) {
          setSarvamConfigured(Boolean(data.configured));
        }
      })
      .catch(() => {
        if (active) setSarvamConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const advanceBeat = useCallback(() => {
    clearBeatTimers();
    if (clampedLineIndex < currentNode.lines.length - 1) {
      setBeatState({
        nodeId: currentNode.id,
        lineIndex: Math.min(clampedLineIndex + 1, currentNode.lines.length - 1),
        choicesVisible: false,
      });
    } else {
      setBeatState({
        nodeId: currentNode.id,
        lineIndex: clampedLineIndex,
        choicesVisible: true,
      });
    }
  }, [clampedLineIndex, currentNode.id, currentNode.lines.length, clearBeatTimers]);

  // Synchronized dialogue playback, SFX, and strategic silence beats
  useEffect(() => {
    if (!sessionEntered || !hasHydrated || !activeLine) return;
    const beatKey = `${currentNode.id}:${activeLine.id}`;
    if (lastPlayedBeatRef.current === beatKey) return;
    lastPlayedBeatRef.current = beatKey;

    clearBeatTimers();

    const shouldSilenceBefore =
      activeLine.speaker === "whisper" || activeLine.audio?.sfx === "bell";
    const silenceLeadMs = shouldSilenceBefore ? 700 : 0;

    if (shouldSilenceBefore && !audioMuted) {
      audioManager.triggerSilenceBeat(silenceLeadMs + 150);
    }

    const runBeat = () => {
      if (activeLine.audio?.sfx && !audioMuted) {
        audioManager.playSfx(activeLine.audio.sfx);
      }

      const src =
        activeLine.audio?.src ?? synthesizedAudioUrl[activeLine.id];
      const useRadioFilter = activeLine.speaker === "radio_voice";

      if (src) {
        audioManager.playVoice(src, {
          lineId: activeLine.id,
          volume: activeLine.audio?.volume ?? 0.95,
          applyRadioFilter: useRadioFilter,
          onEnd: () => {
            autoAdvanceTimerRef.current = window.setTimeout(() => {
              advanceBeat();
            }, 650);
          },
        });
        // Fallback safety timer in case audio stalls or is blocked
        if (audioMuted) {
          autoAdvanceTimerRef.current = window.setTimeout(
            advanceBeat,
            estimateReadingDurationMs(activeLine.text),
          );
        }
      } else {
        audioManager.stopVoice();
        // Hold subtitle beat comfortably, then smoothly reveal next beat or choices
        const readingMs = estimateReadingDurationMs(activeLine.text);
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceBeat();
        }, readingMs);
      }
    };

    if (silenceLeadMs > 0) {
      silenceBeatTimerRef.current = window.setTimeout(runBeat, silenceLeadMs);
    } else {
      runBeat();
    }

    return clearBeatTimers;
  }, [
    sessionEntered,
    hasHydrated,
    currentNode.id,
    activeLine,
    audioMuted,
    synthesizedAudioUrl,
    advanceBeat,
    clearBeatTimers,
  ]);

  const handleEnterWithAudio = useCallback(() => {
    audioManager.unlock();
    if (audioMuted) {
      toggleMute();
    }
    audioManager.setMixerVolumes(mixer);
    audioManager.setRadioFilterEnabled(radioFilterEnabled);
    audioManager.crossfadeToAtmosphere(currentNode.atmosphere, 1.8);
    setSessionEntered(true);
  }, [audioMuted, toggleMute, mixer, radioFilterEnabled, currentNode.atmosphere]);

  const handleEnterMuted = useCallback(() => {
    if (!audioMuted) {
      toggleMute();
    }
    setSessionEntered(true);
  }, [audioMuted, toggleMute]);

  const handlePlayOrSynthesize = useCallback(
    async (line: DialogueLine) => {
      const localSrc = line.audio?.src ?? synthesizedAudioUrl[line.id];
      const useRadioFilter = line.speaker === "radio_voice";

      if (localSrc) {
        audioManager.unlock();
        audioManager.replayVoice(localSrc, line.id, useRadioFilter);
        return;
      }

      if (!sarvamConfigured || !line.audio?.sarvamText) {
        audioManager.playVoice(undefined, { lineId: line.id });
        return;
      }

      setSynthesizingLineId(line.id);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: line.audio.sarvamText,
            speaker: line.audio.sarvamSpeaker,
          }),
        });
        if (!res.ok) {
          audioManager.playVoice(undefined, { lineId: line.id });
          return;
        }
        const payload = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };
        if (!payload.audioBase64) {
          audioManager.playVoice(undefined, { lineId: line.id });
          return;
        }
        const dataUrl = `data:${payload.mimeType ?? "audio/wav"};base64,${payload.audioBase64}`;
        setSynthesizedAudioUrl((prev) => ({ ...prev, [line.id]: dataUrl }));
        audioManager.unlock();
        audioManager.replayVoice(dataUrl, line.id, useRadioFilter);
      } catch {
        audioManager.playVoice(undefined, { lineId: line.id });
      } finally {
        setSynthesizingLineId(null);
      }
    },
    [sarvamConfigured, synthesizedAudioUrl],
  );

  // Keyboard shortcuts: Space/Enter advance beat, 1-4 choices, R replay, M mute
  useEffect(() => {
    if (!sessionEntered) return;

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key.toLowerCase() === "m") {
        toggleMute();
        return;
      }

      if (event.key.toLowerCase() === "r" && activeLine) {
        void handlePlayOrSynthesize(activeLine);
        return;
      }

      if (event.key === " " || event.key === "ArrowRight") {
        if (!choicesVisible) {
          event.preventDefault();
          advanceBeat();
        }
        return;
      }

      const num = Number.parseInt(event.key, 10);
      if (
        choicesVisible &&
        num >= 1 &&
        num <= resolvedChoices.length &&
        !currentNode.isEnding
      ) {
        const targetChoice = resolvedChoices[num - 1];
        if (targetChoice?.available) {
          choose(targetChoice.choice.id);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    sessionEntered,
    activeLine,
    choicesVisible,
    currentNode.isEnding,
    resolvedChoices,
    choose,
    toggleMute,
    advanceBeat,
    handlePlayOrSynthesize,
  ]);

  function handleChoiceClick(resolved: ResolvedChoice) {
    if (!resolved.available) return;
    choose(resolved.choice.id);
  }

  function handleRestart() {
    clearBeatTimers();
    lastPlayedBeatRef.current = null;
    setBeatState({ nodeId: "", lineIndex: 0, choicesVisible: false });
    startNewGame();
  }

  const dreadColor =
    engine.dread >= 65
      ? "bg-red-500"
      : engine.dread >= 35
        ? "bg-amber-500"
        : "bg-slate-400";

  const activeSpeaker = activeLine
    ? PROLOGUE_MANIFEST.speakers[activeLine.speaker]
    : null;
  const activeHasLocalAudio = Boolean(
    activeLine &&
      (activeLine.audio?.src || synthesizedAudioUrl[activeLine.id]),
  );
  const activeCanSynthesize = Boolean(
    activeLine && sarvamConfigured && activeLine.audio?.sarvamText,
  );

  const motionTransition = prefersReducedMotion
    ? { duration: 0.15 }
    : { duration: 0.55, ease: "easeOut" as const };

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#06080c] text-zinc-100">
      <AtmosphereBackdrop
        atmosphere={currentNode.atmosphere}
        dread={engine.dread}
        inSilenceBeat={audioSnap.inSilenceBeat}
      />
      <SnowOverlay intensity="normal" />

      <AnimatePresence>
        {!sessionEntered && (
          <ExperienceGate
            onEnterWithAudio={handleEnterWithAudio}
            onEnterMuted={handleEnterMuted}
          />
        )}
      </AnimatePresence>

      {/* Top cinematic HUD */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-900/70 bg-[#05070b]/55 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-2.5 py-1 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
            aria-label="Back to title screen"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Title</span>
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-amber-300/85 sm:text-[11px]">
              <span>
                Scene {progress.sceneOrder}/{progress.totalScenes}
              </span>
              <span className="text-zinc-600">·</span>
              <span className="inline-flex items-center gap-1 text-zinc-300">
                <Clock className="h-3 w-3 text-red-400" />
                {currentScene.clockLabel}
              </span>
            </div>
            <p className="truncate font-serif text-base text-zinc-100 sm:text-lg">
              {currentScene.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Dread meter */}
          <div className="hidden items-center gap-2 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-3 py-1.5 md:flex">
            <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-400">
              Dread
            </span>
            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-zinc-800">
              <div
                className={`h-full transition-all duration-700 ${dreadColor}`}
                style={{ width: `${engine.dread}%` }}
              />
            </div>
            <span className="w-6 text-right font-mono text-[11px] text-zinc-300">
              {engine.dread}
            </span>
          </div>

          <span
            title={
              lastSavedAt
                ? `Auto-saved at ${new Date(lastSavedAt).toLocaleTimeString()}`
                : "Progress saves automatically"
            }
            className="hidden items-center gap-1 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-2.5 py-1.5 text-[11px] text-zinc-400 lg:inline-flex"
          >
            <Save className="h-3 w-3 text-emerald-400/80" />
            <span>Saved</span>
          </span>

          {/* Audio mixer button */}
          <button
            type="button"
            onClick={() => setMixerOpen(!mixerOpen)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
              mixerOpen
                ? "border-amber-500/70 bg-amber-950/35 text-amber-200"
                : "border-zinc-800/90 bg-zinc-950/70 text-zinc-300 hover:border-zinc-600 hover:text-zinc-100"
            }`}
            aria-label="Open audio mixer"
            title="Audio Direction & Mixer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          {/* Mute toggle */}
          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800/90 bg-zinc-950/70 text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100"
            aria-label={audioMuted ? "Unmute audio" : "Mute audio"}
            title={audioMuted ? "Unmute (M)" : "Mute (M)"}
          >
            {audioMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-red-400" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
            )}
          </button>

          {/* Subtitles toggle */}
          <button
            type="button"
            onClick={toggleSubtitles}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
              showSubtitles
                ? "border-amber-600/60 bg-amber-950/30 text-amber-200"
                : "border-zinc-800/90 bg-zinc-950/70 text-zinc-500 hover:text-zinc-300"
            }`}
            aria-label="Toggle subtitles"
            title={showSubtitles ? "Hide subtitles" : "Show subtitles"}
          >
            <Subtitles className="h-3.5 w-3.5" />
          </button>

          {/* Case file drawer triggers */}
          <button
            type="button"
            onClick={() => setDrawerTab("inventory")}
            className="inline-flex items-center gap-1 rounded-full border border-zinc-800/90 bg-zinc-950/70 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-100"
            aria-label="Open inventory"
          >
            <Package className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono text-[11px]">
              {engine.inventory.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerTab("evidence")}
            className="inline-flex items-center gap-1 rounded-full border border-zinc-800/90 bg-zinc-950/70 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:border-red-500/50 hover:text-red-100"
            aria-label="Open evidence"
          >
            <FileText className="h-3.5 w-3.5 text-red-400" />
            <span className="font-mono text-[11px]">
              {engine.evidence.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerTab("log")}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-zinc-800/90 bg-zinc-950/70 text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-100 sm:inline-flex"
            aria-label="Open choice log"
          >
            <History className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main full-screen cinematic stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between px-4 pb-8 pt-6 sm:px-8 sm:pb-12 sm:pt-10">
        {lastError && (
          <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-red-800/60 bg-red-950/40 px-3 py-2 text-xs text-red-200">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {lastError}
            </span>
            <button
              type="button"
              onClick={clearError}
              className="text-red-300 underline hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Top-center scene title card */}
        <div className="space-y-1.5 text-center sm:pt-4">
          <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 sm:text-[11px]">
            {currentScene.location}
          </p>
          <AnimatePresence mode="wait">
            <motion.h1
              key={currentNode.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={motionTransition}
              className="font-serif text-3xl font-medium tracking-wide text-zinc-50 drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-5xl"
            >
              {currentNode.title}
            </motion.h1>
          </AnimatePresence>
          {currentNode.ambient && (
            <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500">
              {audioSnap.inSilenceBeat ? "— Silence —" : currentNode.ambient.label}
            </p>
          )}
        </div>

        {/* Lower-third cinematic subtitle & choice area */}
        <div className="mt-auto w-full space-y-6 pt-12">
          {/* Active Beat Subtitle Frame */}
          <div
            onClick={() => {
              if (!choicesVisible) advanceBeat();
            }}
            role="region"
            aria-label="Scene dialogue subtitle"
            className={`mx-auto w-full max-w-2xl rounded-2xl border border-zinc-800/60 bg-[#06080d]/65 px-5 py-5 shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-md transition sm:px-8 sm:py-6 ${
              !choicesVisible ? "cursor-pointer hover:border-zinc-700/80" : ""
            }`}
          >
            {showSubtitles && activeLine && activeSpeaker ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${currentNode.id}-${activeLine.id}`}
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={motionTransition}
                  className="space-y-3 text-center"
                >
                  <div className="flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.22em]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        audioSnap.activeLineId === activeLine.id &&
                        audioSnap.status === "playing"
                          ? "animate-pulse"
                          : ""
                      }`}
                      style={{ backgroundColor: activeSpeaker.accentColor }}
                    />
                    <span style={{ color: activeSpeaker.accentColor }}>
                      {activeSpeaker.name}
                    </span>
                    {activeLine.speaker === "radio_voice" &&
                      radioFilterEnabled && (
                        <Radio className="h-3 w-3 text-amber-400/80" />
                      )}
                  </div>

                  {activeLine.stageDirection && (
                    <p className="text-[11px] italic text-zinc-500">
                      {activeLine.stageDirection}
                    </p>
                  )}

                  <p
                    className={`mx-auto max-w-xl leading-relaxed sm:text-[19px] ${
                      activeSpeaker.italic
                        ? "font-serif text-xl italic text-zinc-100 sm:text-2xl"
                        : "text-base text-zinc-100"
                    }`}
                  >
                    {activeLine.text}
                  </p>
                </motion.div>
              </AnimatePresence>
            ) : (
              <p className="py-4 text-center text-sm text-zinc-500">
                Subtitles hidden. Toggle the Subtitles icon in the top bar to
                show dialogue.
              </p>
            )}

            {/* Beat progress dots & subtle playback controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/60 pt-3 text-[11px] text-zinc-500">
              <div className="flex items-center gap-1.5" aria-label="Dialogue beat progress">
                {currentNode.lines.map((line, idx) => (
                  <button
                    key={line.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearBeatTimers();
                      setBeatState({
                        nodeId: currentNode.id,
                        lineIndex: idx,
                        choicesVisible: false,
                      });
                    }}
                    aria-label={`Jump to dialogue beat ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === clampedLineIndex
                        ? "w-6 bg-amber-400/90"
                        : idx < clampedLineIndex
                          ? "w-2 bg-zinc-500"
                          : "w-2 bg-zinc-800"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-3">
                {activeLine &&
                  (activeHasLocalAudio || activeCanSynthesize) && (
                    <button
                      type="button"
                      disabled={synthesizingLineId === activeLine.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handlePlayOrSynthesize(activeLine);
                      }}
                      className="inline-flex items-center gap-1 text-zinc-400 transition hover:text-amber-200 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>
                        {synthesizingLineId === activeLine.id
                          ? "Generating..."
                          : activeHasLocalAudio
                            ? "Replay (R)"
                            : "Generate Voice"}
                      </span>
                    </button>
                  )}

                {!choicesVisible && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      advanceBeat();
                    }}
                    className="inline-flex items-center gap-1 text-amber-200/85 transition hover:text-amber-100"
                  >
                    <span>{isLastLine ? "Continue" : "Next"}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Choice Tray or Ending Card */}
          <AnimatePresence mode="wait">
            {choicesVisible && currentNode.isEnding && (
              <motion.div
                key="ending-card"
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={motionTransition}
                className="mx-auto w-full max-w-2xl rounded-2xl border border-red-900/55 bg-[#0c070b]/85 p-6 text-center shadow-2xl backdrop-blur-md sm:p-8"
              >
                <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-800/60 bg-red-950/50">
                  <Bell className="h-5 w-5 text-red-400" />
                </div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-red-300/80">
                  Prologue Complete
                </p>
                <h2 className="mt-2 font-serif text-3xl text-zinc-50">
                  {currentNode.endingTitle ?? currentNode.title}
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-300">
                  {currentNode.endingSummary}
                </p>

                <div className="mx-auto mt-6 grid max-w-sm grid-cols-3 gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Dread
                    </p>
                    <p className="font-mono text-lg text-red-300">
                      {engine.dread}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Items
                    </p>
                    <p className="font-mono text-lg text-amber-300">
                      {engine.inventory.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Evidence
                    </p>
                    <p className="font-mono text-lg text-zinc-100">
                      {engine.evidence.length}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center gap-2 rounded-full border border-red-700/80 bg-red-900/80 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-white transition hover:bg-red-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Play Again</span>
                  </button>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950/70 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                  >
                    <span>Return to Title</span>
                  </Link>
                </div>
              </motion.div>
            )}

            {choicesVisible && !currentNode.isEnding && (
              <motion.div
                key={`choices-${currentNode.id}`}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={motionTransition}
                className="mx-auto w-full max-w-2xl space-y-2.5"
              >
                <div className="grid gap-2">
                  {resolvedChoices.map((resolved, index) => {
                    const { choice, available, lockedReason } = resolved;
                    const toneClass = TONE_STYLES[choice.tone ?? "cautious"];

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={!available}
                        onClick={() => handleChoiceClick(resolved)}
                        className={`group flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left backdrop-blur-md transition ${
                          available
                            ? `${toneClass} cursor-pointer`
                            : "cursor-not-allowed border-zinc-800/70 bg-zinc-950/45 opacity-60"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-zinc-700/80 bg-zinc-950/80 font-mono text-[10px] text-zinc-400">
                            {index + 1}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-zinc-100 sm:text-[15px]">
                              {choice.label}
                            </p>
                            {available && choice.sublabel && (
                              <p className="mt-0.5 text-xs text-zinc-400">
                                {choice.sublabel}
                              </p>
                            )}
                            {!available && lockedReason && (
                              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-amber-400/85">
                                <Lock className="h-3 w-3" />
                                {lockedReason}
                              </p>
                            )}
                          </div>
                        </div>

                        {available ? (
                          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-300" />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-zinc-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <AudioMixerPanel
        open={mixerOpen}
        onClose={() => setMixerOpen(false)}
        mixer={mixer}
        muted={audioMuted}
        radioFilterEnabled={radioFilterEnabled}
        ambienceActive={audioSnap.ambienceActive}
        onChangeVolume={(channel, val) => {
          audioManager.unlock();
          setChannelVolume(channel, val);
        }}
        onToggleMute={toggleMute}
        onToggleRadioFilter={toggleRadioFilter}
        onReset={resetMixer}
        onPreviewBell={() => {
          audioManager.unlock();
          audioManager.playSfx("bell", 0.9);
        }}
        onPreviewStatic={() => {
          audioManager.unlock();
          audioManager.playSfx("static", 0.95);
        }}
      />

      <GameDrawer
        tab={drawerTab}
        onClose={() => setDrawerTab(null)}
        onSwitchTab={(tab) => setDrawerTab(tab)}
        manifest={PROLOGUE_MANIFEST}
        engine={engine}
        lastSavedAt={lastSavedAt}
        onRestart={handleRestart}
      />
    </div>
  );
}
