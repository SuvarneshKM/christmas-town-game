"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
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
  Play,
  RotateCcw,
  Save,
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
import { audioManager, type AudioSnapshot } from "@/lib/audio/manager";
import { useGameStore } from "@/store/gameStore";
import { AtmosphereBackdrop } from "./AtmosphereBackdrop";
import { SnowOverlay } from "./SnowOverlay";
import { GameDrawer } from "./GameDrawer";

const TONE_STYLES = {
  cautious:
    "border-zinc-700/80 bg-zinc-900/65 hover:border-slate-400/70 hover:bg-slate-900/75",
  curious:
    "border-amber-900/50 bg-zinc-900/65 hover:border-amber-500/70 hover:bg-amber-950/25",
  bold:
    "border-red-900/60 bg-zinc-900/65 hover:border-red-500/70 hover:bg-red-950/30",
  dread:
    "border-red-800/70 bg-red-950/20 hover:border-red-400/80 hover:bg-red-950/45",
};

function findPrimaryVoiceLine(lines: DialogueLine[]): DialogueLine | undefined {
  return lines.find((line) => Boolean(line.audio?.src)) ??
    lines.find((line) => Boolean(line.audio?.sarvamText));
}

export function GameClient() {
  const engine = useGameStore((s) => s.engine);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);
  const lastError = useGameStore((s) => s.lastError);
  const audioMuted = useGameStore((s) => s.audioMuted);
  const showSubtitles = useGameStore((s) => s.showSubtitles);
  const drawerTab = useGameStore((s) => s.drawerTab);
  const hasHydrated = useGameStore((s) => s.hasHydrated);

  const choose = useGameStore((s) => s.choose);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const toggleSubtitles = useGameStore((s) => s.toggleSubtitles);
  const setDrawerTab = useGameStore((s) => s.setDrawerTab);
  const clearError = useGameStore((s) => s.clearError);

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
  const lastNodeIdRef = useRef<string | null>(null);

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
  const primaryVoiceLine = useMemo(
    () => findPrimaryVoiceLine(currentNode.lines),
    [currentNode.lines],
  );

  // Subscribe to Howler audio manager snapshots
  useEffect(() => {
    const unsubscribe = audioManager.subscribe(setAudioSnap);
    return () => {
      unsubscribe();
      audioManager.stopVoice();
    };
  }, []);

  // Keep audioManager mute state synced with Zustand store
  useEffect(() => {
    audioManager.setMuted(audioMuted);
  }, [audioMuted]);

  // Check whether server-side Sarvam TTS is configured (exposes boolean only, no keys)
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

  // Trigger scene SFX and local audio playback when entering a new node
  useEffect(() => {
    if (!hasHydrated) return;
    if (lastNodeIdRef.current === currentNode.id) return;
    lastNodeIdRef.current = currentNode.id;

    const firstSfx = currentNode.lines.find((l) => l.audio?.sfx)?.audio?.sfx;
    if (firstSfx && !audioMuted) {
      audioManager.playSfx(firstSfx);
    }

    const voiced = primaryVoiceLine;
    if (!voiced) {
      audioManager.stopVoice();
      return;
    }

    const cachedUrl = synthesizedAudioUrl[voiced.id];
    const srcToPlay = voiced.audio?.src ?? cachedUrl;
    audioManager.playVoice(srcToPlay, {
      lineId: voiced.id,
      volume: voiced.audio?.volume ?? 0.95,
    });
  }, [
    hasHydrated,
    currentNode.id,
    currentNode.lines,
    primaryVoiceLine,
    audioMuted,
    synthesizedAudioUrl,
  ]);

  // Keyboard shortcuts: 1-4 choices, R replay, M mute
  useEffect(() => {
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

      if (event.key.toLowerCase() === "r" && primaryVoiceLine) {
        const src =
          primaryVoiceLine.audio?.src ?? synthesizedAudioUrl[primaryVoiceLine.id];
        audioManager.replayVoice(src, primaryVoiceLine.id);
        return;
      }

      const num = Number.parseInt(event.key, 10);
      if (num >= 1 && num <= resolvedChoices.length && !currentNode.isEnding) {
        const targetChoice = resolvedChoices[num - 1];
        if (targetChoice?.available) {
          choose(targetChoice.choice.id);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    choose,
    currentNode.isEnding,
    primaryVoiceLine,
    resolvedChoices,
    synthesizedAudioUrl,
    toggleMute,
  ]);

  async function handlePlayOrSynthesize(line: DialogueLine) {
    const localSrc = line.audio?.src ?? synthesizedAudioUrl[line.id];
    if (localSrc) {
      audioManager.replayVoice(localSrc, line.id);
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
      audioManager.replayVoice(dataUrl, line.id);
    } catch {
      audioManager.playVoice(undefined, { lineId: line.id });
    } finally {
      setSynthesizingLineId(null);
    }
  }

  function handleChoiceClick(resolved: ResolvedChoice) {
    if (!resolved.available) return;
    choose(resolved.choice.id);
  }

  function handleRestart() {
    lastNodeIdRef.current = null;
    startNewGame();
  }

  const dreadColor =
    engine.dread >= 65
      ? "bg-red-500"
      : engine.dread >= 35
        ? "bg-amber-500"
        : "bg-slate-400";

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#06080c] text-zinc-100">
      <AtmosphereBackdrop
        atmosphere={currentNode.atmosphere}
        dread={engine.dread}
      />
      <SnowOverlay intensity="normal" />

      {/* Top HUD */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/70 bg-[#070a10]/70 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-2.5 py-1 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
            aria-label="Back to title screen"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Title</span>
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-amber-300/85">
              <span>
                Scene {progress.sceneOrder} of {progress.totalScenes}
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

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Dread meter */}
          <div className="hidden items-center gap-2 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-3 py-1.5 md:flex">
            <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-400">
              Dread
            </span>
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-800">
              <div
                className={`h-full transition-all duration-500 ${dreadColor}`}
                style={{ width: `${engine.dread}%` }}
              />
            </div>
            <span className="w-7 text-right font-mono text-[11px] text-zinc-300">
              {engine.dread}
            </span>
          </div>

          {/* Save indicator */}
          <span
            title={
              lastSavedAt
                ? `Auto-saved at ${new Date(lastSavedAt).toLocaleTimeString()}`
                : "Progress saves automatically"
            }
            className="hidden items-center gap-1 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-2.5 py-1.5 text-[11px] text-zinc-400 sm:inline-flex"
          >
            <Save className="h-3 w-3 text-emerald-400/80" />
            <span>Saved</span>
          </span>

          {/* Audio controls */}
          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800/90 bg-zinc-950/70 text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100"
            aria-label={audioMuted ? "Unmute audio" : "Mute audio"}
            title={audioMuted ? "Unmute (M)" : "Mute (M)"}
          >
            {audioMuted ? (
              <VolumeX className="h-4 w-4 text-red-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-amber-300" />
            )}
          </button>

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
            <Subtitles className="h-4 w-4" />
          </button>

          {/* Drawer buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setDrawerTab("inventory")}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800/90 bg-zinc-950/70 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-100"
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
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800/90 bg-zinc-950/70 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:border-red-500/50 hover:text-red-100"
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
        </div>
      </header>

      {/* Main playable stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-between px-4 py-8 sm:px-8 sm:py-12">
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

        <AnimatePresence mode="wait">
          <motion.section
            key={currentNode.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-1 flex-col justify-between gap-8"
          >
            {/* Scene header & ambient badge */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] uppercase tracking-[0.26em] text-zinc-400">
                  {currentScene.location}
                </p>
                {currentNode.ambient && (
                  <span className="rounded-full border border-zinc-800/80 bg-zinc-950/60 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                    {currentNode.ambient.label}
                  </span>
                )}
              </div>
              <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-50 sm:text-4xl">
                {currentNode.title}
              </h1>
            </div>

            {/* Dialogue / Subtitle Stage */}
            <div className="rounded-2xl border border-zinc-800/80 bg-[#090d14]/75 p-5 shadow-2xl backdrop-blur-md sm:p-7">
              {showSubtitles ? (
                <div className="space-y-5">
                  {currentNode.lines.map((line, index) => {
                    const speaker = PROLOGUE_MANIFEST.speakers[line.speaker];
                    const hasLocalAudio = Boolean(
                      line.audio?.src || synthesizedAudioUrl[line.id],
                    );
                    const canSynthesize =
                      Boolean(sarvamConfigured && line.audio?.sarvamText);
                    const isActiveAudioLine =
                      audioSnap.activeLineId === line.id;

                    return (
                      <motion.div
                        key={line.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: index * 0.14 }}
                        className="space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: speaker.accentColor }}
                            />
                            <span
                              className="text-xs font-medium uppercase tracking-[0.16em]"
                              style={{ color: speaker.accentColor }}
                            >
                              {speaker.name}
                            </span>
                            {line.stageDirection && (
                              <span className="text-[11px] text-zinc-500">
                                — {line.stageDirection}
                              </span>
                            )}
                          </div>

                          {(hasLocalAudio || canSynthesize || line.audio?.fallbackLabel) && (
                            <button
                              type="button"
                              onClick={() => void handlePlayOrSynthesize(line)}
                              disabled={synthesizingLineId === line.id}
                              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950/80 px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-amber-500/60 hover:text-amber-100 disabled:opacity-50"
                            >
                              <Play className="h-3 w-3 text-amber-400" />
                              <span>
                                {synthesizingLineId === line.id
                                  ? "Generating..."
                                  : isActiveAudioLine &&
                                      audioSnap.status === "playing"
                                    ? "Playing"
                                    : hasLocalAudio
                                      ? "Replay Voice"
                                      : canSynthesize
                                        ? "Generate Voice"
                                        : "Subtitle Only"}
                              </span>
                            </button>
                          )}
                        </div>

                        <p
                          className={`text-base leading-relaxed sm:text-[17px] ${
                            speaker.italic
                              ? "font-serif text-lg italic text-zinc-200 sm:text-xl"
                              : "text-zinc-100"
                          }`}
                        >
                          {line.text}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-zinc-500">
                  Subtitles are hidden. Toggle the{" "}
                  <span className="text-zinc-300">Subtitles</span> button in the
                  top bar to display dialogue.
                </div>
              )}

              {/* Subtle audio status line */}
              {primaryVoiceLine && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/70 pt-3 text-[11px] text-zinc-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        audioSnap.status === "playing"
                          ? "bg-emerald-400 animate-pulse"
                          : audioSnap.status === "unavailable"
                            ? "bg-amber-500"
                            : "bg-zinc-600"
                      }`}
                    />
                    {audioSnap.status === "playing"
                      ? "Voice track playing (Howler.js)"
                      : audioSnap.status === "muted"
                        ? "Audio muted — subtitles active"
                        : audioSnap.status === "unavailable"
                          ? audioSnap.errorMessage ??
                            "Continuing with subtitles only"
                          : primaryVoiceLine.audio?.src
                            ? "Local audio ready — press R to replay"
                            : "Subtitle mode active"}
                  </span>

                  <button
                    type="button"
                    onClick={() => void handlePlayOrSynthesize(primaryVoiceLine)}
                    className="inline-flex items-center gap-1 text-zinc-400 transition hover:text-amber-200"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Replay line</span>
                  </button>
                </div>
              )}
            </div>

            {/* Choice Tray or Ending Card */}
            {currentNode.isEnding ? (
              <div className="rounded-2xl border border-red-900/50 bg-[#0d080c]/85 p-6 text-center backdrop-blur-md sm:p-8">
                <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-800/60 bg-red-950/50">
                  <Bell className="h-5 w-5 text-red-400" />
                </div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-red-300/80">
                  Milestone 1 Prologue Complete
                </p>
                <h2 className="mt-2 font-serif text-3xl text-zinc-50">
                  {currentNode.endingTitle ?? currentNode.title}
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-300">
                  {currentNode.endingSummary}
                </p>

                <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3 text-center">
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
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">
                  Choose your next move
                </p>
                <div className="grid gap-2.5">
                  {resolvedChoices.map((resolved, index) => {
                    const { choice, available, lockedReason } = resolved;
                    const toneClass =
                      TONE_STYLES[choice.tone ?? "cautious"];

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={!available}
                        onClick={() => handleChoiceClick(resolved)}
                        className={`group flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition backdrop-blur-sm ${
                          available
                            ? `${toneClass} cursor-pointer`
                            : "cursor-not-allowed border-zinc-800/70 bg-zinc-950/40 opacity-60"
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
                              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-amber-400/80">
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
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </main>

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
