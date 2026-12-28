"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Bell,
  Camera,
  Car,
  Clock,
  DoorOpen,
  Eye,
  Heart,
  RotateCcw,
  SkipForward,
  Sparkles,
  Sun,
} from "lucide-react";
import type { MixerVolumes } from "@/lib/audio/config";
import { OpeningAudioController } from "@/lib/audio/openingCues";
import {
  CHAPTER_SEVEN_ASSETS,
  CHAPTER_SEVEN_DIALOGUE_TEXT,
  type ChapterSevenDialogueKey,
  type ChapterSevenEndingId,
  type ChapterSevenMemoryId,
  type ChapterSevenView,
} from "@/lib/audio/chapterSevenCues";
import { MemoryRestorationPuzzle } from "./MemoryRestorationPuzzle";
import { ChapterSevenCompletion } from "./ChapterSevenCompletion";

const VIEW_IMAGES: Record<ChapterSevenView, { src: string; alt: string }> = {
  start: { src: CHAPTER_SEVEN_ASSETS.scenes.entrance, alt: "The Clock Tower entrance at 11:59 PM" },
  door: { src: CHAPTER_SEVEN_ASSETS.scenes.doorOpen, alt: "Clock Tower wooden door creaking open" },
  slam: { src: CHAPTER_SEVEN_ASSETS.scenes.stairs, alt: "Shadowed spiral staircase inside the Clock Tower" },
  climb: { src: CHAPTER_SEVEN_ASSETS.scenes.stairs, alt: "Light glowing beneath the workshop door" },
  room: { src: CHAPTER_SEVEN_ASSETS.scenes.room, alt: "The Clockmaker's candlelit workshop filled with clocks" },
  father: { src: CHAPTER_SEVEN_ASSETS.scenes.facing, alt: "The exhausted Clockmaker facing you" },
  desk: { src: CHAPTER_SEVEN_ASSETS.scenes.desk, alt: "Workbench with a portrait and cracked pocket watch" },
  portrait: { src: CHAPTER_SEVEN_ASSETS.scenes.desk, alt: "Framed portrait of the Clockmaker and his daughter" },
  watch: { src: CHAPTER_SEVEN_ASSETS.scenes.watch, alt: "Cracked pocket watch stopped at 11:47 PM" },
  road: { src: CHAPTER_SEVEN_ASSETS.scenes.memoryRoad, alt: "Memory of the snowy road with the engine still running" },
  girl: { src: CHAPTER_SEVEN_ASSETS.scenes.memoryGirl, alt: "The little girl in the red coat standing beside the road" },
  puzzle: { src: CHAPTER_SEVEN_ASSETS.scenes.mechanism, alt: "The final clock mechanism awaiting three memories" },
  restored: { src: CHAPTER_SEVEN_ASSETS.scenes.restored, alt: "The restored clock mechanism ticking again" },
  twelve: { src: CHAPTER_SEVEN_ASSETS.scenes.redManFinal, alt: "The Man in Red appearing as the twelfth bell rings" },
  choice: { src: CHAPTER_SEVEN_ASSETS.scenes.finalChoice, alt: "The final choice inside the belfry" },
  truth: { src: CHAPTER_SEVEN_ASSETS.scenes.facing, alt: "The Clockmaker preparing to take back his wish" },
  midnight: { src: CHAPTER_SEVEN_ASSETS.scenes.restored, alt: "The clock hands reaching midnight" },
  reunion: { src: CHAPTER_SEVEN_ASSETS.scenes.reunion, alt: "Father and daughter reunited as snow gently falls" },
  morning: { src: CHAPTER_SEVEN_ASSETS.scenes.morning, alt: "Dawn breaking over Christmas Town" },
  home: { src: CHAPTER_SEVEN_ASSETS.scenes.carSunrise, alt: "Your car bathed in sunrise on Christmas morning" },
  forget: { src: CHAPTER_SEVEN_ASSETS.scenes.redManFinal, alt: "The Man in Red smiling as the thirteenth bell rings" },
  reset: { src: CHAPTER_SEVEN_ASSETS.scenes.memoryRoad, alt: "The snowy road repeating as the engine fails" },
  loop: { src: CHAPTER_SEVEN_ASSETS.scenes.loopLetter, alt: "A newly written letter resting on the passenger seat" },
  chance: { src: CHAPTER_SEVEN_ASSETS.scenes.girlRoadside, alt: "The girl in red standing beside the road at 11:47 PM" },
  stop: { src: CHAPTER_SEVEN_ASSETS.scenes.passengerDoorOpen, alt: "The passenger door opening into the snow" },
  secret: { src: CHAPTER_SEVEN_ASSETS.scenes.passengerDoorOpen, alt: "One More Chance — December 24, 11:47 PM" },
  completion: { src: CHAPTER_SEVEN_ASSETS.scenes.carSunrise, alt: "Chapter 7 completion summary" },
};

