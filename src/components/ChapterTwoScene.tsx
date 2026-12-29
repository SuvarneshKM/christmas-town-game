"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Clock,
  DoorOpen,
  Gift,
  RotateCcw,
  Trees,
} from "lucide-react";
import type { MixerVolumes } from "@/lib/audio/config";
import { OpeningAudioController } from "@/lib/audio/openingCues";
import {
  CHAPTER_TWO_ASSETS,
  CHAPTER_TWO_DIALOGUE_SUBTITLES,
  type ChapterTwoView,
} from "@/lib/audio/chapterTwoCues";
import { PLAYER_GIFT_TAG } from "@/data/player";

export interface ChapterTwoTelemetry {
  tracks: { src: string; channel: string; volume: number; loop: boolean }[];
  errors: string[];
  duckFactor: number;
  activeDialogue: string | null;
}

const MUSIC_VOLUME_BY_VIEW: Record<ChapterTwoView, number> = {
  square: 0.24,
  tree: 0.52,
  present: 0.42,
  clock: 0.14,
  toy_shop: 0.16,
  woman: 0.12,
  chapter_3_title: 0,
};

const VIEW_IMAGES: Record<ChapterTwoView, { src: string; alt: string }> = {
  square: {
    src: CHAPTER_TWO_ASSETS.scenes.townSquareWide,
    alt: "Christmas Town square bathed in warm lantern light and falling snow",
  },
  tree: {
    src: CHAPTER_TWO_ASSETS.scenes.christmasTree,
    alt: "Towering snow-dusted Christmas tree in the town square",
  },
  present: {
    src: CHAPTER_TWO_ASSETS.scenes.mysteriousPresent,
    alt: "Mysterious wrapped gift with a blank kraft tag beneath the tree",
  },
  clock: {
    src: CHAPTER_TWO_ASSETS.scenes.clock1147,
    alt: "Town square clock tower stopped at 11:47 PM",
  },
  toy_shop: {
    src: CHAPTER_TWO_ASSETS.scenes.toyShopExterior,
    alt: "Warmly lit exterior of the Toy Shop with an empty wooden doorway",
  },
  woman: {
    src: CHAPTER_TWO_ASSETS.scenes.toyShopWoman,
    alt: "A woman standing in the glowing doorway of the Toy Shop",
  },
  chapter_3_title: {
    src: CHAPTER_TWO_ASSETS.scenes.toyShopExterior,
    alt: "Darkened doorway leading inside to the Toymaker",
  },
};

