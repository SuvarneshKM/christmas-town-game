"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Camera,
  Eye,
  Footprints,
  Gift,
  Hand,
  Lightbulb,
  Mail,
  MessageSquareWarning,
  Mic,
  RotateCcw,
  ShieldX,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { RedManChatModal } from "./RedManChatModal";
import type { MixerVolumes } from "@/lib/audio/config";
import { OpeningAudioController } from "@/lib/audio/openingCues";
import {
  CHAPTER_SIX_ASSETS,
  CHAPTER_SIX_DIALOGUE_TEXT,
  type ChapterSixView,
} from "@/lib/audio/chapterSixCues";

const VIEW_IMAGES: Record<ChapterSixView, { src: string; alt: string }> = {
  arrival: { src: CHAPTER_SIX_ASSETS.scenes.entrance, alt: "Dark entrance to the abandoned Christmas market" },
  lights: { src: CHAPTER_SIX_ASSETS.scenes.lightsOn, alt: "Market string lights flickering on over snow-dusted stalls" },
  steps: { src: CHAPTER_SIX_ASSETS.scenes.redManDistant, alt: "A distant figure in a red coat standing down the snowy aisle" },
  talk: { src: CHAPTER_SIX_ASSETS.scenes.redManFacing, alt: "The Man in Red smiling calmly beneath the market lights" },
  offer: { src: CHAPTER_SIX_ASSETS.scenes.giftOffered, alt: "A wrapped gift placed on the wooden stall counter" },
  open: { src: CHAPTER_SIX_ASSETS.scenes.giftOpened, alt: "Opened gift box revealing a silver car key" },
  memory: { src: CHAPTER_SIX_ASSETS.scenes.giftOpened, alt: "Distorting false memory triggered by the silver car key" },
  refuse: { src: CHAPTER_SIX_ASSETS.scenes.redManFacing, alt: "The Man in Red amused by your refusal" },
  claim: { src: CHAPTER_SIX_ASSETS.scenes.redManFacing, alt: "The Man in Red claiming the clockmaker's daughter came home" },
  photo: { src: CHAPTER_SIX_ASSETS.scenes.redManFacing, alt: "Confronting the Man in Red with the photograph" },
  letter: { src: CHAPTER_SIX_ASSETS.scenes.redManFacing, alt: "Confronting the Man in Red with your forgotten letter" },
  doubt: { src: CHAPTER_SIX_ASSETS.scenes.redManFacing, alt: "Directly challenging the Man in Red's story" },
  fork: { src: CHAPTER_SIX_ASSETS.scenes.blackout, alt: "Market plunged into sudden blackout with a faint distant light" },
  trap: { src: CHAPTER_SIX_ASSETS.scenes.falsePath, alt: "Empty creaking market stall hiding the stranger's whisper" },
  prints: { src: CHAPTER_SIX_ASSETS.scenes.footprints, alt: "Fresh boot prints in the snow leading away from the market" },
  run: { src: CHAPTER_SIX_ASSETS.scenes.footprints, alt: "Running along the footprints into the fog" },
  tower: { src: CHAPTER_SIX_ASSETS.scenes.clockTower, alt: "The Clock Tower emerging through the freezing fog" },
  chapter_7_title: { src: CHAPTER_SIX_ASSETS.scenes.clockTower, alt: "Chapter 7 transition toward the Clock Tower" },
};

const ONE_SHOT_SFX: string[] = [
  CHAPTER_SIX_ASSETS.audio.electricLightFlicker,
  CHAPTER_SIX_ASSETS.audio.lightsPowerOff,
  CHAPTER_SIX_ASSETS.audio.distantFootsteps,
  CHAPTER_SIX_ASSETS.audio.snowRunning,
  CHAPTER_SIX_ASSETS.audio.giftPlace,
  CHAPTER_SIX_ASSETS.audio.giftUnwrap,
  CHAPTER_SIX_ASSETS.audio.memoryDistortion,
  CHAPTER_SIX_ASSETS.audio.woodStallCreak,
  CHAPTER_SIX_ASSETS.audio.distantClockBell,
];