const ONE_SHOT_SFX: string[] = [
  CHAPTER_SEVEN_ASSETS.audio.towerDoorOpen,
  CHAPTER_SEVEN_ASSETS.audio.towerDoorSlam,
  CHAPTER_SEVEN_ASSETS.audio.towerStairs,
  CHAPTER_SEVEN_ASSETS.audio.multipleClocks,
  CHAPTER_SEVEN_ASSETS.audio.pocketWatch,
  CHAPTER_SEVEN_ASSETS.audio.clockRestored,
  CHAPTER_SEVEN_ASSETS.audio.memoryTransition,
  CHAPTER_SEVEN_ASSETS.audio.loopReset,
  CHAPTER_SEVEN_ASSETS.audio.curseBreaking,
  CHAPTER_SEVEN_ASSETS.audio.evidencePlace,
  CHAPTER_SEVEN_ASSETS.audio.heartbeatRise,
  CHAPTER_SEVEN_ASSETS.audio.twelfthBell,
  CHAPTER_SEVEN_ASSETS.audio.thirteenthBell,
  CHAPTER_SEVEN_ASSETS.audio.engineFailure,
  CHAPTER_SEVEN_ASSETS.audio.carDoorOpen,
  CHAPTER_SEVEN_ASSETS.audio.radioStaticRise,
];

const VIEW_OBJECTIVES: Record<ChapterSevenView, string> = {
  start: "Find the Clockmaker",
  door: "Enter the clock tower",
  slam: "Climb the stairs",
  climb: "Enter the workshop",
  room: "Approach the Clockmaker",
  father: "Inspect the workbench",
  desk: "Examine the portrait or pocket watch",
  portrait: "Pick up the pocket watch",
  watch: "Touch the cracked glass",
  road: "Look out the side window",
  girl: "Return to the workshop",
  puzzle: "Restore the three memories",
  restored: "Listen for the bell",
  twelve: "Face the Man in Red",
  choice: "Make your final choice",
  truth: "Let midnight come",
  midnight: "Look toward the window",
  reunion: "Watch the sunrise",
  morning: "Step into Christmas morning",
  home: "Christmas Morning — 6:00 AM",
  forget: "Close your eyes",
  reset: "Check the passenger seat",
  loop: "The Fourteenth Christmas",
  chance: "Stop the car",
  stop: "Let her in",
  secret: "One More Chance",
  completion: "Story Complete",
};

const TIME_BADGES: Partial<Record<ChapterSevenView, string>> = {
  start: "11:59 PM · The Thirteenth Bell",
  watch: "11:47 PM · Stopped",
  midnight: "12:00 AM · December 25",
  home: "December 25 · 6:00 AM",
  loop: "The Fourteenth Christmas · The loop continues",
  chance: "December 24 · 11:47 PM",
  secret: "One More Chance · December 24, 11:47 PM",
};

const VIEW_HINTS: Partial<Record<ChapterSevenView, string>> = {
  start: "Approach the heavy tower door.",
  door: "Step inside the clock tower.",
  slam: "Climb the spiral stairs.",
  climb: "Enter the candlelit workshop.",
  room: "Approach the Clockmaker.",
  father: "Inspect his workbench.",
  desk: "Pick up the broken pocket watch.",
  watch: "Touch the cracked glass.",
  road: "Look out the side window.",
  girl: "Return to the workshop.",
  restored: "Listen for the twelfth bell.",
  twelve: "Turn back to the Clockmaker.",
  choice: "Choose your ending.",
};