export function ChapterTwoScene({
  active,
  mixer,
  audioMuted,
  playerName,
  initialView = "square",
  onDiscoverEvidence,
  onCaption,
  onObjectiveChange,
  onReplayReady,
  onReplayConversationReady,
  onTelemetry,
  onChapterComplete,
}: {
  active: boolean;
  mixer: MixerVolumes;
  audioMuted: boolean;
  playerName?: string;
  initialView?: ChapterTwoView;
  onDiscoverEvidence: (evidenceId: string) => void;
  onCaption: (speaker: string, text: string, accent?: string) => void;
  onObjectiveChange: (objective: string) => void;
  onReplayReady?: (fn: (() => void) | null) => void;
  onReplayConversationReady?: (fn: (() => void) | null) => void;
  onTelemetry?: (snap: ChapterTwoTelemetry) => void;
  onChapterComplete?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [view, setView] = useState<ChapterTwoView>(initialView);
  const [womanDone, setWomanDone] = useState(false);
  const [doorLocked, setDoorLocked] = useState(false);
  const [clockStopped, setClockStopped] = useState(false);
  const [visitedTree, setVisitedTree] = useState(initialView !== "square");
  const [visitedClock, setVisitedClock] = useState(initialView === "toy_shop" || initialView === "woman");
  const [visitedPresent, setVisitedPresent] = useState(false);

  const audioRef = useRef<OpeningAudioController | null>(null);
  const timersRef = useRef<number[]>([]);
  const ravenTimerRef = useRef<number | null>(null);
  const musicReplayTimerRef = useRef<number | null>(null);
  const musicKilledRef = useRef(false);
  const mountedRef = useRef(false);
  const narrationGenRef = useRef(0);
  const activeVoiceSrcRef = useRef<string | null>(null);
  const activeDialogueLabelRef = useRef<string | null>(null);
  const visitedNarrationRef = useRef<Set<string>>(new Set());
  const womanStartedRef = useRef(false);
  const womanInProgressRef = useRef(false);
  const viewRef = useRef<ChapterTwoView>(initialView);

  // Keep latest mixer/mute/callbacks accessible without restarting ambience effect
  const mixerRef = useRef(mixer);
  const mutedRef = useRef(audioMuted);
  useEffect(() => {
    mixerRef.current = mixer;
    mutedRef.current = audioMuted;
    audioRef.current?.setSettings(mixer, audioMuted);
  }, [mixer, audioMuted]);

  useEffect(() => {
    viewRef.current = view;
    const ctrl = audioRef.current;
    if (ctrl && !musicKilledRef.current) {
      ctrl.setTrackVolume(
        CHAPTER_TWO_ASSETS.audio.christmasMusic,
        MUSIC_VOLUME_BY_VIEW[view],
        850,
      );
    }
  }, [view]);

  // Preload all Chapter 2 images for instant transitions
  useEffect(() => {
    for (const src of Object.values(CHAPTER_TWO_ASSETS.scenes)) {
      const img = new Image();
      img.src = src;
    }
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    if (ravenTimerRef.current !== null) {
      window.clearInterval(ravenTimerRef.current);
      ravenTimerRef.current = null;
    }
    if (musicReplayTimerRef.current !== null) {
      window.clearTimeout(musicReplayTimerRef.current);
      musicReplayTimerRef.current = null;
    }
  }, []);

  const wait = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timersRef.current.push(id);
    });
  }, []);

  const emitTelemetry = useCallback(
    (controller?: OpeningAudioController | null) => {
      const ctrl = controller ?? audioRef.current;
      if (!ctrl || !onTelemetry) return;
      const snap = ctrl.getTelemetry();
      onTelemetry({
        ...snap,
        activeDialogue: activeDialogueLabelRef.current,
      });
    },
    [onTelemetry],
  );

  // Interruptible narration helper: clicking a new hotspot cleanly cancels stale dialogue
  const interruptCurrentSpeech = useCallback(() => {
    narrationGenRef.current += 1;
    const ctrl = audioRef.current;
    if (ctrl && activeVoiceSrcRef.current) {
      ctrl.stop(activeVoiceSrcRef.current, 100);
    }
    activeVoiceSrcRef.current = null;
    activeDialogueLabelRef.current = null;
    ctrl?.setDucking(1, 350);
    onCaption("", "", "#94a3b8");
  }, [onCaption]);

  const speakClip = useCallback(
    async (
      controller: OpeningAudioController,
      line: (typeof CHAPTER_TWO_DIALOGUE_SUBTITLES)[keyof typeof CHAPTER_TWO_DIALOGUE_SUBTITLES],
      gen: number,
      options?: { pauseAfterMs?: number; onStarted?: () => void },
    ): Promise<boolean> => {
      if (!mountedRef.current || narrationGenRef.current !== gen) return false;
      activeVoiceSrcRef.current = line.src;
      activeDialogueLabelRef.current = `${line.speaker}: ${line.text}`;
      controller.setDucking(0.32, 320);
      onCaption(line.speaker, line.text, line.accent);
      emitTelemetry(controller);

      const playback = controller.playAndWait(line.src, {
        channel: "dialogue",
        volume: 1,
        fallbackTimeoutMs: 12_000,
      });
      options?.onStarted?.();

      await playback;
      if (!mountedRef.current || narrationGenRef.current !== gen) return false;

      if (options?.pauseAfterMs) {
        await wait(options.pauseAfterMs);
      }
      return mountedRef.current && narrationGenRef.current === gen;
    },
    [emitTelemetry, onCaption, wait],
  );

  const startMusicCycle = useCallback(
    (controller: OpeningAudioController, initialVol: number) => {
      const schedulePlay = (targetVol: number) => {
        if (!mountedRef.current || musicKilledRef.current) return;
        controller.play(CHAPTER_TWO_ASSETS.audio.christmasMusic, {
          loop: false,
          channel: "ambience",
          volume: targetVol,
          fadeInMs: 2200,
          onEnd: () => {
            if (!mountedRef.current || musicKilledRef.current) return;
            musicReplayTimerRef.current = window.setTimeout(() => {
              schedulePlay(MUSIC_VOLUME_BY_VIEW[viewRef.current] ?? 0.22);
            }, 1200);
          },
        });
      };
      schedulePlay(initialVol);
    },
    [],
  );

  const runWomanConversation = useCallback(
    async (controller: OpeningAudioController, forceReplay = false) => {
      if (womanStartedRef.current && !forceReplay) return;
      womanStartedRef.current = true;
      womanInProgressRef.current = true;

      interruptCurrentSpeech();
      const gen = narrationGenRef.current;
      onObjectiveChange("Listen to the woman");

      if (!forceReplay) {
        if (
          !(await speakClip(
            controller,
            CHAPTER_TWO_DIALOGUE_SUBTITLES.playerHello,
            gen,
            { pauseAfterMs: 420 },
          ))
        ) {
          womanInProgressRef.current = false;
          return;
        }
      }

      // Greeting plays BEFORE revealing toy-shop-woman.webp
      if (
        !(await speakClip(
          controller,
          CHAPTER_TWO_DIALOGUE_SUBTITLES.womanGreeting,
          gen,
          {
            pauseAfterMs: 360,
            onStarted: () => {
              window.setTimeout(() => {
                if (mountedRef.current && narrationGenRef.current === gen) {
                  setView("woman");
                }
              }, 350);
            },
          },
        ))
      ) {
        womanInProgressRef.current = false;
        return;
      }

      if (
        !(await speakClip(
          controller,
          CHAPTER_TWO_DIALOGUE_SUBTITLES.playerCar,
          gen,
          { pauseAfterMs: 340 },
        ))
      ) {
        womanInProgressRef.current = false;
        return;
      }

      if (
        !(await speakClip(
          controller,
          CHAPTER_TWO_DIALOGUE_SUBTITLES.womanLastTime,
          gen,
          { pauseAfterMs: 340 },
        ))
      ) {
        womanInProgressRef.current = false;
        return;
      }

      if (
        !(await speakClip(
          controller,
          CHAPTER_TWO_DIALOGUE_SUBTITLES.playerLastTime,
          gen,
          { pauseAfterMs: 360 },
        ))
      ) {
        womanInProgressRef.current = false;
        return;
      }

      if (
        !(await speakClip(
          controller,
          CHAPTER_TWO_DIALOGUE_SUBTITLES.womanRemember,
          gen,
          { pauseAfterMs: 300 },
        ))
      ) {
        womanInProgressRef.current = false;
        return;
      }

      // Church bell tolls + fade out Christmas music
      musicKilledRef.current = true;
      if (musicReplayTimerRef.current !== null) {
        window.clearTimeout(musicReplayTimerRef.current);
        musicReplayTimerRef.current = null;
      }
      controller.stop(CHAPTER_TWO_ASSETS.audio.christmasMusic, 2200);
      controller.play(CHAPTER_TWO_ASSETS.audio.churchBell, {
        channel: "bells",
        volume: 0.92,
      });
      await wait(1400);
      if (!mountedRef.current || narrationGenRef.current !== gen) {
        womanInProgressRef.current = false;
        return;
      }

      if (
        !(await speakClip(
          controller,
          CHAPTER_TWO_DIALOGUE_SUBTITLES.playerWhatWasThat,
          gen,
          { pauseAfterMs: 280 },
        ))
      ) {
        womanInProgressRef.current = false;
        return;
      }

      if (
        !(await speakClip(
          controller,
          CHAPTER_TWO_DIALOGUE_SUBTITLES.womanGoInside,
          gen,
          { pauseAfterMs: 260 },
        ))
      ) {
        womanInProgressRef.current = false;
        return;
      }

      if (
        !(await speakClip(
          controller,
          CHAPTER_TWO_DIALOGUE_SUBTITLES.womanBells,
          gen,
          { pauseAfterMs: 260 },
        ))
      ) {
        womanInProgressRef.current = false;
        return;
      }

      // Disappearance: door closes, woman vanishes, empty doorway remains
      onCaption("", "", "#94a3b8");
      activeDialogueLabelRef.current = null;
      await controller.playAndWait(CHAPTER_TWO_ASSETS.audio.woodenDoorClose, {
        channel: "sfx",
        volume: 0.95,
        fallbackTimeoutMs: 4500,
      });
      if (!mountedRef.current || narrationGenRef.current !== gen) {
        womanInProgressRef.current = false;
        return;
      }

      setView("toy_shop");
      setWomanDone(true);

      await speakClip(
        controller,
        CHAPTER_TWO_DIALOGUE_SUBTITLES.playerAfterWoman,
        gen,
        { pauseAfterMs: 200 },
      );
      if (narrationGenRef.current === gen) {
        activeDialogueLabelRef.current = null;
        onCaption("", "", "#94a3b8");
        controller.setDucking(1, 700);
        emitTelemetry(controller);
        onObjectiveChange("Find the Toymaker.");
      }
      womanInProgressRef.current = false;
    },
    [emitTelemetry, interruptCurrentSpeech, onCaption, onObjectiveChange, speakClip, wait],
  );

  // Strict Mode SAFE lifecycle: create controller and clean it up in the SAME effect!
  useEffect(() => {
    if (!active) return;
    mountedRef.current = true;
    musicKilledRef.current = false;
    womanStartedRef.current = false;
    womanInProgressRef.current = false;
    narrationGenRef.current += 1;

    const controller = new OpeningAudioController();
    controller.setSettings(mixerRef.current, mutedRef.current);
    audioRef.current = controller;

    const unsub = controller.subscribeTelemetry((snap) => {
      onTelemetry?.({
        ...snap,
        activeDialogue: activeDialogueLabelRef.current,
      });
    });

    onReplayReady?.(() => {
      const src = activeVoiceSrcRef.current;
      if (src) controller.play(src, { channel: "dialogue", volume: 1 });
    });

    onReplayConversationReady?.(() => {
      musicKilledRef.current = false;
      startMusicCycle(controller, 0.2);
      void runWomanConversation(controller, true);
    });

    // Continuous background town ambience (never restarted on hotspot clicks)
    controller.play(CHAPTER_TWO_ASSETS.audio.townAmbience, {
      loop: true,
      channel: "ambience",
      volume: 0.56,
      fadeInMs: 1200,
    });

    if (initialView !== "woman") {
      startMusicCycle(controller, MUSIC_VOLUME_BY_VIEW[initialView]);
    }

    // Subtle occasional raven call while exploring
    ravenTimerRef.current = window.setInterval(() => {
      if (mountedRef.current && !womanInProgressRef.current) {
        controller.play(CHAPTER_TWO_ASSETS.audio.ravenCall, {
          channel: "sfx",
          volume: 0.3,
        });
      }
    }, 24_000);

    const gen = narrationGenRef.current;

    if (initialView === "square") {
      visitedNarrationRef.current.add("square");
      onObjectiveChange("Find someone who can help repair your car.");
      void (async () => {
        controller.play(CHAPTER_TWO_ASSETS.audio.snowFootsteps, {
          channel: "sfx",
          volume: 0.65,
        });
        await wait(900);
        if (!mountedRef.current || narrationGenRef.current !== gen) return;
        if (
          await speakClip(
            controller,
            CHAPTER_TWO_DIALOGUE_SUBTITLES.playerArrival,
            gen,
            { pauseAfterMs: 420 },
          )
        ) {
          await speakClip(
            controller,
            CHAPTER_TWO_DIALOGUE_SUBTITLES.playerEmpty,
            gen,
            { pauseAfterMs: 250 },
          );
        }
        if (narrationGenRef.current === gen) {
          activeDialogueLabelRef.current = null;
          onCaption("", "", "#94a3b8");
          controller.setDucking(1, 700);
          emitTelemetry(controller);
        }
      })();
    } else if (initialView === "woman") {
      void runWomanConversation(controller, false);
    } else if (initialView === "present") {
      onDiscoverEvidence("mysterious_present_note");
      onObjectiveChange("Find someone who can help repair your car.");
    } else if (initialView === "clock") {
      onDiscoverEvidence("frozen_clock_1147");
      onObjectiveChange("Find someone who can help repair your car.");
    } else if (initialView === "toy_shop") {
      onObjectiveChange("Find the Toymaker.");
    } else {
      onObjectiveChange("Find someone who can help repair your car.");
    }

    return () => {
      mountedRef.current = false;
      narrationGenRef.current += 1;
      clearTimers();
      unsub();
      onReplayReady?.(null);
      onReplayConversationReady?.(null);
      controller.stopAll(200);
      if (audioRef.current === controller) {
        audioRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, initialView]);

  const stopWalkingSfx = useCallback((controller: OpeningAudioController | null) => {
    if (!controller) return;
    for (const src of [
      CHAPTER_TWO_ASSETS.audio.snowFootsteps,
      CHAPTER_TWO_ASSETS.audio.walkToTree,
      CHAPTER_TWO_ASSETS.audio.walkToClock,
      CHAPTER_TWO_ASSETS.audio.walkReturn,
      CHAPTER_TWO_ASSETS.audio.walkToShop,
    ]) {
      controller.stop(src, 100);
    }
  }, []);

  const navigateWithSteps = useCallback(
    (nextView: ChapterTwoView, nextObjective: string) => {
      if (doorLocked || womanInProgressRef.current) return;
      interruptCurrentSpeech();
      const controller = audioRef.current;
      controller?.stop(CHAPTER_TWO_ASSETS.audio.clockTicking, 180);
      stopWalkingSfx(controller);

      const stepSrc =
        nextView === "tree"
          ? CHAPTER_TWO_ASSETS.audio.walkToTree
          : nextView === "clock"
            ? CHAPTER_TWO_ASSETS.audio.walkToClock
            : nextView === "toy_shop"
              ? CHAPTER_TWO_ASSETS.audio.walkToShop
              : nextView === "square"
                ? CHAPTER_TWO_ASSETS.audio.walkReturn
                : null;

      if (stepSrc) {
        controller?.play(stepSrc, {
          loop: false,
          channel: "sfx",
          volume: 0.72,
        });
      }
      if (nextView === "tree") setVisitedTree(true);
      setView(nextView);
      onObjectiveChange(nextObjective);
    },
    [doorLocked, interruptCurrentSpeech, onObjectiveChange, stopWalkingSfx],
  );

  const handleInspectPresent = useCallback(() => {
    if (doorLocked || womanInProgressRef.current) return;
    const controller = audioRef.current;
    interruptCurrentSpeech();
    stopWalkingSfx(controller); // No walking sound for nearby gift
    setVisitedPresent(true);
    setView("present");
    onDiscoverEvidence("mysterious_present_note");

    if (!controller || visitedNarrationRef.current.has("present")) return;
    visitedNarrationRef.current.add("present");
    const gen = narrationGenRef.current;

    void (async () => {
      await controller.playAndWait(CHAPTER_TWO_ASSETS.audio.presentInspect, {
        channel: "sfx",
        volume: 0.92,
        fallbackTimeoutMs: 5000,
      });
      if (!mountedRef.current || narrationGenRef.current !== gen) return;
      await speakClip(
        controller,
        CHAPTER_TWO_DIALOGUE_SUBTITLES.playerPresent,
        gen,
        { pauseAfterMs: 250 },
      );
      if (narrationGenRef.current === gen) {
        activeDialogueLabelRef.current = null;
        onCaption("", "", "#94a3b8");
        controller.setDucking(1, 600);
        emitTelemetry(controller);
      }
    })();
  }, [doorLocked, emitTelemetry, interruptCurrentSpeech, onCaption, onDiscoverEvidence, speakClip, stopWalkingSfx]);

  const handleInspectClock = useCallback(() => {
    if (doorLocked || womanInProgressRef.current) return;
    const controller = audioRef.current;
    interruptCurrentSpeech();
    stopWalkingSfx(controller);
    controller?.play(CHAPTER_TWO_ASSETS.audio.walkToClock, {
      loop: false,
      channel: "sfx",
      volume: 0.72,
    });
    setClockStopped(false);
    setVisitedClock(true);
    setView("clock");
    onDiscoverEvidence("frozen_clock_1147");

    if (!controller || visitedNarrationRef.current.has("clock")) {
      setClockStopped(true);
      return;
    }
    visitedNarrationRef.current.add("clock");
    const gen = narrationGenRef.current;

    void (async () => {
      controller.play(CHAPTER_TWO_ASSETS.audio.clockTicking, {
        loop: true,
        channel: "sfx",
        volume: 0.72,
      });
      await wait(2400);
      if (!mountedRef.current || narrationGenRef.current !== gen) {
        controller.stop(CHAPTER_TWO_ASSETS.audio.clockTicking, 80);
        return;
      }
      // Abrupt silence emphasizing frozen time
      controller.stop(CHAPTER_TWO_ASSETS.audio.clockTicking, 25);
      setClockStopped(true);
      await wait(500);
      if (!mountedRef.current || narrationGenRef.current !== gen) return;
      await speakClip(
        controller,
        CHAPTER_TWO_DIALOGUE_SUBTITLES.playerClock,
        gen,
        { pauseAfterMs: 250 },
      );
      if (narrationGenRef.current === gen) {
        activeDialogueLabelRef.current = null;
        onCaption("", "", "#94a3b8");
        controller.setDucking(1, 600);
        emitTelemetry(controller);
      }
    })();
  }, [doorLocked, emitTelemetry, interruptCurrentSpeech, onCaption, onDiscoverEvidence, speakClip, stopWalkingSfx, wait]);

  const handleApproachToyShop = useCallback(() => {
    if (doorLocked || womanInProgressRef.current) return;
    if (!visitedTree || !visitedClock) {
      const missing =
        !visitedTree && !visitedClock
          ? "Check the Christmas tree and clock tower first."
          : !visitedTree
            ? "Inspect the Christmas tree before entering the shop."
            : "Inspect the clock tower before entering the shop.";
      onObjectiveChange(missing);
      onCaption("Locked", missing, "#fbbf24");
      return;
    }
    const controller = audioRef.current;
    interruptCurrentSpeech();
    stopWalkingSfx(controller);
    setView("toy_shop");
    controller?.play(CHAPTER_TWO_ASSETS.audio.walkToShop, {
      loop: false,
      channel: "sfx",
      volume: 0.72,
    });

    if (controller && !womanStartedRef.current) {
      const gen = narrationGenRef.current;
      void wait(850).then(() => {
        if (mountedRef.current && narrationGenRef.current === gen) {
          void runWomanConversation(controller, false);
        }
      });
    } else if (womanDone) {
      onObjectiveChange("Find the Toymaker.");
    }
  }, [doorLocked, interruptCurrentSpeech, onCaption, onObjectiveChange, runWomanConversation, stopWalkingSfx, visitedClock, visitedTree, wait, womanDone]);

  const handleEnterToyShop = useCallback(() => {
    if (doorLocked || womanInProgressRef.current) return;
    const controller = audioRef.current;
    if (!controller) return;
    setDoorLocked(true);
    interruptCurrentSpeech();

    void (async () => {
      onCaption("", "", "#94a3b8");
      await controller.playAndWait(CHAPTER_TWO_ASSETS.audio.woodenDoorOpen, {
        channel: "sfx",
        volume: 0.95,
        fallbackTimeoutMs: 5500,
      });
      if (!mountedRef.current) return;

      await controller.playAndWait(CHAPTER_TWO_ASSETS.audio.shopDoorChime, {
        channel: "sfx",
        volume: 0.9,
        fallbackTimeoutMs: 4500,
      });
      if (!mountedRef.current) return;

      controller.stopAll(1200);
      setView("chapter_3_title");
      onChapterComplete?.();
    })();
  }, [doorLocked, interruptCurrentSpeech, onCaption, onChapterComplete]);

  const plate = VIEW_IMAGES[view];
  const tagText = playerName?.trim() ? `To ${playerName.trim()}` : PLAYER_GIFT_TAG;
  const shopUnlocked = visitedTree && visitedClock;

  return (
    <div className="relative h-full w-full flex-1 overflow-hidden bg-black select-none">
      {/* Chapter 3 Blackout Title Card */}
      <AnimatePresence>
        {view === "chapter_3_title" && (
          <motion.div
            key="chapter-3-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.25 : 1.4 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center"
          >
            <p className="text-xs uppercase tracking-[0.34em] text-amber-300/75">
              Chapter 3
            </p>
            <h1 className="mt-3 font-serif text-5xl font-medium tracking-wide text-zinc-100 sm:text-6xl">
              The Toymaker
            </h1>
            <p className="mt-6 text-xs uppercase tracking-[0.22em] text-zinc-500">
              End of Chapter 2
            </p>
            <button
              type="button"
              onClick={() => {
                setDoorLocked(false);
                setWomanDone(false);
                womanStartedRef.current = false;
                womanInProgressRef.current = false;
                musicKilledRef.current = false;
                visitedNarrationRef.current.clear();
                setView("square");
                onObjectiveChange("Find someone who can help repair your car.");
                if (audioRef.current) {
                  audioRef.current.play(CHAPTER_TWO_ASSETS.audio.townAmbience, {
                    loop: true,
                    channel: "ambience",
                    volume: 0.56,
                    fadeInMs: 1000,
                  });
                  startMusicCycle(audioRef.current, 0.22);
                }
              }}
              className="mt-10 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950/70 px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-zinc-200 transition hover:border-amber-500 hover:text-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Chapter 2
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Crossfading 16:9 Scene Plate (pointer-events-none so hotspots are never blocked) */}
      <AnimatePresence mode="sync">
        <motion.div
          key={plate.src}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.85 }}
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={plate.src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl brightness-50"
          />
          <motion.img
            src={plate.src}
            alt={plate.alt}
            animate={
              prefersReducedMotion
                ? { scale: 1 }
                : { scale: view === "present" || view === "clock" ? [1.0, 1.04] : [1.02, 1.05] }
            }
            transition={{ duration: 10, ease: "easeOut" }}
            className="relative h-full w-full object-cover"
          />
        </motion.div>
      </AnimatePresence>

      <div aria-hidden="true" className="vignette-overlay pointer-events-none absolute inset-0" />

      {/* Gift Tag Text Overlay on mysterious-present.webp */}
      {view === "present" && (
        <div
          aria-hidden="true"
          style={{ left: "63%", top: "56%" }}
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rotate-[26deg]"
        >
          <p className="font-serif text-lg italic tracking-wide text-[#3b2314]/88 drop-shadow-[0_1px_0_rgba(255,244,214,0.3)] sm:text-2xl md:text-3xl">
            {tagText}
          </p>
        </div>
      )}

      {/* Accurate 11:47 PM Hands & Stopped Readout on clock-11-47.webp */}
      {view === "clock" && (
        <>
          <svg
            viewBox="0 0 1672 941"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            aria-hidden="true"
          >
            <g transform="translate(1004, 369)">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-78"
                stroke="#1c1510"
                strokeWidth="5.5"
                strokeLinecap="round"
                transform="rotate(282)"
                opacity="0.92"
              />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-54"
                stroke="#1c1510"
                strokeWidth="7"
                strokeLinecap="round"
                transform="rotate(353.5)"
                opacity="0.92"
              />
              <circle cx="0" cy="0" r="8" fill="#1c1510" />
            </g>
          </svg>
          <div className="pointer-events-none fixed left-1/2 top-24 z-20 -translate-x-1/2">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-800/65 bg-black/80 px-4 py-1.5 font-mono text-xs tracking-[0.2em] text-red-200 backdrop-blur-md">
              <Clock className="h-3.5 w-3.5 text-red-400" />
              11:47 PM {clockStopped ? "· STOPPED" : ""}
            </span>
          </div>
        </>
      )}

      {/* Town Square Exploration Hotspots */}
      {view === "square" && (
        <>
          <HotspotButton
            x={24}
            y={52}
            label={shopUnlocked ? "Toy Shop" : "Toy Shop (Locked)"}
            icon={<DoorOpen className="h-5 w-5" />}
            accent={shopUnlocked ? "amber" : "zinc"}
            onClick={handleApproachToyShop}
          />
          <HotspotButton
            x={61}
            y={43}
            label={visitedTree ? "Christmas Tree ✓" : "Christmas Tree"}
            icon={<Trees className="h-5 w-5" />}
            accent={visitedTree ? "amber" : "zinc"}
            onClick={() =>
              navigateWithSteps(
                "tree",
                visitedClock
                  ? "Approach the Toy Shop"
                  : "Inspect the Clock Tower",
              )
            }
          />
          <HotspotButton
            x={61}
            y={67}
            label={visitedPresent ? "Presents ✓" : "Presents"}
            icon={<Gift className="h-5 w-5" />}
            accent="zinc"
            onClick={handleInspectPresent}
          />
          <HotspotButton
            x={82.5}
            y={28}
            label={visitedClock ? "Clock Tower ✓" : "Clock Tower"}
            icon={<Clock className="h-5 w-5" />}
            accent="red"
            onClick={handleInspectClock}
          />
        </>
      )}

      {/* Tree Close-Up Hotspots */}
      {view === "tree" && (
        <>
          <HotspotButton
            x={69}
            y={71}
            label="Inspect Present"
            icon={<Gift className="h-5 w-5" />}
            accent="amber"
            onClick={handleInspectPresent}
          />
          <HotspotButton
            x={40}
            y={29}
            label="Clock Tower"
            icon={<Clock className="h-5 w-5" />}
            accent="red"
            onClick={handleInspectClock}
          />
          <BackButton
            onClick={() =>
              navigateWithSteps("square", "Find someone who can help repair your car.")
            }
          />
        </>
      )}

      {/* Present & Clock Back Controls */}
      {(view === "present" || view === "clock") && (
        <>
          <BackButton
            onClick={() =>
              navigateWithSteps("square", "Find someone who can help repair your car.")
            }
          />
          <HotspotButton
            x={80}
            y={74}
            label="Toy Shop"
            icon={<DoorOpen className="h-5 w-5" />}
            accent="amber"
            onClick={handleApproachToyShop}
          />
        </>
      )}

      {/* Empty Toy Shop Doorway after woman disappears */}
      {view === "toy_shop" && (womanDone || initialView === "toy_shop") && (
        <HotspotButton
          x={61.5}
          y={50}
          label="Enter Toy Shop"
          icon={<DoorOpen className="h-6 w-6" />}
          accent="amber"
          onClick={handleEnterToyShop}
        />
      )}
    </div>
  );
}

function HotspotButton({
  x,
  y,
  label,
  icon,
  accent,
  onClick,
}: {
  x: number;
  y: number;
  label: string;
  icon: React.ReactNode;
  accent: "amber" | "red" | "zinc";
  onClick: () => void;
}) {
  const ring =
    accent === "amber"
      ? "border-amber-400/90 text-amber-100 shadow-[0_0_28px_rgba(245,158,11,0.45)]"
      : accent === "red"
        ? "border-red-400/85 text-red-100 shadow-[0_0_28px_rgba(239,68,68,0.45)]"
        : "border-zinc-300/80 text-zinc-100 shadow-[0_0_22px_rgba(226,232,240,0.28)]";

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ left: `${x}%`, top: `${y}%` }}
      className="group absolute z-20 min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 touch-manipulation focus:outline-none"
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full border bg-black/68 backdrop-blur-md transition duration-200 group-hover:scale-110 group-focus-visible:scale-110 ${ring}`}
      >
        {icon}
      </span>
      <span className="rounded-full border border-zinc-700/80 bg-black/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-100 whitespace-nowrap">
        {label}
      </span>
    </button>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ left: "14%", top: "78%" }}
      className="group absolute z-20 min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border border-zinc-700/85 bg-black/80 px-4 py-2 text-xs uppercase tracking-[0.16em] text-zinc-200 backdrop-blur-md transition touch-manipulation hover:border-amber-400 hover:text-amber-100"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>Square</span>
    </button>
  );
}
