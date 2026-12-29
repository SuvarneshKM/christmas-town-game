"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  Compass,
  Radio,
  RotateCcw,
} from "lucide-react";
import { STORY_MANIFEST } from "@/data/story";
import { getCurrentObjective } from "@/data/objectives";
import { getChapterForNode } from "@/data/chaptersConfig";
import {
  getAvailableChoices,
  getCurrentNode,
  getProgress,
  type DialogueLine,
} from "@/lib/sceneforge";
import { estimateReadingDurationMs } from "@/lib/audio/config";
import { audioManager, type AudioSnapshot } from "@/lib/audio/manager";
import { useGameStore } from "@/store/gameStore";
import { useI18n } from "@/lib/i18n";
import { AtmosphereBackdrop } from "./AtmosphereBackdrop";
import { SnowOverlay } from "./SnowOverlay";
import { GameDrawer } from "./GameDrawer";
import { AudioMixerPanel } from "./AudioMixerPanel";
import { ExperienceGate } from "./ExperienceGate";
import { GameHeader } from "./GameHeader";
import { EndingSummaryCard } from "./EndingSummaryCard";
import { OpeningCarScene } from "./OpeningCarScene";
import { ChapterTwoScene } from "./ChapterTwoScene";
import { ChapterThreeScene } from "./ChapterThreeScene";
import { ChapterFourScene } from "./ChapterFourScene";
import { ChapterFiveScene } from "./ChapterFiveScene";
import { ChapterSixScene } from "./ChapterSixScene";
import { ChapterSevenScene } from "./ChapterSevenScene";
import { SceneStage } from "./SceneStage";
import { DevToolbar } from "./DevToolbar";