export function ChapterSevenScene({
  active,
  mixer,
  audioMuted,
  initialView = "start",
  initialPlacedMemories = [],
  giftAccepted = null,
  hasLetter = false,
  hasPhotograph = false,
  evidenceCount = 0,
  discoveredEndings = [],
  playDurationMs = 0,
  onRecoverMissingEvidence,
  onProgressChange,
  onBellChange,
  onSetFlag,
  onUnlockEnding,
  onReplayFinalChapter,
  onStartNewGame,
  onCaption,
  onObjectiveChange,
  onReplayReady,
}: {
  active: boolean;
  mixer: MixerVolumes;
  audioMuted: boolean;
  initialView?: ChapterSevenView;
  initialPlacedMemories?: ChapterSevenMemoryId[];
  giftAccepted?: boolean | null;
  hasLetter?: boolean;
  hasPhotograph?: boolean;
  evidenceCount?: number;
  discoveredEndings?: string[];
  playDurationMs?: number;
  onRecoverMissingEvidence?: () => void;
  onProgressChange?: (scene: ChapterSevenView, placed: ChapterSevenMemoryId[]) => void;
  onBellChange?: (bellCount: number) => void;
  onSetFlag?: (key: string, value: boolean | string) => void;
  onUnlockEnding?: (endingId: ChapterSevenEndingId) => void;
  onReplayFinalChapter?: () => void;
  onStartNewGame?: () => void;
  onCaption: (speaker: string, text: string, accent?: string) => void;
  onObjectiveChange: (objective: string) => void;
  onReplayReady?: (fn: (() => void) | null) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [view, setView] = useState<ChapterSevenView>(initialView);
  const [placed, setPlaced] = useState<ChapterSevenMemoryId[]>(
    initialPlacedMemories,
  );
  const [activeEnding, setActiveEnding] = useState<ChapterSevenEndingId>("christmas-morning");
  const [bellBadge, setBellBadge] = useState<number | null>(
    initialView === "twelve" || initialView === "choice" ? 12 : null,
  );
  const [dialogueActive, setDialogueActive] = useState(false);
  const [hasDialogueHistory, setHasDialogueHistory] = useState(false);
  const [showInactivityHint, setShowInactivityHint] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);
  const [busyMemory, setBusyMemory] = useState(false);

  // Stable callback refs
  const onCaptionRef = useRef(onCaption);
  const onObjectiveChangeRef = useRef(onObjectiveChange);
  const onReplayReadyRef = useRef(onReplayReady);
  const onProgressChangeRef = useRef(onProgressChange);
  const onSetFlagRef = useRef(onSetFlag);
  const onUnlockEndingRef = useRef(onUnlockEnding);
  const onBellChangeRef = useRef(onBellChange);

  useEffect(() => {
    onCaptionRef.current = onCaption;
    onObjectiveChangeRef.current = onObjectiveChange;
    onReplayReadyRef.current = onReplayReady;
    onProgressChangeRef.current = onProgressChange;
    onSetFlagRef.current = onSetFlag;
    onUnlockEndingRef.current = onUnlockEnding;
    onBellChangeRef.current = onBellChange;
  });

  const audioRef = useRef<OpeningAudioController | null>(null);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(false);
  const genRef = useRef(0);
  const activeSeqRef = useRef<ChapterSevenDialogueKey[]>([]);
  const activeDialogueSrcRef = useRef<string | null>(null);
  const placedRef = useRef<ChapterSevenMemoryId[]>(placed);
  const mixerRef = useRef(mixer);
  const mutedRef = useRef(audioMuted);

  useEffect(() => {
    placedRef.current = placed;
  }, [placed]);

  useEffect(() => {
    mixerRef.current = mixer;
    mutedRef.current = audioMuted;
    audioRef.current?.setSettings(mixer, audioMuted);
  }, [mixer, audioMuted]);

  // Preload only current + immediate next scene (avoids loading all 19 images upfront)
  useEffect(() => {
    const nextMap: Partial<Record<ChapterSevenView, ChapterSevenView[]>> = {
      start: ["door"],
      door: ["slam"],
      slam: ["climb"],
      climb: ["room"],
      room: ["father"],
      father: ["desk"],
      desk: ["portrait", "watch"],
      portrait: ["watch"],
      watch: ["road"],
      road: ["girl"],
      girl: ["puzzle"],
      puzzle: ["restored"],
      restored: ["twelve"],
      twelve: ["choice"],
      choice: ["truth", "forget", "chance"],
      truth: ["midnight"],
      midnight: ["reunion"],
      reunion: ["morning"],
      morning: ["home"],
      forget: ["reset"],
      reset: ["loop"],
      chance: ["stop"],
      stop: ["secret"],
    };
    const targets = [view, ...(nextMap[view] ?? [])];
    for (const v of targets) {
      const img = new Image();
      img.src = VIEW_IMAGES[v].src;
    }
  }, [view]);

  // 8-second inactivity hint
  useEffect(() => {
    if (
      !active ||
      dialogueActive ||
      view === "puzzle" ||
      view === "completion" ||
      view === "home" ||
      view === "loop" ||
      view === "secret"
    ) {
      return;
    }
    const hideTimer = window.setTimeout(() => setShowInactivityHint(false), 0);
    const timer = window.setTimeout(() => setShowInactivityHint(true), 8000);
    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(timer);
    };
  }, [active, dialogueActive, view, interactionTick]);

  const markInteraction = useCallback(() => {
    setShowInactivityHint(false);
    setInteractionTick((t) => t + 1);
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const wait = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timersRef.current.push(id);
    });
  }, []);

  const stopOneShots = useCallback((controller: OpeningAudioController | null) => {
    if (!controller) return;
    for (const src of ONE_SHOT_SFX) controller.stop(src, 120);
  }, []);

  const stopActiveDialogue = useCallback((controller: OpeningAudioController | null) => {
    if (!controller) return;
    if (activeDialogueSrcRef.current) {
      controller.stop(activeDialogueSrcRef.current, 0);
      activeDialogueSrcRef.current = null;
    }
    controller.setDucking(1.0);
  }, []);

  const playLines = useCallback(
    async (
      controller: OpeningAudioController,
      keys: ChapterSevenDialogueKey[],
      gen: number,
      pauseMs = 500,
    ): Promise<boolean> => {
      if (keys.length === 0) return true;
      activeSeqRef.current = keys;
      setHasDialogueHistory(true);
      setDialogueActive(true);
      controller.setDucking(0.28);

      for (let i = 0; i < keys.length; i += 1) {
        if (!mountedRef.current || genRef.current !== gen) {
          stopActiveDialogue(controller);
          setDialogueActive(false);
          return false;
        }
        const key = keys[i];
        const line = CHAPTER_SEVEN_DIALOGUE_TEXT[key];
        const src = CHAPTER_SEVEN_ASSETS.dialogue[key];
        activeDialogueSrcRef.current = src;
        onCaptionRef.current(line.speaker, line.text, line.accent);
        await controller.playAndWait(src, {
          volume: 0.96,
          channel: "dialogue",
          fallbackTimeoutMs: 12_000,
        });
        activeDialogueSrcRef.current = null;
        if (!mountedRef.current || genRef.current !== gen) {
          controller.setDucking(1.0);
          setDialogueActive(false);
          return false;
        }
        if (i < keys.length - 1 && pauseMs > 0) await wait(pauseMs);
      }

      controller.setDucking(1.0);
      setDialogueActive(false);
      onCaptionRef.current("", "", "#94a3b8");
      return true;
    },
    [stopActiveDialogue, wait],
  );

  const enterNode = useCallback(
    async (next: ChapterSevenView, controller: OpeningAudioController, gen: number) => {
      const target: ChapterSevenView =
        next === "puzzle" && placedRef.current.length >= 3 ? "restored" : next;
      clearTimers();
      stopActiveDialogue(controller);
      stopOneShots(controller);
      setBusyMemory(false);
      setView(target);
      onObjectiveChangeRef.current(VIEW_OBJECTIVES[target]);
      onProgressChangeRef.current?.(target, placedRef.current);

      // Only tower-ambience & morning-ambience loop
      if (
        target === "door" ||
        target === "slam" ||
        target === "climb" ||
        target === "room" ||
        target === "father" ||
        target === "desk" ||
        target === "portrait" ||
        target === "watch" ||
        target === "puzzle" ||
        target === "restored" ||
        target === "twelve"
      ) {
        controller.stop(CHAPTER_SEVEN_ASSETS.audio.morningAmbience, 900);
        if (!controller.isPlaying(CHAPTER_SEVEN_ASSETS.audio.towerAmbience)) {
          controller.play(CHAPTER_SEVEN_ASSETS.audio.towerAmbience, {
            loop: true,
            volume: 0.26,
            channel: "ambience",
            fadeInMs: 1100,
          });
        }
      }

      switch (target) {
        case "door":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.towerDoorOpen, { loop: false, volume: 0.4, channel: "sfx" });
          await wait(500);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["door-01", "door-02"], gen, 550);
          break;
        case "slam":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.towerDoorSlam, { loop: false, volume: 0.56, channel: "sfx" });
          await wait(550);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["slam-01"], gen);
          break;
        case "climb":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.towerStairs, { loop: false, volume: 0.43, channel: "sfx" });
          break;
        case "room":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.multipleClocks, { loop: false, volume: 0.31, channel: "sfx" });
          await wait(450);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["room-01"], gen);
          break;
        case "father":
          onSetFlagRef.current?.("metClockmaker", true);
          await playLines(controller, ["father-01", "father-02", "father-03"], gen, 620);
          break;
        case "portrait":
          await playLines(controller, ["portrait-01"], gen);
          break;
        case "watch":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.pocketWatch, { loop: false, volume: 0.31, channel: "sfx" });
          await wait(450);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["watch-01"], gen);
          break;
        case "road":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.memoryTransition, { loop: false, volume: 0.38, channel: "sfx" });
          await wait(550);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["road-01"], gen);
          break;
        case "girl":
          await playLines(controller, ["girl-01", "girl-02", "girl-03"], gen, 650);
          break;
        case "puzzle":
          break;
        case "restored":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.clockRestored, { loop: false, volume: 0.34, channel: "sfx" });
          await wait(650);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["restored-01"], gen);
          break;
        case "twelve":
          setBellBadge(12);
          onBellChangeRef.current?.(12);
          controller.play(CHAPTER_SEVEN_ASSETS.audio.twelfthBell, { loop: false, volume: 0.49, channel: "sfx" });
          await wait(1100);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["twelve-01"], gen);
          break;
        case "choice":
          setBellBadge(12);
          onBellChangeRef.current?.(12);
          controller.stop(CHAPTER_SEVEN_ASSETS.audio.towerAmbience, 900);
          controller.play(CHAPTER_SEVEN_ASSETS.audio.heartbeatRise, { loop: false, volume: 0.44, channel: "sfx" });
          await wait(600);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["choice-01", "choice-02"], gen, 620);
          break;
        case "truth":
          onSetFlagRef.current?.("finalDecision", "truth");
          await playLines(controller, ["truth-01", "truth-02", "truth-03", "truth-04"], gen, 680);
          break;
        case "midnight":
          setBellBadge(13);
          onBellChangeRef.current?.(13);
          controller.play(CHAPTER_SEVEN_ASSETS.audio.thirteenthBell, { loop: false, volume: 0.5, channel: "sfx" });
          break;
        case "reunion":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.curseBreaking, { loop: false, volume: 0.38, channel: "sfx" });
          await wait(800);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["reunion-01"], gen);
          break;
        case "morning":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.morningAmbience, {
            loop: true,
            volume: 0.26,
            channel: "ambience",
            fadeInMs: 1400,
          });
          break;
        case "home":
          setActiveEnding("christmas-morning");
          onUnlockEndingRef.current?.("christmas-morning");
          controller.play(CHAPTER_SEVEN_ASSETS.audio.radioStaticRise, { loop: false, volume: 0.25, channel: "sfx" });
          await wait(500);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["home-01"], gen);
          break;
        case "forget":
          onSetFlagRef.current?.("finalDecision", "forget");
          setBellBadge(13);
          onBellChangeRef.current?.(13);
          controller.play(CHAPTER_SEVEN_ASSETS.audio.thirteenthBell, { loop: false, volume: 0.5, channel: "sfx" });
          await wait(900);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["forget-01"], gen);
          break;
        case "reset":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.loopReset, { loop: false, volume: 0.38, channel: "sfx" });
          controller.play(CHAPTER_SEVEN_ASSETS.audio.engineFailure, { loop: false, volume: 0.28, channel: "sfx" });
          break;
        case "loop":
          setActiveEnding("fourteenth-christmas");
          onUnlockEndingRef.current?.("fourteenth-christmas");
          await playLines(controller, ["loop-01"], gen);
          break;
        case "chance":
          onSetFlagRef.current?.("finalDecision", "chance");
          controller.stop(CHAPTER_SEVEN_ASSETS.audio.towerAmbience, 900);
          controller.play(CHAPTER_SEVEN_ASSETS.audio.memoryTransition, { loop: false, volume: 0.38, channel: "sfx" });
          await wait(550);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["chance-01"], gen);
          break;
        case "stop":
          controller.play(CHAPTER_SEVEN_ASSETS.audio.carDoorOpen, { loop: false, volume: 0.45, channel: "sfx" });
          await wait(600);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["stop-01"], gen);
          break;
        case "secret":
          setActiveEnding("one-more-chance");
          onUnlockEndingRef.current?.("one-more-chance");
          break;
        default:
          break;
      }
    },
    [clearTimers, playLines, stopActiveDialogue, stopOneShots, wait],
  );

  // Strict Mode safe audio lifecycle — depends ONLY on [active, initialView]
  useEffect(() => {
    if (!active) return;
    mountedRef.current = true;
    const gen = ++genRef.current;

    const controller = new OpeningAudioController();
    controller.setSettings(mixerRef.current, mutedRef.current);
    audioRef.current = controller;

    if (onReplayReadyRef.current) {
      onReplayReadyRef.current(() => {
        if (activeSeqRef.current.length > 0 && audioRef.current) {
          clearTimers();
          stopActiveDialogue(audioRef.current);
          const g = ++genRef.current;
          void playLines(audioRef.current, activeSeqRef.current, g, 500);
        }
      });
    }

    if (initialView === "start") {
      onObjectiveChangeRef.current(VIEW_OBJECTIVES.start);
    } else if (initialView !== "completion") {
      void enterNode(initialView, controller, gen);
    }

    return () => {
      mountedRef.current = false;
      genRef.current += 1;
      clearTimers();
      controller.stopAll(150);
      if (audioRef.current === controller) audioRef.current = null;
      onReplayReadyRef.current?.(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, initialView]);

  const go = (next: ChapterSevenView) => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller) return;
    const gen = ++genRef.current;
    void enterNode(next, controller, gen);
  };

  const handlePlaceMemory = async (id: ChapterSevenMemoryId) => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || busyMemory || placedRef.current.includes(id)) return;
    setBusyMemory(true);

    const nextPlaced = [...placedRef.current, id];
    setPlaced(nextPlaced);
    placedRef.current = nextPlaced;
    onProgressChangeRef.current?.("puzzle", nextPlaced);

    controller.play(CHAPTER_SEVEN_ASSETS.audio.evidencePlace, {
      loop: false,
      volume: 0.44,
      channel: "sfx",
    });

    const lineKey: ChapterSevenDialogueKey =
      id === "letter" ? "letter-01" : id === "photo" ? "photo-01" : "timepiece-01";
    const gen = ++genRef.current;
    await playLines(controller, [lineKey], gen, 350);
    setBusyMemory(false);

    if (nextPlaced.length >= 3 && mountedRef.current && genRef.current === gen) {
      await wait(450);
      if (mountedRef.current && genRef.current === gen) {
        await enterNode("restored", controller, gen);
      }
    }
  };

  const handleSkipDialogue = () => {
    markInteraction();
    genRef.current += 1;
    clearTimers();
    stopActiveDialogue(audioRef.current);
    setDialogueActive(false);
    setBusyMemory(false);
    onCaptionRef.current("", "", "#94a3b8");
  };

  const handleReplayDialogue = () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || activeSeqRef.current.length === 0) return;
    clearTimers();
    stopActiveDialogue(controller);
    const gen = ++genRef.current;
    void playLines(controller, activeSeqRef.current, gen, 500);
  };

  if (view === "completion") {
    return (
      <ChapterSevenCompletion
        endingId={activeEnding}
        restoredCount={placed.length}
        evidenceCount={evidenceCount}
        giftAccepted={giftAccepted}
        discoveredEndings={
          discoveredEndings.includes(activeEnding)
            ? discoveredEndings
            : [...discoveredEndings, activeEnding]
        }
        playDurationMs={playDurationMs}
        onReplayFinalChapter={() => {
          setPlaced([]);
          placedRef.current = [];
          setBellBadge(null);
          if (onReplayFinalChapter) {
            onReplayFinalChapter();
          } else {
            go("start");
          }
        }}
        onStartNewGame={() => onStartNewGame?.()}
      />
    );
  }

  const currentImage = VIEW_IMAGES[view];
  const timeBadge = TIME_BADGES[view];
  const hintText = showInactivityHint ? VIEW_HINTS[view] : null;
  const canTakeSecretEnding = placed.length >= 3 && giftAccepted === false;

  return (
    <div className="relative flex-1 overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.img
          key={view}
          src={currentImage.src}
          alt={currentImage.alt}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0 h-full w-full object-cover object-center select-none"
          draggable={false}
        />
      </AnimatePresence>

      {/* Subtle vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(0,0,0,0.75)_100%)]" />

      {/* Exact timestamp badge (painted dials are approximate) */}
      {timeBadge && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-20 flex justify-center px-4 sm:top-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/45 bg-black/80 px-4 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-100 backdrop-blur-md">
            <Clock className="h-3.5 w-3.5 text-amber-400" />
            {timeBadge}
          </div>
        </div>
      )}

      {/* Bell counter badge for the climax */}
      {bellBadge !== null && (
        <div className="pointer-events-none fixed right-4 top-16 z-20 sm:right-6 sm:top-[76px]">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-red-600/60 bg-black/80 px-3 py-1 font-mono text-[11px] text-red-200 backdrop-blur-md">
            <Bell className="h-3.5 w-3.5 text-red-400" />
            {bellBadge}/13
          </div>
        </div>
      )}

      {/* 8s inactivity hint */}
      <AnimatePresence>
        {hintText && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4 sm:bottom-28"
          >
            <div className="rounded-full border border-amber-500/45 bg-black/80 px-4 py-1.5 text-[11px] text-amber-100 shadow-lg backdrop-blur-md">
              {hintText}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Replay / Skip controls */}
      {(dialogueActive || hasDialogueHistory) && (
        <div className="fixed right-3.5 bottom-24 z-30 flex items-center gap-1.5 sm:right-6 sm:bottom-6">
          <button
            type="button"
            onClick={handleReplayDialogue}
            title="Replay last dialogue"
            aria-label="Replay last dialogue"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700/80 bg-black/75 text-zinc-200 backdrop-blur-md hover:border-amber-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          {dialogueActive && (
            <button
              type="button"
              onClick={handleSkipDialogue}
              title="Skip dialogue"
              aria-label="Skip dialogue"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-zinc-700/80 bg-black/75 px-3 text-[11px] text-zinc-200 backdrop-blur-md hover:border-amber-400"
            >
              <SkipForward className="h-3 w-3" />
              Skip
            </button>
          )}
        </div>
      )}

      {/* Scene Hotspots & Choices */}
      {view === "start" && <Hotspot x="50%" y="58%" label="Approach the door" icon={<DoorOpen className="h-4 w-4 text-amber-300" />} onClick={() => go("door")} />}
      {view === "door" && <Hotspot x="50%" y="58%" label="Step inside" icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />} onClick={() => go("slam")} />}
      {view === "slam" && <Hotspot x="50%" y="56%" label="Climb the stairs" icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />} onClick={() => go("climb")} />}
      {view === "climb" && <Hotspot x="50%" y="48%" label="Enter the workshop" icon={<DoorOpen className="h-4 w-4 text-amber-300" />} onClick={() => go("room")} />}
      {view === "room" && <Hotspot x="50%" y="56%" label="Approach the Clockmaker" icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />} onClick={() => go("father")} />}
      {view === "father" && <Hotspot x="50%" y="62%" label="Inspect the desk" icon={<Eye className="h-4 w-4 text-amber-300" />} onClick={() => go("desk")} />}
      {view === "desk" && (
        <div className="absolute inset-x-0 bottom-32 z-20 flex flex-wrap justify-center gap-3 px-4 sm:bottom-36">
          <ActionBtn label="Examine the portrait" icon={<Camera className="h-4 w-4 text-sky-300" />} onClick={() => go("portrait")} />
          <ActionBtn label="Pick up the watch" icon={<Clock className="h-4 w-4 text-amber-300" />} onClick={() => go("watch")} />
        </div>
      )}
      {view === "portrait" && <Hotspot x="50%" y="60%" label="Pick up the watch" icon={<Clock className="h-4 w-4 text-amber-300" />} onClick={() => go("watch")} />}
      {view === "watch" && <Hotspot x="50%" y="56%" label="Touch the cracked glass" icon={<Sparkles className="h-4 w-4 text-amber-300" />} onClick={() => go("road")} />}
      {view === "road" && <Hotspot x="50%" y="56%" label="Look out the side window" icon={<Eye className="h-4 w-4 text-amber-300" />} onClick={() => go("girl")} />}
      {view === "girl" && <Hotspot x="50%" y="62%" label="Return to the workshop" icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />} onClick={() => go("puzzle")} />}

      {view === "puzzle" && (
        <MemoryRestorationPuzzle
          placed={placed}
          disabled={busyMemory}
          onPlace={handlePlaceMemory}
          missingLetter={!hasLetter}
          missingPhoto={!hasPhotograph}
          onRecoverMissing={onRecoverMissingEvidence}
        />
      )}

      {view === "restored" && <Hotspot x="50%" y="58%" label="Listen for the bell" icon={<Bell className="h-4 w-4 text-amber-300" />} onClick={() => go("twelve")} />}
      {view === "twelve" && <Hotspot x="50%" y="60%" label="Turn to the Clockmaker" icon={<ArrowUpRight className="h-4 w-4 text-red-300" />} onClick={() => go("choice")} />}

      {view === "choice" && (
        <div className="absolute inset-x-0 bottom-32 z-20 flex flex-wrap justify-center gap-3 px-4 sm:bottom-36">
          <ActionBtn label="Tell him the truth" icon={<Heart className="h-4 w-4 text-emerald-300" />} tone="safe" onClick={() => go("truth")} />
          <ActionBtn label="Accept the offer" icon={<Sparkles className="h-4 w-4 text-red-300" />} tone="danger" onClick={() => go("forget")} />
          {canTakeSecretEnding && (
            <ActionBtn label="Return to the road" icon={<Car className="h-4 w-4 text-sky-300" />} tone="secret" onClick={() => go("chance")} />
          )}
        </div>
      )}

      {view === "truth" && <Hotspot x="50%" y="62%" label="Let midnight come" icon={<Bell className="h-4 w-4 text-amber-300" />} onClick={() => go("midnight")} />}
      {view === "midnight" && <Hotspot x="50%" y="58%" label="Look toward the window" icon={<Sun className="h-4 w-4 text-amber-300" />} onClick={() => go("reunion")} />}
      {view === "reunion" && <Hotspot x="50%" y="62%" label="Watch the sunrise" icon={<Sun className="h-4 w-4 text-amber-300" />} onClick={() => go("morning")} />}
      {view === "morning" && <Hotspot x="50%" y="58%" label="Wake up" icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />} onClick={() => go("home")} />}
      {view === "home" && <Hotspot x="50%" y="64%" label="View ending summary" icon={<Sparkles className="h-4 w-4 text-amber-300" />} onClick={() => go("completion")} />}

      {view === "forget" && <Hotspot x="50%" y="60%" label="Close your eyes" icon={<Eye className="h-4 w-4 text-red-300" />} onClick={() => go("reset")} />}
      {view === "reset" && <Hotspot x="50%" y="60%" label="Check the passenger seat" icon={<ArrowUpRight className="h-4 w-4 text-red-300" />} onClick={() => go("loop")} />}
      {view === "loop" && <Hotspot x="50%" y="64%" label="View ending summary" icon={<Sparkles className="h-4 w-4 text-red-300" />} onClick={() => go("completion")} />}

      {view === "chance" && <Hotspot x="50%" y="60%" label="Stop the car" icon={<Car className="h-4 w-4 text-sky-300" />} onClick={() => go("stop")} />}
      {view === "stop" && <Hotspot x="50%" y="60%" label="Let her in" icon={<Heart className="h-4 w-4 text-pink-300" />} onClick={() => go("secret")} />}
      {view === "secret" && <Hotspot x="50%" y="64%" label="View ending summary" icon={<Sparkles className="h-4 w-4 text-sky-300" />} onClick={() => go("completion")} />}
    </div>
  );
}