const VIEW_OBJECTIVES: Record<ChapterSixView, string> = {
  arrival: "Explore the abandoned market",
  lights: "Investigate the lights",
  steps: "Approach the stranger",
  talk: "Speak with the Man in Red",
  offer: "Decide whether to open the gift",
  open: "Inspect the car key",
  memory: "Steady yourself",
  refuse: "Question the Man in Red",
  claim: "Challenge his story",
  photo: "Step away from the stranger",
  letter: "Step away from the stranger",
  doubt: "Step away from the stranger",
  fork: "Find a way out of the dark",
  trap: "Find the real way out",
  prints: "Follow the footprints",
  run: "Escape through the snow",
  tower: "Reach the clockmaker",
  chapter_7_title: "Chapter 7 — Coming Soon",
};

const VIEW_HINTS: Partial<Record<ChapterSixView, string>> = {
  arrival: "Click \"Enter the market\" to step inside.",
  lights: "Look down the lit aisle ahead.",
  steps: "Approach the figure in red.",
  talk: "Look closely at his hands.",
  offer: "Choose to open or refuse the gift.",
  open: "Touch the key to see what happens.",
  memory: "Let go of the key.",
  refuse: "Question his claim about the girl.",
  claim: "Use your evidence or challenge his story.",
  photo: "Step away while you can.",
  letter: "Step away while you can.",
  doubt: "Step away while you can.",
  fork: "Follow the light or inspect the snow.",
  trap: "Look down at your feet.",
  prints: "Follow your own boot prints.",
  run: "Look up through the fog.",
  tower: "Head toward the clock tower.",
};

type DialogueKey = keyof typeof CHAPTER_SIX_ASSETS.dialogue;