interface FloatingCaption {
  speaker: string;
  text: string;
  accent?: string;
}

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
  const playerName = useGameStore((s) => s.playerName);
  const discoveredEndings = useGameStore((s) => s.discoveredEndings);
  const gameStartedAt = useGameStore((s) => s.gameStartedAt);
  const chapterSevenScene = useGameStore((s) => s.chapterSevenScene);
  const chapterSevenPlacedMemories = useGameStore((s) => s.chapterSevenPlacedMemories);

  const choose = useGameStore((s) => s.choose);
  const recordEvidence = useGameStore((s) => s.recordEvidence);
  const recordItem = useGameStore((s) => s.recordItem);
  const setStoryFlag = useGameStore((s) => s.setStoryFlag);
  const addDreadOnce = useGameStore((s) => s.addDreadOnce);
  const syncBellCount = useGameStore((s) => s.syncBellCount);
  const chapterCheckpoints = useGameStore((s) => s.chapterCheckpoints);
  const setChapterCheckpoint = useGameStore((s) => s.setChapterCheckpoint);
  const clearChapterCheckpoint = useGameStore((s) => s.clearChapterCheckpoint);
  const unlockEnding = useGameStore((s) => s.unlockEnding);
  const setChapterSevenProgress = useGameStore((s) => s.setChapterSevenProgress);
  const setChapterTwoCompleted = useGameStore((s) => s.setChapterTwoCompleted);
  const setChapterThreeCompleted = useGameStore((s) => s.setChapterThreeCompleted);
  const setChapterFourCompleted = useGameStore((s) => s.setChapterFourCompleted);
  const setChapterFiveCompleted = useGameStore((s) => s.setChapterFiveCompleted);
  const setChapterSixCompleted = useGameStore((s) => s.setChapterSixCompleted);
  const devJumpToNode = useGameStore((s) => s.devJumpToNode);
  const clearSavedGame = useGameStore((s) => s.clearSavedGame);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const setChannelVolume = useGameStore((s) => s.setChannelVolume);
  const toggleRadioFilter = useGameStore((s) => s.toggleRadioFilter);
  const resetMixer = useGameStore((s) => s.resetMixer);
  const setMixerOpen = useGameStore((s) => s.setMixerOpen);
  const toggleSubtitles = useGameStore((s) => s.toggleSubtitles);
  const setDrawerTab = useGameStore((s) => s.setDrawerTab);
  const clearError = useGameStore((s) => s.clearError);
  const { tr } = useI18n();

  const [sessionEntered, setSessionEntered] = useState(false);
  const [audioSnap, setAudioSnap] = useState<AudioSnapshot>(
    audioManager.getSnapshot(),
  );
  const [overrideCaption, setOverrideCaption] = useState<FloatingCaption | null>(
    null,
  );
  const [openingObjective, setOpeningObjective] = useState<string | null>(null);
  const [beatState, setBeatState] = useState<{
    nodeId: string;
    lineIndex: number;
  }>({ nodeId: "", lineIndex: 0 });
  const [toast, setToast] = useState<string | null>(null);
  const [sceneResetKey, setSceneResetKey] = useState(0);

  const prevCountsRef = useRef<{ inv: number; ev: number } | null>(null);
  const lastPlayedBeatRef = useRef<string | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const chapterTwoReplayRef = useRef<(() => void) | null>(null);

  const currentNode = useMemo(
    () => getCurrentNode(STORY_MANIFEST, engine),
    [engine],
  );
  const currentScene = STORY_MANIFEST.scenes[currentNode.sceneId];
  const resolvedChoices = useMemo(
    () => getAvailableChoices(STORY_MANIFEST, engine),
    [engine],
  );
  const progress = useMemo(
    () => getProgress(STORY_MANIFEST, engine),
    [engine],
  );
  const activeChapter = useMemo(
    () => getChapterForNode(currentNode.id),
    [currentNode.id],
  );
  const objective = useMemo(() => getCurrentObjective(engine), [engine]);

  // Keep authoritative bellCount aligned with the active chapter (monotonic, never duplicates)
  useEffect(() => {
    if (!hasHydrated || !activeChapter) return;
    syncBellCount(activeChapter.bellCount);
  }, [hasHydrated, activeChapter, syncBellCount]);

  // Prefer the shortest spoken/character line as the punchy caption
  const lineIndex =
    beatState.nodeId === currentNode.id ? beatState.lineIndex : 0;
  const clampedLineIndex = Math.min(
    lineIndex,
    Math.max(0, currentNode.lines.length - 1),
  );
  const activeLine: DialogueLine | undefined =
    currentNode.lines[clampedLineIndex];
  const activeSpeaker = activeLine
    ? STORY_MANIFEST.speakers[activeLine.speaker]
    : null;

  const clearBeatTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  // Show a crisp non-intrusive toast when collecting new items/evidence
  useEffect(() => {
    const inv = engine.inventory.length;
    const ev = engine.evidence.length;
    if (prevCountsRef.current) {
      let msg: string | null = null;
      if (inv > prevCountsRef.current.inv) {
        const newestId = engine.inventory[inv - 1];
        const item = STORY_MANIFEST.items[newestId];
        msg = item ? `Picked up: ${item.name}` : "Item collected";
      } else if (ev > prevCountsRef.current.ev) {
        const newestId = engine.evidence[ev - 1];
        const item = STORY_MANIFEST.items[newestId];
        msg = item ? `Clue found: ${item.name}` : "Evidence logged";
      }
      if (msg) {
        if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
        window.setTimeout(() => setToast(msg), 0);
        toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
      }
    }
    prevCountsRef.current = { inv, ev };
  }, [engine.inventory, engine.evidence]);

  useEffect(() => {
    const unsubscribe = audioManager.subscribe(setAudioSnap);
    return () => {
      unsubscribe();
      clearBeatTimer();
      audioManager.stopVoice();
    };
  }, [clearBeatTimer]);

  useEffect(() => {
    audioManager.setMixerVolumes(mixer);
  }, [mixer]);

  useEffect(() => {
    audioManager.setMuted(audioMuted);
  }, [audioMuted]);

  useEffect(() => {
    audioManager.setRadioFilterEnabled(radioFilterEnabled);
  }, [radioFilterEnabled]);

  useEffect(() => {
    if (!sessionEntered || !hasHydrated) return;
    // Chapters 1–7 drive their own real MP3 ambience layers
    if (
      currentNode.id === "arrival_gate" ||
      currentNode.id === "square_hub" ||
      currentNode.id === "toy_shop_entry" ||
      currentNode.id === "post_office_entry" ||
      currentNode.id === "church_entry" ||
      currentNode.id === "santas_house_entry" ||
      currentNode.id === "clock_tower_entry"
    ) {
      return;
    }
    audioManager.crossfadeToAtmosphere(currentNode.atmosphere, 1.5);
  }, [sessionEntered, hasHydrated, currentNode.id, currentNode.atmosphere]);

  useEffect(() => {
    clearBeatTimer();
    lastPlayedBeatRef.current = null;
  }, [currentNode.id, clearBeatTimer]);

  // Automatic spoken dialogue / audio playback synced with subtle caption
  useEffect(() => {
    if (!sessionEntered || !hasHydrated || !activeLine) return;
    // Chapters 1–7 manage their own audio playback sequences
    if (
      currentNode.id === "arrival_gate" ||
      currentNode.id === "square_hub" ||
      currentNode.id === "toy_shop_entry" ||
      currentNode.id === "post_office_entry" ||
      currentNode.id === "church_entry" ||
      currentNode.id === "santas_house_entry" ||
      currentNode.id === "clock_tower_entry"
    ) {
      return;
    }

    const beatKey = `${currentNode.id}:${activeLine.id}`;
    if (lastPlayedBeatRef.current === beatKey) return;
    lastPlayedBeatRef.current = beatKey;

    clearBeatTimer();

    if (activeLine.audio?.sfx && !audioMuted) {
      audioManager.playSfx(
        activeLine.audio.sfx,
        1,
        activeLine.audio.sfx === "static" ? 0.35 : 0,
      );
    }

    const advanceNext = () => {
      if (clampedLineIndex < currentNode.lines.length - 1) {
        setBeatState({
          nodeId: currentNode.id,
          lineIndex: clampedLineIndex + 1,
        });
      }
    };

    const src = activeLine.audio?.src;
    if (src) {
      audioManager.playVoice(src, {
        lineId: activeLine.id,
        volume: activeLine.audio?.volume ?? 0.95,
        applyRadioFilter: activeLine.speaker === "radio_voice",
        onEnd: () => {
          autoAdvanceTimerRef.current = window.setTimeout(advanceNext, 700);
        },
      });
    } else if (clampedLineIndex < currentNode.lines.length - 1) {
      autoAdvanceTimerRef.current = window.setTimeout(
        advanceNext,
        Math.min(4600, estimateReadingDurationMs(activeLine.text)),
      );
    }

    return clearBeatTimer;
  }, [
    sessionEntered,
    hasHydrated,
    currentNode.id,
    currentNode.lines.length,
    clampedLineIndex,
    activeLine,
    audioMuted,
    clearBeatTimer,
  ]);

  const handleEnterWithAudio = useCallback(() => {
    audioManager.unlock();
    if (audioMuted) toggleMute();
    audioManager.setMixerVolumes(mixer);
    audioManager.setRadioFilterEnabled(radioFilterEnabled);
    if (currentNode.id !== "arrival_gate" && currentNode.id !== "square_hub") {
      audioManager.crossfadeToAtmosphere(currentNode.atmosphere, 1.8);
    }
    setSessionEntered(true);
  }, [audioMuted, toggleMute, mixer, radioFilterEnabled, currentNode.id, currentNode.atmosphere]);

  const handleEnterMuted = useCallback(() => {
    if (!audioMuted) toggleMute();
    setSessionEntered(true);
  }, [audioMuted, toggleMute]);

  const handleSelectChoice = useCallback(
    (choiceId: string) => {
      clearBeatTimer();
      setOverrideCaption(null);
      if (currentNode.id === "arrival_gate" && choiceId === "follow_tracks") {
        // Chapter 1 already played the car radio sequence; transition naturally into Chapter 2 Town Square
        choose("follow_tracks");
        choose("tune_to_1043");
        choose("enter_square_from_tuned");
        return;
      }
      choose(choiceId);
    },
    [choose, clearBeatTimer, currentNode.id],
  );

  const handleRestart = useCallback(() => {
    clearBeatTimer();
    lastPlayedBeatRef.current = null;
    setOverrideCaption(null);
    setOpeningObjective(null);
    setBeatState({ nodeId: "", lineIndex: 0 });
    startNewGame();
  }, [clearBeatTimer, startNewGame]);

  const handleReplayLine = useCallback(() => {
    if (currentNode.id === "square_hub" && chapterTwoReplayRef.current) {
      chapterTwoReplayRef.current();
      return;
    }
    if (!activeLine?.audio?.src) return;
    audioManager.unlock();
    audioManager.replayVoice(
      activeLine.audio.src,
      activeLine.id,
      activeLine.speaker === "radio_voice",
    );
  }, [activeLine, currentNode.id]);

  // Keyboard shortcuts: M mute, R replay
  useEffect(() => {
    if (!sessionEntered) return;
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (event.key.toLowerCase() === "m") toggleMute();
      if (event.key.toLowerCase() === "r") handleReplayLine();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sessionEntered, toggleMute, handleReplayLine]);

  const captionToShow: FloatingCaption | null =
    currentNode.id === "arrival_gate" ||
    currentNode.id === "square_hub" ||
    currentNode.id === "toy_shop_entry" ||
    currentNode.id === "post_office_entry" ||
    currentNode.id === "church_entry" ||
    currentNode.id === "santas_house_entry" ||
    currentNode.id === "clock_tower_entry"
      ? overrideCaption && overrideCaption.text
        ? overrideCaption
        : null
      : overrideCaption ??
        (activeLine && activeSpeaker
          ? {
              speaker: activeSpeaker.name,
              text: activeLine.text,
              accent: activeSpeaker.accentColor,
            }
          : null);

  const displayedObjective =
    (currentNode.id === "arrival_gate" ||
      currentNode.id === "square_hub" ||
      currentNode.id === "toy_shop_entry" ||
      currentNode.id === "post_office_entry" ||
      currentNode.id === "church_entry" ||
      currentNode.id === "santas_house_entry" ||
      currentNode.id === "clock_tower_entry") &&
    openingObjective
      ? openingObjective
      : objective.headline;

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#06080c] text-zinc-100">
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

      <GameHeader
        scene={currentScene}
        chapter={activeChapter}
        progress={progress}
        engine={engine}
        lastSavedAt={lastSavedAt}
        audioMuted={audioMuted}
        showSubtitles={showSubtitles}
        mixerOpen={mixerOpen}
        onToggleMixer={() => setMixerOpen(!mixerOpen)}
        onToggleMute={toggleMute}
        onToggleSubtitles={toggleSubtitles}
        onOpenDrawer={(tab) => setDrawerTab(tab)}
      />

      {/* Single unmistakable current objective */}
      {!currentNode.isEnding && (
        <div className="pointer-events-none fixed left-3.5 top-16 z-20 sm:left-6 sm:top-[76px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/45 bg-black/70 px-3.5 py-1.5 shadow-lg backdrop-blur-md">
            <Compass className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[11px] font-medium tracking-wide text-amber-50 sm:text-xs">
              {tr(displayedObjective)}
            </span>
          </div>
        </div>
      )}

      {/* Brief item / clue discovery toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none fixed right-3.5 top-16 z-20 rounded-full border border-emerald-700/60 bg-emerald-950/75 px-3.5 py-1.5 text-[11px] font-medium text-emerald-100 backdrop-blur-md sm:right-6 sm:top-[76px]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-screen interactive world */}
      <main className="relative z-10 flex flex-1 flex-col overflow-hidden">
        {lastError && (
          <div className="mx-4 mt-2 flex items-center justify-between gap-2 rounded-lg border border-red-800/60 bg-red-950/60 px-3 py-2 text-xs text-red-200 backdrop-blur-md">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {lastError}
            </span>
            <button type="button" onClick={clearError} className="underline">
              Dismiss
            </button>
          </div>
        )}

        {currentNode.isEnding ? (
          <div className="flex flex-1 items-center justify-center overflow-y-auto px-4 py-8">
            <EndingSummaryCard
              node={currentNode}
              manifest={STORY_MANIFEST}
              engine={engine}
              onRestart={handleRestart}
            />
          </div>
        ) : currentNode.id === "arrival_gate" ? (
          <OpeningCarScene
            key={`ch1-${sceneResetKey}`}
            active={sessionEntered}
            mixer={mixer}
            audioMuted={audioMuted}
            choices={resolvedChoices}
            onSelectChoice={handleSelectChoice}
            onCaption={(speaker, text, accent) =>
              setOverrideCaption(text ? { speaker, text, accent } : null)
            }
            onObjectiveChange={setOpeningObjective}
          />
        ) : currentNode.id === "square_hub" ? (
          <ChapterTwoScene
            key={`ch2-${sceneResetKey}`}
            active={sessionEntered}
            mixer={mixer}
            audioMuted={audioMuted}
            playerName={playerName}
            onDiscoverEvidence={recordEvidence}
            onCaption={(speaker, text, accent) =>
              setOverrideCaption(text ? { speaker, text, accent } : null)
            }
            onObjectiveChange={setOpeningObjective}
            onReplayReady={(fn) => {
              chapterTwoReplayRef.current = fn;
            }}
            onChapterComplete={() => {
              setChapterTwoCompleted(true);
              setOverrideCaption(null);
              setOpeningObjective("Speak with the Toymaker");
              devJumpToNode("toy_shop_entry");
              setSceneResetKey((k) => k + 1);
            }}
          />
        ) : currentNode.id === "toy_shop_entry" ? (
          <ChapterThreeScene
            key={`ch3-${sceneResetKey}`}
            active={sessionEntered}
            mixer={mixer}
            audioMuted={audioMuted}
            hasBrassKey={engine.inventory.includes("brass_key")}
            onDiscoverEvidence={recordEvidence}
            onPickupKey={() => recordItem("brass_key")}
            onCaption={(speaker, text, accent) =>
              setOverrideCaption(text ? { speaker, text, accent } : null)
            }
            onObjectiveChange={setOpeningObjective}
            onReplayReady={(fn) => {
              chapterTwoReplayRef.current = fn;
            }}
            onChapterComplete={() => {
              setChapterThreeCompleted(true);
              setOverrideCaption(null);
              setOpeningObjective("Enter the Post Office");
              devJumpToNode("post_office_entry");
              setSceneResetKey((k) => k + 1);
            }}
          />
        ) : currentNode.id === "post_office_entry" ? (
          <ChapterFourScene
            key={`ch4-${sceneResetKey}`}
            active={sessionEntered}
            mixer={mixer}
            audioMuted={audioMuted}
            playerName={playerName}
            hasBrassKey={engine.inventory.includes("brass_key")}
            onDiscoverEvidence={recordEvidence}
            onCollectLetter={() => recordItem("forgotten_letter_item")}
            onCaption={(speaker, text, accent) =>
              setOverrideCaption(text ? { speaker, text, accent } : null)
            }
            onObjectiveChange={setOpeningObjective}
            onReplayReady={(fn) => {
              chapterTwoReplayRef.current = fn;
            }}
            onChapterComplete={() => {
              setChapterFourCompleted(true);
              setStoryFlag("chapter_4_complete", true);
              setOverrideCaption(null);
              setOpeningObjective("Enter the church");
              devJumpToNode("church_entry");
              setSceneResetKey((k) => k + 1);
            }}
          />
        ) : currentNode.id === "church_entry" ? (
          <ChapterFiveScene
            key={`ch5-${sceneResetKey}`}
            active={sessionEntered}
            mixer={mixer}
            audioMuted={audioMuted}
            initialView={
              (chapterCheckpoints[5]?.view as import("@/lib/audio/chapterFiveCues").ChapterFiveView) ||
              "exterior"
            }
            onViewChange={(view, obj) => setChapterCheckpoint(5, view, obj)}
            onDiscoverEvidence={recordEvidence}
            onSetFlag={setStoryFlag}
            onCaption={(speaker, text, accent) =>
              setOverrideCaption(text ? { speaker, text, accent } : null)
            }
            onObjectiveChange={setOpeningObjective}
            onReplayReady={(fn) => {
              chapterTwoReplayRef.current = fn;
            }}
            onChapterComplete={() => {
              setChapterFiveCompleted(true);
              clearChapterCheckpoint(5);
              setStoryFlag("chapter05Complete", true);
              setOverrideCaption(null);
              setOpeningObjective("Explore the abandoned market");
              devJumpToNode("santas_house_entry");
              setSceneResetKey((k) => k + 1);
            }}
          />
        ) : currentNode.id === "santas_house_entry" ? (
          <ChapterSixScene
            key={`ch6-${sceneResetKey}`}
            active={sessionEntered}
            mixer={mixer}
            audioMuted={audioMuted}
            initialView={
              (chapterCheckpoints[6]?.view as import("@/lib/audio/chapterSixCues").ChapterSixView) ||
              "arrival"
            }
            onViewChange={(view, obj) => setChapterCheckpoint(6, view, obj)}
            hasLetter={
              engine.inventory.includes("forgotten_letter_item") ||
              engine.evidence.includes("forgotten_letter_evidence")
            }
            hasPhotograph={engine.evidence.includes("clockmaker_photograph")}
            onSetFlag={setStoryFlag}
            onAddDreadOnce={addDreadOnce}
            onCaption={(speaker, text, accent) =>
              setOverrideCaption(text ? { speaker, text, accent } : null)
            }
            onObjectiveChange={setOpeningObjective}
            onReplayReady={(fn) => {
              chapterTwoReplayRef.current = fn;
            }}
            onChapterComplete={() => {
              setChapterSixCompleted(true);
              clearChapterCheckpoint(6);
              setStoryFlag("chapter06Complete", true);
              setOverrideCaption(null);
              setOpeningObjective("Find the Clockmaker");
              setChapterSevenProgress("start", []);
              devJumpToNode("clock_tower_entry");
              setSceneResetKey((k) => k + 1);
            }}
          />
        ) : currentNode.id === "clock_tower_entry" ? (
          <ChapterSevenScene
            key={`ch7-${sceneResetKey}`}
            active={sessionEntered}
            mixer={mixer}
            audioMuted={audioMuted}
            initialView={
              (chapterSevenScene as import("@/lib/audio/chapterSevenCues").ChapterSevenView) ||
              "start"
            }
            initialPlacedMemories={
              chapterSevenPlacedMemories as import("@/lib/audio/chapterSevenCues").ChapterSevenMemoryId[]
            }
            giftAccepted={
              typeof engine.flags.giftAccepted === "boolean"
                ? engine.flags.giftAccepted
                : null
            }
            hasLetter={
              engine.inventory.includes("forgotten_letter_item") ||
              engine.evidence.includes("forgotten_letter_evidence")
            }
            hasPhotograph={engine.evidence.includes("clockmaker_photograph")}
            evidenceCount={engine.evidence.length}
            discoveredEndings={discoveredEndings}
            playDurationMs={
              gameStartedAt ? Math.max(0, (lastSavedAt ?? gameStartedAt) - gameStartedAt) : 0
            }
            onRecoverMissingEvidence={() => {
              recordItem("forgotten_letter_item");
              recordEvidence("forgotten_letter_evidence");
              recordEvidence("clockmaker_photograph");
            }}
            onProgressChange={(scene, placed) =>
              setChapterSevenProgress(scene, placed)
            }
            onBellChange={(count) => syncBellCount(count)}
            onSetFlag={setStoryFlag}
            onUnlockEnding={(endingId) => unlockEnding(endingId)}
            onReplayFinalChapter={() => {
              setOverrideCaption(null);
              setOpeningObjective("Find the Clockmaker");
              setChapterSevenProgress("start", []);
              setSceneResetKey((k) => k + 1);
            }}
            onStartNewGame={handleRestart}
            onCaption={(speaker, text, accent) =>
              setOverrideCaption(text ? { speaker, text, accent } : null)
            }
            onObjectiveChange={setOpeningObjective}
            onReplayReady={(fn) => {
              chapterTwoReplayRef.current = fn;
            }}
          />
        ) : (
          <SceneStage
            choices={resolvedChoices}
            onSelectChoice={handleSelectChoice}
          />
        )}
      </main>

      {/* Minimal optional subtitle caption at bottom center */}
      {!currentNode.isEnding && showSubtitles && captionToShow && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4 sm:bottom-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${captionToShow.speaker}-${captionToShow.text}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none flex max-w-xl items-center gap-3 rounded-2xl border border-zinc-800/75 bg-black/78 px-4 py-2.5 text-center shadow-2xl backdrop-blur-md sm:px-5 sm:py-3"
            >
              <div className="space-y-0.5">
                <div className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.2em]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      audioSnap.status === "playing" ? "animate-pulse" : ""
                    }`}
                    style={{ backgroundColor: captionToShow.accent ?? "#fbbf24" }}
                  />
                  <span style={{ color: captionToShow.accent ?? "#fbbf24" }}>
                    {tr(captionToShow.speaker)}
                  </span>
                  {activeLine?.speaker === "radio_voice" && radioFilterEnabled && (
                    <Radio className="h-3 w-3 text-amber-400/80" />
                  )}
                </div>
                <p className="text-xs leading-snug text-zinc-100 sm:text-sm">
                  {tr(captionToShow.text)}
                </p>
              </div>

              {activeLine?.audio?.src && (
                <button
                  type="button"
                  onClick={handleReplayLine}
                  aria-label="Replay audio"
                  title="Replay voice (R)"
                  className="pointer-events-auto shrink-0 rounded-full border border-zinc-700/80 bg-zinc-900/80 p-1.5 text-zinc-300 transition hover:border-amber-400 hover:text-amber-100"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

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
          audioManager.playSfx("bell", 0.9, 0);
        }}
        onPreviewStatic={() => {
          audioManager.unlock();
          audioManager.playSfx("static", 0.95, 0.35);
        }}
      />

      <GameDrawer
        tab={drawerTab}
        onClose={() => setDrawerTab(null)}
        onSwitchTab={(tab) => setDrawerTab(tab)}
        manifest={STORY_MANIFEST}
        engine={engine}
        lastSavedAt={lastSavedAt}
        onRestart={handleRestart}
      />

      <DevToolbar
        engine={engine}
        objective={displayedObjective}
        onJumpToNode={(nodeId) => {
          clearBeatTimer();
          audioManager.stopVoice();
          setOverrideCaption(null);
          setOpeningObjective(null);
          devJumpToNode(nodeId);
          setSceneResetKey((k) => k + 1);
          setSessionEntered(true);
        }}
        onStartChapter1={() => {
          clearBeatTimer();
          audioManager.stopVoice();
          handleRestart();
          setSceneResetKey((k) => k + 1);
          setSessionEntered(true);
        }}
        onStartChapter2={() => {
          clearBeatTimer();
          audioManager.stopVoice();
          setOverrideCaption(null);
          setOpeningObjective("Find someone who can help repair your car.");
          devJumpToNode("square_hub");
          setSceneResetKey((k) => k + 1);
          setSessionEntered(true);
        }}
        onRestartChapter={() => {
          clearBeatTimer();
          audioManager.stopVoice();
          setOverrideCaption(null);
          setSceneResetKey((k) => k + 1);
        }}
        onReplayDialogue={handleReplayLine}
        onResetAll={() => {
          handleRestart();
          setSceneResetKey((k) => k + 1);
        }}
        onClearSave={() => {
          clearBeatTimer();
          audioManager.stopVoice();
          clearSavedGame();
          setOverrideCaption(null);
          setOpeningObjective(null);
          setSceneResetKey((k) => k + 1);
        }}
      />
    </div>
  );
}