function Hotspot({
  x,
  y,
  label,
  icon,
  onClick,
}: {
  x: string;
  y: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ left: x, top: y }}
      className="group absolute z-20 inline-flex min-h-[44px] -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center gap-2 rounded-full border border-amber-400/75 bg-black/78 px-4 py-2 text-xs font-medium text-zinc-50 shadow-[0_0_24px_rgba(0,0,0,0.7)] backdrop-blur-md transition hover:scale-105 hover:border-amber-200 hover:bg-amber-950/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20">
        {icon}
      </span>
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

function ActionBtn({
  label,
  icon,
  onClick,
  tone = "neutral",
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  tone?: "neutral" | "danger" | "safe" | "secret";
}) {
  const borderClass =
    tone === "danger"
      ? "border-red-500/75 hover:border-red-200 hover:bg-red-950/70"
      : tone === "safe"
        ? "border-emerald-500/75 hover:border-emerald-200 hover:bg-emerald-950/70"
        : tone === "secret"
          ? "border-sky-500/75 hover:border-sky-200 hover:bg-sky-950/70"
          : "border-amber-400/75 hover:border-amber-200 hover:bg-amber-950/70";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border bg-black/82 px-4 py-2 text-xs font-medium text-zinc-50 shadow-xl backdrop-blur-md transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${borderClass}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