export function ChapterSixScene({
  active,
  mixer,
  audioMuted,
  initialView = "arrival",
  onViewChange,
  hasLetter = false,
  hasPhotograph = false,
  onSetFlag,
  onAddDreadOnce,
  onCaption,
  onObjectiveChange,
  onReplayReady,
  onChapterComplete,
}: {
  active: boolean;
  mixer: MixerVolumes;
  audioMuted: boolean;
  initialView?: ChapterSixView;
  onViewChange?: (view: ChapterSixView, objective?: string) => void;
  hasLetter?: boolean;
  hasPhotograph?: boolean;
  onSetFlag?: (key: string, value: boolean | string) => void;
  onAddDreadOnce?: (flagKey: string, delta: number) => void;
  onCaption: (speaker: string, text: string, accent?: string) => void;
  onObjectiveChange: (objective: string) => void;
  onReplayReady?: (fn: (() => void) | null) => void;
  onChapterComplete?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [view, setView] = useState<ChapterSixView>(initialView);
  const [busy, setBusy] = useState(false);
  const [dialogueActive, setDialogueActive] = useState(false);
  const [hasDialogueHistory, setHasDialogueHistory] = useState(false);
  const [showInactivityHint, setShowInactivityHint] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);
  const [showFalseMemoryFlash, setShowFalseMemoryFlash] = useState(false);
  const [marketEntered, setMarketEntered] = useState(initialView !== "arrival");
  const [chatOpen, setChatOpen] = useState(false);

  // Stable callback refs so parent rerenders NEVER tear down audio or timers
  const onSetFlagRef = useRef(onSetFlag);
  const onAddDreadOnceRef = useRef(onAddDreadOnce);
  const onCaptionRef = useRef(onCaption);
  const onObjectiveChangeRef = useRef(onObjectiveChange);
  const onReplayReadyRef = useRef(onReplayReady);
  const onChapterCompleteRef = useRef(onChapterComplete);
  const onViewChangeRef = useRef(onViewChange);

  useEffect(() => {
    onSetFlagRef.current = onSetFlag;
    onAddDreadOnceRef.current = onAddDreadOnce;
    onCaptionRef.current = onCaption;
    onObjectiveChangeRef.current = onObjectiveChange;
    onReplayReadyRef.current = onReplayReady;
    onChapterCompleteRef.current = onChapterComplete;
    onViewChangeRef.current = onViewChange;
  });

  useEffect(() => {
    onViewChangeRef.current?.(view, VIEW_OBJECTIVES[view]);
  }, [view]);

  const audioRef = useRef<OpeningAudioController | null>(null);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(false);
  const genRef = useRef(0);
  const activeSequenceRef = useRef<DialogueKey[]>([]);
  const activeDialogueSrcRef = useRef<string | null>(null);
  const mixerRef = useRef(mixer);
  const mutedRef = useRef(audioMuted);

  useEffect(() => {
    mixerRef.current = mixer;
    mutedRef.current = audioMuted;
    audioRef.current?.setSettings(mixer, audioMuted);
  }, [mixer, audioMuted]);

  // Preload only current + immediate next scene instead of the entire chapter
  useEffect(() => {
    const nextMap: Partial<Record<ChapterSixView, ChapterSixView[]>> = {
      arrival: ["lights"],
      lights: ["steps"],
      steps: ["talk"],
      talk: ["offer"],
      offer: ["open", "refuse"],
      open: ["memory"],
      memory: ["claim"],
      refuse: ["claim"],
      claim: ["photo", "letter", "doubt"],
      photo: ["fork"],
      letter: ["fork"],
      doubt: ["fork"],
      fork: ["trap", "prints"],
      trap: ["prints"],
      prints: ["run"],
      run: ["tower"],
    };
    const targets = [view, ...(nextMap[view] ?? [])];
    for (const v of targets) {
      const img = new Image();
      img.src = VIEW_IMAGES[v].src;
    }
    if (view === "open" || view === "memory") {
      const car = new Image();
      car.src = CHAPTER_SIX_ASSETS.scenes.falseMemoryCar;
    }
  }, [view]);

  // 8-second inactivity hint
  useEffect(() => {
    if (!active || busy || dialogueActive || view === "chapter_7_title") return;
    const hideTimer = window.setTimeout(() => setShowInactivityHint(false), 0);
    const timer = window.setTimeout(() => setShowInactivityHint(true), 8000);
    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(timer);
    };
  }, [active, busy, dialogueActive, view, interactionTick]);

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
    for (const src of ONE_SHOT_SFX) {
      controller.stop(src, 120);
    }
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
      keys: DialogueKey[],
      gen: number,
      pauseMs = 460,
    ): Promise<boolean> => {
      if (keys.length === 0) return true;
      activeSequenceRef.current = keys;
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
        const line = CHAPTER_SIX_DIALOGUE_TEXT[key];
        const src = CHAPTER_SIX_ASSETS.dialogue[key];
        activeDialogueSrcRef.current = src;
        onCaptionRef.current(line.speaker, line.text, line.accent);

        await controller.playAndWait(src, {
          volume: 0.96,
          channel: "dialogue",
          fallbackTimeoutMs: 11_000,
        });
        activeDialogueSrcRef.current = null;

        if (!mountedRef.current || genRef.current !== gen) {
          controller.setDucking(1.0);
          setDialogueActive(false);
          return false;
        }
        if (i < keys.length - 1 && pauseMs > 0) {
          await wait(pauseMs);
        }
      }

      controller.setDucking(1.0);
      setDialogueActive(false);
      onCaptionRef.current("", "", "#94a3b8");
      return true;
    },
    [stopActiveDialogue, wait],
  );

  const enterNode = useCallback(
    async (next: ChapterSixView, controller: OpeningAudioController, gen: number) => {
      clearTimers();
      stopActiveDialogue(controller);
      stopOneShots(controller);
      setShowFalseMemoryFlash(false);
      setView(next);
      onObjectiveChangeRef.current(VIEW_OBJECTIVES[next]);
      setBusy(false);

      // Start looping market ambience once user is inside the market
      if (next !== "arrival" && next !== "chapter_7_title") {
        setMarketEntered(true);
        if (!controller.isPlaying(CHAPTER_SIX_ASSETS.audio.marketAmbience)) {
          controller.play(CHAPTER_SIX_ASSETS.audio.marketAmbience, {
            loop: true,
            volume: 0.26,
            channel: "ambience",
            fadeInMs: 1200,
          });
        }
      }

      switch (next) {
        case "lights":
          controller.play(CHAPTER_SIX_ASSETS.audio.electricLightFlicker, {
            loop: false,
            volume: 0.41,
            channel: "sfx",
          });
          await wait(350);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["arrival"], gen);
          break;
        case "steps":
          controller.play(CHAPTER_SIX_ASSETS.audio.distantFootsteps, {
            loop: false,
            volume: 0.35,
            channel: "sfx",
          });
          await wait(500);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["steps"], gen);
          break;
        case "talk":
          onSetFlagRef.current?.("metManInRed", true);
          await playLines(controller, ["welcome", "question", "wish"], gen, 520);
          break;
        case "offer":
          controller.play(CHAPTER_SIX_ASSETS.audio.giftPlace, {
            loop: false,
            volume: 0.48,
            channel: "sfx",
          });
          await wait(350);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["offer", "warning"], gen, 620);
          break;
        case "open":
          onSetFlagRef.current?.("giftAccepted", true);
          onAddDreadOnceRef.current?.("ch6_gift_dread", 15);
          controller.play(CHAPTER_SIX_ASSETS.audio.giftUnwrap, {
            loop: false,
            volume: 0.47,
            channel: "sfx",
          });
          await wait(500);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["accept"], gen);
          break;
        case "memory":
          onSetFlagRef.current?.("experiencedFalseMemory", true);
          controller.play(CHAPTER_SIX_ASSETS.audio.memoryDistortion, {
            loop: false,
            volume: 0.31,
            channel: "sfx",
          });
          setShowFalseMemoryFlash(true);
          window.setTimeout(() => {
            if (mountedRef.current) setShowFalseMemoryFlash(false);
          }, 1800);
          await playLines(controller, ["memory"], gen);
          break;
        case "refuse":
          onSetFlagRef.current?.("giftAccepted", false);
          await playLines(controller, ["refuse", "response"], gen, 650);
          break;
        case "claim":
          await playLines(controller, ["lie"], gen);
          break;
        case "photo":
          onSetFlagRef.current?.("evidenceUsedAgainstRedMan", "photograph");
          await playLines(controller, ["photo", "answer"], gen, 580);
          break;
        case "letter":
          onSetFlagRef.current?.("evidenceUsedAgainstRedMan", "letter");
          await playLines(controller, ["letter", "answer"], gen, 580);
          break;
        case "doubt":
          onSetFlagRef.current?.("evidenceUsedAgainstRedMan", "none");
          await playLines(controller, ["doubt", "answer"], gen, 580);
          break;
        case "fork":
          controller.play(CHAPTER_SIX_ASSETS.audio.lightsPowerOff, {
            loop: false,
            volume: 0.41,
            channel: "sfx",
          });
          await wait(500);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["call"], gen);
          break;
        case "trap":
          onSetFlagRef.current?.("followedFalsePath", true);
          controller.play(CHAPTER_SIX_ASSETS.audio.woodStallCreak, {
            loop: false,
            volume: 0.27,
            channel: "sfx",
          });
          await wait(450);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["back"], gen);
          break;
        case "prints":
          await playLines(controller, ["prints"], gen);
          break;
        case "run":
          controller.play(CHAPTER_SIX_ASSETS.audio.snowRunning, {
            loop: false,
            volume: 0.51,
            channel: "sfx",
          });
          break;
        case "tower":
          onSetFlagRef.current?.("escapedMarket", true);
          controller.stop(CHAPTER_SIX_ASSETS.audio.marketAmbience, 2000);
          controller.play(CHAPTER_SIX_ASSETS.audio.distantClockBell, {
            loop: false,
            volume: 0.39,
            channel: "sfx",
          });
          await wait(700);
          if (!mountedRef.current || genRef.current !== gen) return;
          await playLines(controller, ["tower", "end"], gen, 650);
          break;
        case "chapter_7_title":
          controller.stop(CHAPTER_SIX_ASSETS.audio.marketAmbience, 1200);
          onSetFlagRef.current?.("chapter06Complete", true);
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
        if (activeSequenceRef.current.length > 0 && audioRef.current) {
          clearTimers();
          stopActiveDialogue(audioRef.current);
          const g = ++genRef.current;
          void playLines(audioRef.current, activeSequenceRef.current, g, 460);
        }
      });
    }

    if (initialView === "arrival") {
      onObjectiveChangeRef.current(VIEW_OBJECTIVES.arrival);
    } else {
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

  const go = (next: ChapterSixView) => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller) return;
    const gen = ++genRef.current;
    void enterNode(next, controller, gen);
  };

  const handleSkipDialogue = () => {
    markInteraction();
    genRef.current += 1;
    clearTimers();
    stopActiveDialogue(audioRef.current);
    setDialogueActive(false);
    setBusy(false);
    onCaptionRef.current("", "", "#94a3b8");
  };

  const handleReplayDialogue = () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || activeSequenceRef.current.length === 0) return;
    clearTimers();
    stopActiveDialogue(controller);
    const gen = ++genRef.current;
    void playLines(controller, activeSequenceRef.current, gen, 460);
  };

  const currentImage = VIEW_IMAGES[view];
  const hintText = showInactivityHint ? VIEW_HINTS[view] : null;

  if (view === "chapter_7_title") {
    return (
      <div className="relative flex flex-1 flex-col items-center justify-center bg-black px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-md space-y-4"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-red-400">
            Chapter 6 Complete
          </p>
          <h2 className="font-serif text-4xl text-zinc-50 sm:text-5xl">
            Chapter 7
          </h2>
          <p className="text-sm text-zinc-400">
            The Clock Tower looms through the fog. Reach the clockmaker before the thirteenth bell.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => onChapterCompleteRef.current?.()}
              className="rounded-full border border-red-500/70 bg-red-950/50 px-5 py-2 text-xs font-medium text-red-100 hover:bg-red-900/60"
            >
              Continue Story
            </button>
            <button
              type="button"
              onClick={() => go("tower")}
              className="rounded-full border border-zinc-700 bg-zinc-900/70 px-5 py-2 text-xs text-zinc-200 hover:border-zinc-500"
            >
              Back to Tower
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.img
          key={`${view}-${marketEntered ? "in" : "out"}`}
          src={currentImage.src}
          alt={currentImage.alt}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : view === "memory"
                ? { opacity: 1, scale: 1.06, filter: "contrast(1.18) saturate(0.55)" }
                : { opacity: 1, scale: 1, filter: "contrast(1) saturate(1)" }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75 }}
          className="absolute inset-0 h-full w-full object-cover object-center select-none"
          draggable={false}
        />
      </AnimatePresence>

      {/* Brief distorted false-memory flash reusing Chapter 1 car imagery */}
      <AnimatePresence>
        {showFalseMemoryFlash && (
          <motion.img
            src={CHAPTER_SIX_ASSETS.scenes.falseMemoryCar}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: prefersReducedMotion ? 0.35 : [0, 0.55, 0.15, 0.45, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.7 }}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full object-cover grayscale contrast-125 mix-blend-screen"
          />
        )}
      </AnimatePresence>

      {/* Subtle cinematic vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_36%,rgba(0,0,0,0.78)_100%)]" />

      {/* Subtle 8s inactivity hint */}
      <AnimatePresence>
        {hintText && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4 sm:bottom-28"
          >
            <div className="rounded-full border border-red-500/45 bg-black/80 px-4 py-1.5 text-[11px] text-red-100/95 shadow-lg backdrop-blur-md">
              {hintText}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue replay / skip controls */}
      {(dialogueActive || hasDialogueHistory) && (
        <div className="fixed right-3.5 bottom-24 z-30 flex items-center gap-1.5 sm:right-6 sm:bottom-6">
          <button
            type="button"
            onClick={handleReplayDialogue}
            title="Replay last dialogue"
            aria-label="Replay last dialogue"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700/80 bg-black/75 text-zinc-200 backdrop-blur-md hover:border-red-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          {dialogueActive && (
            <button
              type="button"
              onClick={handleSkipDialogue}
              title="Skip dialogue"
              aria-label="Skip dialogue"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-zinc-700/80 bg-black/75 px-3 text-[11px] text-zinc-200 backdrop-blur-md hover:border-red-400"
            >
              <SkipForward className="h-3 w-3" />
              Skip
            </button>
          )}
        </div>
      )}

      {/* Scene interactions — always visible even if audio fails or is muted */}
      {view === "arrival" && (
        <Hotspot x="50%" y="58%" label="Enter the market" icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />} onClick={() => go("lights")} />
      )}
      {view === "lights" && (
        <Hotspot x="50%" y="54%" label="Look down the aisle" icon={<Eye className="h-4 w-4 text-amber-300" />} onClick={() => go("steps")} />
      )}
      {view === "steps" && (
        <Hotspot x="50%" y="52%" label="Approach the stranger" icon={<ArrowUpRight className="h-4 w-4 text-red-300" />} onClick={() => go("talk")} />
      )}
      {view === "talk" && (
        <div className="absolute inset-x-0 bottom-32 z-20 flex flex-wrap items-center justify-center gap-3 px-4 sm:bottom-36">
          <ActionButton label="Look at his hands" icon={<Hand className="h-4 w-4 text-amber-300" />} onClick={() => go("offer")} />
          <ActionButton label="Speak to him" icon={<Mic className="h-4 w-4 text-red-300" />} tone="danger" onClick={() => setChatOpen(true)} />
        </div>
      )}
      {view === "offer" && (
        <div className="absolute inset-x-0 bottom-32 z-20 flex flex-wrap items-center justify-center gap-3 px-4 sm:bottom-36">
          <ActionButton label="Open the gift" icon={<Gift className="h-4 w-4 text-amber-300" />} tone="danger" onClick={() => go("open")} />
          <ActionButton label="Refuse the gift" icon={<ShieldX className="h-4 w-4 text-emerald-300" />} tone="safe" onClick={() => go("refuse")} />
        </div>
      )}
      {view === "open" && (
        <Hotspot x="50%" y="56%" label="Touch the key" icon={<Sparkles className="h-4 w-4 text-amber-300" />} onClick={() => go("memory")} />
      )}
      {view === "memory" && (
        <Hotspot x="50%" y="60%" label="Let go" icon={<ArrowUpRight className="h-4 w-4 text-red-300" />} onClick={() => go("claim")} />
      )}
      {view === "refuse" && (
        <Hotspot x="50%" y="60%" label="Question him" icon={<MessageSquareWarning className="h-4 w-4 text-amber-300" />} onClick={() => go("claim")} />
      )}
      {view === "claim" && (
        <div className="absolute inset-x-0 bottom-32 z-20 flex flex-wrap items-center justify-center gap-2.5 px-4 sm:bottom-36">
          {hasPhotograph && (
            <ActionButton label="Show the photograph" icon={<Camera className="h-4 w-4 text-sky-300" />} onClick={() => go("photo")} />
          )}
          {hasLetter && (
            <ActionButton label="Read the letter" icon={<Mail className="h-4 w-4 text-amber-300" />} onClick={() => go("letter")} />
          )}
          <ActionButton label="Challenge his story" icon={<MessageSquareWarning className="h-4 w-4 text-red-300" />} tone="danger" onClick={() => go("doubt")} />
        </div>
      )}
      {(view === "photo" || view === "letter" || view === "doubt") && (
        <Hotspot x="50%" y="62%" label="Step away" icon={<ArrowUpRight className="h-4 w-4 text-red-300" />} onClick={() => go("fork")} />
      )}
      {view === "fork" && (
        <div className="absolute inset-x-0 bottom-32 z-20 flex flex-wrap items-center justify-center gap-3 px-4 sm:bottom-36">
          <ActionButton label="Follow the light" icon={<Lightbulb className="h-4 w-4 text-amber-300" />} tone="danger" onClick={() => go("trap")} />
          <ActionButton label="Inspect the snow" icon={<Footprints className="h-4 w-4 text-sky-300" />} tone="safe" onClick={() => go("prints")} />
        </div>
      )}
      {view === "trap" && (
        <Hotspot x="50%" y="64%" label="Look down at your feet" icon={<Footprints className="h-4 w-4 text-sky-300" />} onClick={() => go("prints")} />
      )}
      {view === "prints" && (
        <Hotspot x="50%" y="60%" label="Follow the prints" icon={<Footprints className="h-4 w-4 text-sky-300" />} onClick={() => go("run")} />
      )}
      {view === "run" && (
        <Hotspot x="50%" y="48%" label="Look up" icon={<Eye className="h-4 w-4 text-amber-300" />} onClick={() => go("tower")} />
      )}
      {view === "tower" && (
        <Hotspot x="50%" y="62%" label="Go to the clock tower" icon={<ArrowUpRight className="h-4 w-4 text-red-300" />} onClick={() => go("chapter_7_title")} />
      )}

      <RedManChatModal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        audioMuted={audioMuted}
        hasLetter={hasLetter}
        hasPhotograph={hasPhotograph}
      />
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
      className="group absolute z-20 inline-flex min-h-[44px] -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center gap-2 rounded-full border border-red-400/75 bg-black/78 px-4 py-2 text-xs font-medium text-zinc-50 shadow-[0_0_24px_rgba(0,0,0,0.7)] backdrop-blur-md transition hover:scale-105 hover:border-red-200 hover:bg-red-950/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/20">
        {icon}
      </span>
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

function ActionButton({
  label,
  icon,
  onClick,
  tone = "neutral",
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  tone?: "neutral" | "danger" | "safe";
}) {
  const borderClass =
    tone === "danger"
      ? "border-red-500/75 hover:border-red-200 hover:bg-red-950/70"
      : tone === "safe"
        ? "border-emerald-500/75 hover:border-emerald-200 hover:bg-emerald-950/70"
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
