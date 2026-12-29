"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  Cog,
  DoorOpen,
  Flame,
  Hand,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import type { MixerVolumes } from "@/lib/audio/config";
import { OpeningAudioController } from "@/lib/audio/openingCues";
import {
  CHAPTER_FIVE_ASSETS,
  CHAPTER_FIVE_DIALOGUE_TEXT,
  type ChapterFiveView,
} from "@/lib/audio/chapterFiveCues";
import { GearAlignmentPuzzle } from "./GearAlignmentPuzzle";

const VIEW_IMAGES: Record<ChapterFiveView, { src: string; alt: string }> = {
  exterior: {
    src: CHAPTER_FIVE_ASSETS.scenes.exterior,
    alt: "Snow-covered church exterior under a dark winter sky",
  },
  entrance: {
    src: CHAPTER_FIVE_ASSETS.scenes.entrance,
    alt: "Heavy wooden entrance door of the church",
  },
  interior: {
    src: CHAPTER_FIVE_ASSETS.scenes.interior,
    alt: "Candlelit nave of the abandoned church",
  },
  bell_rope: {
    src: CHAPTER_FIVE_ASSETS.scenes.bellRope,
    alt: "Thick hemp bell rope hanging into the shadows",
  },
  bellkeeper_emerges: {
    src: CHAPTER_FIVE_ASSETS.scenes.bellkeeperEmerges,
    alt: "The elderly Bellkeeper emerging from the shadows holding a lantern",
  },
  bellkeeper_facing: {
    src: CHAPTER_FIVE_ASSETS.scenes.bellkeeperFacing,
    alt: "The Bellkeeper facing you in warm lantern light",
  },
  altar: {
    src: CHAPTER_FIVE_ASSETS.scenes.altar,
    alt: "Quiet stone altar with a faded photograph resting upon it",
  },
  photograph: {
    src: CHAPTER_FIVE_ASSETS.scenes.photograph,
    alt: "Faded photograph of the clockmaker's daughter in a red coat",
  },
  mechanism_awakes: {
    src: CHAPTER_FIVE_ASSETS.scenes.interior,
    alt: "The church nave trembling as the bell mechanism starts turning",
  },
  stairs: {
    src: CHAPTER_FIVE_ASSETS.scenes.stairs,
    alt: "Narrow wooden staircase ascending into the bell tower",
  },
  mechanism: {
    src: CHAPTER_FIVE_ASSETS.scenes.mechanism,
    alt: "Three large brass gears inside the bell tower clockwork",
  },
  tower_interior: {
    src: CHAPTER_FIVE_ASSETS.scenes.towerInterior,
    alt: "Interior of the bell tower beside the silent bronze bell",
  },
  exit: {
    src: CHAPTER_FIVE_ASSETS.scenes.exit,
    alt: "Snowy village road leading away from the church",
  },
  chapter_6_title: {
    src: CHAPTER_FIVE_ASSETS.scenes.exit,
    alt: "Chapter 6 transition into the snowy village",
  },
};

const MOVEMENT_SFX: string[] = [
  CHAPTER_FIVE_ASSETS.audio.snowFootsteps,
  CHAPTER_FIVE_ASSETS.audio.churchFootsteps,
  CHAPTER_FIVE_ASSETS.audio.staircaseCreak,
  CHAPTER_FIVE_ASSETS.audio.ropeMovement,
  CHAPTER_FIVE_ASSETS.audio.churchDoorOpen,
];

const VIEW_HINTS: Partial<Record<ChapterFiveView, string>> = {
  exterior: "Click the church door ahead to approach.",
  entrance: "Open the heavy wooden door to go inside.",
  interior: "Try inspecting the bell rope or the altar.",
  bell_rope: "Click \"Inspect the rope\" to examine it closely.",
  bellkeeper_emerges: "The Bellkeeper is stepping out of the shadows.",
  bellkeeper_facing: "Examine the altar when you're ready.",
  altar: "Inspect the faded photograph resting on the altar.",
  photograph: "Return to the nave to continue.",
  mechanism_awakes: "Climb the bell tower stairs before the bell rings.",
  stairs: "Continue up to inspect the bell mechanism.",
  tower_interior: "Flee the church through the tower exit.",
  exit: "Follow the road to find the man in red.",
};

type DialogueKey = keyof typeof CHAPTER_FIVE_ASSETS.dialogue;

export interface ChapterFiveDebugSnapshot {
  view: ChapterFiveView;
  dialogueId: string | null;
  objective: string;
  availableInteractions: string[];
  completedInteractions: string[];
  activeAudio: string[];
  blockers: string[];
}

export function ChapterFiveScene({
  active,
  mixer,
  audioMuted,
  initialView = "exterior",
  onViewChange,
  onDiscoverEvidence,
  onSetFlag,
  onCaption,
  onObjectiveChange,
  onReplayReady,
  onChapterComplete,
  onDebugChange,
}: {
  active: boolean;
  mixer: MixerVolumes;
  audioMuted: boolean;
  initialView?: ChapterFiveView;
  onViewChange?: (view: ChapterFiveView, objective?: string) => void;
  onDiscoverEvidence: (evidenceId: string) => void;
  onSetFlag?: (key: string, value: boolean) => void;
  onCaption: (speaker: string, text: string, accent?: string) => void;
  onObjectiveChange: (objective: string) => void;
  onReplayReady?: (fn: (() => void) | null) => void;
  onChapterComplete?: () => void;
  onDebugChange?: (snapshot: ChapterFiveDebugSnapshot) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [view, setView] = useState<ChapterFiveView>(initialView);
  const [metBellkeeper, setMetBellkeeper] = useState(
    initialView === "bellkeeper_facing" ||
      initialView === "mechanism_awakes" ||
      initialView === "stairs" ||
      initialView === "mechanism" ||
      initialView === "tower_interior" ||
      initialView === "exit",
  );
  const [ropeInspected, setRopeInspected] = useState(false);
  const [photoCollected, setPhotoCollected] = useState(false);
  const [photoDialoguePlayed, setPhotoDialoguePlayed] = useState(false);
  const [puzzleFrozen, setPuzzleFrozen] = useState(false);
  const [stairsUnlocked, setStairsUnlocked] = useState(
    initialView === "mechanism_awakes" ||
      initialView === "stairs" ||
      initialView === "mechanism" ||
      initialView === "tower_interior" ||
      initialView === "exit",
  );
  const [busy, setBusy] = useState(false);
  const [exitReady, setExitReady] = useState(initialView === "exit");
  const [dialogueActive, setDialogueActive] = useState(false);
  const [currentDialogueId, setCurrentDialogueId] = useState<string | null>(null);
  const [currentObjective, setCurrentObjective] = useState("Enter the church");
  const [hasDialogueHistory, setHasDialogueHistory] = useState(false);
  const [showInactivityHint, setShowInactivityHint] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);

  // Store parent callbacks in refs so parent rerenders NEVER tear down audio or timers
  const onDiscoverEvidenceRef = useRef(onDiscoverEvidence);
  const onSetFlagRef = useRef(onSetFlag);
  const onCaptionRef = useRef(onCaption);
  const onObjectiveChangeRef = useRef(onObjectiveChange);
  const onReplayReadyRef = useRef(onReplayReady);
  const onChapterCompleteRef = useRef(onChapterComplete);
  const onViewChangeRef = useRef(onViewChange);
  const onDebugChangeRef = useRef(onDebugChange);

  useEffect(() => {
    onDiscoverEvidenceRef.current = onDiscoverEvidence;
    onSetFlagRef.current = onSetFlag;
    onCaptionRef.current = onCaption;
    onObjectiveChangeRef.current = (obj: string) => {
      setCurrentObjective(obj);
      onObjectiveChange(obj);
    };
    onReplayReadyRef.current = onReplayReady;
    onChapterCompleteRef.current = onChapterComplete;
    onViewChangeRef.current = onViewChange;
    onDebugChangeRef.current = onDebugChange;
  });

  useEffect(() => {
    onViewChangeRef.current?.(view);
  }, [view]);

  const audioRef = useRef<OpeningAudioController | null>(null);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(false);
  const genRef = useRef(0);
  const metRef = useRef(metBellkeeper);
  const photoRef = useRef(photoCollected);
  const photoDialogueRef = useRef(photoDialoguePlayed);
  const playedSnowStepsRef = useRef(false);
  const playedChurchStepsRef = useRef(false);
  const playedStairsStepsRef = useRef(false);
  const playedRopeSfxRef = useRef(false);
  const activeSequenceRef = useRef<DialogueKey[]>([]);
  const activeDialogueSrcRef = useRef<string | null>(null);
  const skipActionRef = useRef<(() => void) | null>(null);
  const mixerRef = useRef(mixer);
  const mutedRef = useRef(audioMuted);

  useEffect(() => {
    metRef.current = metBellkeeper;
  }, [metBellkeeper]);

  useEffect(() => {
    photoRef.current = photoCollected;
  }, [photoCollected]);

  useEffect(() => {
    photoDialogueRef.current = photoDialoguePlayed;
  }, [photoDialoguePlayed]);

  useEffect(() => {
    mixerRef.current = mixer;
    mutedRef.current = audioMuted;
    audioRef.current?.setSettings(mixer, audioMuted);
  }, [mixer, audioMuted]);

  // Preload only current + immediate next scene instead of the entire chapter
  useEffect(() => {
    const nextMap: Partial<Record<ChapterFiveView, ChapterFiveView[]>> = {
      exterior: ["entrance"],
      entrance: ["interior"],
      interior: ["bell_rope", "altar"],
      bell_rope: ["bellkeeper_emerges"],
      bellkeeper_emerges: ["bellkeeper_facing"],
      bellkeeper_facing: ["altar"],
      altar: ["photograph"],
      photograph: ["interior"],
      mechanism_awakes: ["stairs"],
      stairs: ["mechanism"],
      mechanism: ["tower_interior"],
      tower_interior: ["exit"],
    };
    const targets = [view, ...(nextMap[view] ?? [])];
    for (const v of targets) {
      const img = new Image();
      img.src = VIEW_IMAGES[v].src;
    }
  }, [view]);

  // Show a subtle inactivity hint after 8 seconds with no user action
  useEffect(() => {
    if (!active || busy || dialogueActive || view === "mechanism" || view === "chapter_6_title") {
      return;
    }
    const hideTimer = window.setTimeout(() => setShowInactivityHint(false), 0);
    const timer = window.setTimeout(() => {
      setShowInactivityHint(true);
    }, 8000);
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

  const stopMovementAudio = useCallback((controller: OpeningAudioController | null) => {
    if (!controller) return;
    for (const src of MOVEMENT_SFX) {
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
      pauseMs = 420,
    ): Promise<boolean> => {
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
        const line = CHAPTER_FIVE_DIALOGUE_TEXT[key];
        const src = CHAPTER_FIVE_ASSETS.dialogue[key];
        activeDialogueSrcRef.current = src;
        setCurrentDialogueId(key);
        onCaptionRef.current(line.speaker, line.text, line.accent);

        // Preload the next dialogue recording while the current line plays
        if (i + 1 < keys.length && typeof Audio !== "undefined") {
          const nextSrc = CHAPTER_FIVE_ASSETS.dialogue[keys[i + 1]];
          const preloadEl = new Audio();
          preloadEl.preload = "auto";
          preloadEl.src = nextSrc;
          preloadEl.load();
        }

        await controller.playAndWait(src, {
          volume: 0.96,
          channel: "dialogue",
          fallbackTimeoutMs: 10_000,
        });
        activeDialogueSrcRef.current = null;

        if (!mountedRef.current || genRef.current !== gen) {
          controller.setDucking(1.0);
          setDialogueActive(false);
          setCurrentDialogueId(null);
          return false;
        }
        if (i < keys.length - 1 && pauseMs > 0) {
          await wait(pauseMs);
        }
      }

      controller.setDucking(1.0);
      setDialogueActive(false);
      setCurrentDialogueId(null);
      onCaptionRef.current("", "", "#94a3b8");
      return true;
    },
    [stopActiveDialogue, wait],
  );

  const runMechanismAwakes = useCallback(
    async (controller: OpeningAudioController, gen: number) => {
      stopMovementAudio(controller);
      setStairsUnlocked(true);
      setView("mechanism_awakes");
      onObjectiveChangeRef.current("Climb the bell tower.");
      controller.play(CHAPTER_FIVE_ASSETS.audio.mechanismRunning, {
        loop: true,
        volume: 0.16,
        channel: "ambience",
        fadeInMs: 900,
      });
      skipActionRef.current = () => {
        setBusy(false);
        setDialogueActive(false);
        onCaptionRef.current("", "", "#94a3b8");
      };
      await wait(450);
      if (!mountedRef.current || genRef.current !== gen) return;
      await playLines(controller, ["mechanismAwakes"], gen, 350);
      skipActionRef.current = null;
    },
    [playLines, stopMovementAudio, wait],
  );

  const runPhotographConversation = useCallback(
    async (controller: OpeningAudioController, gen: number) => {
      if (photoDialogueRef.current) return;
      setPhotoDialoguePlayed(true);
      photoDialogueRef.current = true;
      setBusy(true);
      skipActionRef.current = () => {
        setBusy(false);
        setDialogueActive(false);
        setStairsUnlocked(true);
        onCaptionRef.current("", "", "#94a3b8");
        const nextGen = ++genRef.current;
        void runMechanismAwakes(controller, nextGen);
      };
      const completed = await playLines(
        controller,
        [
          "girlRecognized",
          "girlQuestion",
          "girlIdentity",
          "daughter",
          "wish",
          "curse",
        ],
        gen,
        280,
      );
      setBusy(false);
      // Always unlock staircase even if audio failed or was skipped
      setStairsUnlocked(true);
      onObjectiveChangeRef.current("Climb the bell tower.");
      if (!completed || !mountedRef.current || genRef.current !== gen) return;
      skipActionRef.current = null;
      await wait(350);
      if (!mountedRef.current || genRef.current !== gen) return;
      await runMechanismAwakes(controller, gen);
    },
    [playLines, runMechanismAwakes, wait],
  );

  const runMeetBellkeeper = useCallback(
    async (controller: OpeningAudioController, gen: number) => {
      stopMovementAudio(controller);
      setBusy(true);
      setView("bellkeeper_emerges");
      onObjectiveChangeRef.current("Speak with the Bellkeeper");

      const finishMeet = () => {
        setBusy(false);
        setDialogueActive(false);
        setView("bellkeeper_facing");
        setMetBellkeeper(true);
        metRef.current = true;
        onSetFlagRef.current?.("metBellkeeper", true);
        onCaptionRef.current("", "", "#94a3b8");
        if (photoRef.current && !photoDialogueRef.current) {
          setView("photograph");
          const nextGen = ++genRef.current;
          void runPhotographConversation(controller, nextGen);
        } else {
          onObjectiveChangeRef.current("Inspect the church altar");
        }
      };

      skipActionRef.current = finishMeet;

      await wait(1200);
      if (!mountedRef.current || genRef.current !== gen) return;

      setView("bellkeeper_facing");
      setMetBellkeeper(true);
      metRef.current = true;
      onSetFlagRef.current?.("metBellkeeper", true);

      const ok = await playLines(
        controller,
        ["letterFound", "letterRequest", "remembered"],
        gen,
        460,
      );
      setBusy(false);
      if (!ok || !mountedRef.current || genRef.current !== gen) return;
      skipActionRef.current = null;

      if (photoRef.current && !photoDialogueRef.current) {
        setView("photograph");
        await wait(350);
        if (!mountedRef.current || genRef.current !== gen) return;
        await runPhotographConversation(controller, gen);
      } else {
        onObjectiveChangeRef.current("Inspect the church altar");
      }
    },
    [playLines, runPhotographConversation, stopMovementAudio, wait],
  );

  const runTowerConversationAndEscape = useCallback(
    async (controller: OpeningAudioController, gen: number) => {
      setBusy(true);

      const unlockExit = () => {
        setBusy(false);
        setDialogueActive(false);
        onSetFlagRef.current?.("bellkeeperWarning", true);
        setExitReady(true);
        onCaptionRef.current("", "", "#94a3b8");
        onObjectiveChangeRef.current("Leave the church");
      };

      skipActionRef.current = unlockExit;

      const ok = await playLines(
        controller,
        [
          "gearSolved",
          "endLoop",
          "undoWish",
          "clockmakerQuestion",
          "clockmakerLocation",
          "granter",
          "redMan",
          "warning",
        ],
        gen,
        480,
      );
      if (!ok || !mountedRef.current || genRef.current !== gen) {
        return;
      }
      onSetFlagRef.current?.("bellkeeperWarning", true);

      // Brief unsettling silence, then one ordinary warning toll (NOT the 13th bell)
      await wait(1100);
      if (!mountedRef.current || genRef.current !== gen) return;

      controller.play(CHAPTER_FIVE_ASSETS.audio.churchBellClose, {
        loop: false,
        volume: 0.48,
        channel: "sfx",
      });
      await wait(500);
      if (!mountedRef.current || genRef.current !== gen) return;

      await playLines(controller, ["escape"], gen, 200);
      if (!mountedRef.current || genRef.current !== gen) return;

      skipActionRef.current = null;
      setBusy(false);
      setExitReady(true);
      onObjectiveChangeRef.current("Leave the church");
    },
    [playLines, wait],
  );

  // Strict Mode safe audio lifecycle — depends ONLY on [active, initialView]
  // so parent rerenders (caption/objective updates) NEVER tear down audio or reset beats!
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
          void playLines(audioRef.current, activeSequenceRef.current, g, 420);
        }
      });
    }

    const startBeat = async () => {
      if (initialView === "exterior") {
        onObjectiveChangeRef.current("Enter the church");
        controller.play(CHAPTER_FIVE_ASSETS.audio.outsideWind, {
          loop: true,
          volume: 0.3,
          channel: "ambience",
          fadeInMs: 900,
        });
        if (!playedSnowStepsRef.current) {
          playedSnowStepsRef.current = true;
          controller.play(CHAPTER_FIVE_ASSETS.audio.snowFootsteps, {
            loop: false,
            volume: 0.45,
            channel: "sfx",
          });
        }
        await wait(600);
        if (!mountedRef.current || genRef.current !== gen) return;
        await playLines(controller, ["arrival"], gen, 250);
      } else if (initialView === "entrance") {
        onObjectiveChangeRef.current("Open the church door");
        controller.play(CHAPTER_FIVE_ASSETS.audio.outsideWind, {
          loop: true,
          volume: 0.3,
          channel: "ambience",
          fadeInMs: 800,
        });
      } else if (
        initialView === "interior" ||
        initialView === "bell_rope" ||
        initialView === "altar" ||
        initialView === "photograph" ||
        initialView === "bellkeeper_emerges" ||
        initialView === "bellkeeper_facing" ||
        initialView === "stairs" ||
        initialView === "mechanism" ||
        initialView === "tower_interior"
      ) {
        // Use church-ambience.mp3 (verified clean room tone with NO footsteps;
        // church-ambience-alt.mp3 contains echoing footsteps in the source file).
        controller.play(CHAPTER_FIVE_ASSETS.audio.churchAmbience, {
          loop: true,
          volume: 0.3,
          channel: "ambience",
          fadeInMs: 800,
        });
        if (initialView === "stairs" || initialView === "mechanism") {
          controller.play(CHAPTER_FIVE_ASSETS.audio.mechanismRunning, {
            loop: true,
            volume: initialView === "mechanism" ? 0.28 : 0.22,
            channel: "ambience",
            fadeInMs: 800,
          });
        }
        if (initialView === "interior") {
          onObjectiveChangeRef.current("Explore the church");
        } else if (initialView === "bell_rope") {
          onObjectiveChangeRef.current("Inspect the bell rope");
        } else if (initialView === "altar") {
          onObjectiveChangeRef.current("Examine the altar");
        } else if (initialView === "photograph") {
          onObjectiveChangeRef.current("Examine the photograph");
        } else if (initialView === "bellkeeper_emerges") {
          await runMeetBellkeeper(controller, gen);
        } else if (initialView === "bellkeeper_facing") {
          onObjectiveChangeRef.current("Inspect the church altar");
        } else if (initialView === "stairs") {
          onObjectiveChangeRef.current("Inspect the bell mechanism");
        } else if (initialView === "mechanism") {
          onObjectiveChangeRef.current("Align the three gears");
          await playLines(controller, ["gearInstruction"], gen, 350);
        } else if (initialView === "tower_interior") {
          onObjectiveChangeRef.current("Speak with the Bellkeeper");
        }
      } else if (initialView === "mechanism_awakes") {
        controller.play(CHAPTER_FIVE_ASSETS.audio.churchAmbience, {
          loop: true,
          volume: 0.28,
          channel: "ambience",
          fadeInMs: 600,
        });
        await runMechanismAwakes(controller, gen);
      } else if (initialView === "exit") {
        onObjectiveChangeRef.current("Find the man in red");
        controller.play(CHAPTER_FIVE_ASSETS.audio.outsideWind, {
          loop: true,
          volume: 0.32,
          channel: "ambience",
          fadeInMs: 900,
        });
        await playLines(controller, ["objective"], gen, 300);
      }
    };

    void startBeat();

    return () => {
      mountedRef.current = false;
      genRef.current += 1;
      clearTimers();
      controller.stopAll(120);
      if (audioRef.current === controller) audioRef.current = null;
      onReplayReadyRef.current?.(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, initialView]);

  const handleApproachEntrance = () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller) return;
    stopActiveDialogue(controller);
    stopMovementAudio(controller);
    controller.play(CHAPTER_FIVE_ASSETS.audio.snowFootsteps, {
      loop: false,
      volume: 0.45,
      channel: "sfx",
    });
    setView("entrance");
    onObjectiveChangeRef.current("Open the church door");
  };

  const handleOpenChurchDoor = async () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || busy) return;
    clearTimers();
    stopActiveDialogue(controller);
    stopMovementAudio(controller);
    const gen = ++genRef.current;
    setBusy(true);
    setDialogueActive(false);
    onCaptionRef.current("", "", "#94a3b8");

    controller.play(CHAPTER_FIVE_ASSETS.audio.churchDoorOpen, {
      loop: false,
      volume: 0.56,
      channel: "sfx",
    });
    controller.stop(CHAPTER_FIVE_ASSETS.audio.outsideWind, 1000);
    controller.play(CHAPTER_FIVE_ASSETS.audio.churchAmbience, {
      loop: true,
      volume: 0.3,
      channel: "ambience",
      fadeInMs: 1100,
    });

    await wait(850);
    if (!mountedRef.current || genRef.current !== gen) return;
    setBusy(false);
    setView("interior");
    onObjectiveChangeRef.current("Explore the church");

    // Play church footsteps ONCE on first entrance only
    if (!playedChurchStepsRef.current) {
      playedChurchStepsRef.current = true;
      controller.play(CHAPTER_FIVE_ASSETS.audio.churchFootsteps, {
        loop: false,
        volume: 0.4,
        channel: "sfx",
      });
    }
  };

  const handleGoToBellRope = () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || busy) return;
    clearTimers();
    stopActiveDialogue(controller);
    stopMovementAudio(controller);
    setDialogueActive(false);
    onCaptionRef.current("", "", "#94a3b8");
    setView("bell_rope");
    onObjectiveChangeRef.current("Inspect the bell rope");
  };

  const handleInspectRope = async () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || busy) return;
    clearTimers();
    stopActiveDialogue(controller);
    stopMovementAudio(controller);

    const gen = ++genRef.current;
    setBusy(true);
    setRopeInspected(true);

    // Play rope-movement.mp3 ONCE
    if (!playedRopeSfxRef.current || metRef.current) {
      playedRopeSfxRef.current = true;
      controller.play(CHAPTER_FIVE_ASSETS.audio.ropeMovement, {
        loop: false,
        volume: 0.46,
        channel: "sfx",
      });
    }

    skipActionRef.current = () => {
      setBusy(false);
      setDialogueActive(false);
      onCaptionRef.current("", "", "#94a3b8");
      if (!metRef.current) {
        const nextGen = ++genRef.current;
        void runMeetBellkeeper(controller, nextGen);
      } else {
        setView("interior");
        onObjectiveChangeRef.current("Inspect the church altar");
      }
    };

    await wait(550);
    if (!mountedRef.current || genRef.current !== gen) return;

    const ok = await playLines(controller, ["ropeWarning"], gen, 250);
    setBusy(false);
    if (!ok || !mountedRef.current || genRef.current !== gen) return;
    skipActionRef.current = null;

    if (!metRef.current) {
      await runMeetBellkeeper(controller, gen);
    } else {
      setView("interior");
      onObjectiveChangeRef.current("Inspect the church altar");
    }
  };

  const handleInspectAltar = () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || busy) return;
    clearTimers();
    stopActiveDialogue(controller);
    stopMovementAudio(controller);
    setDialogueActive(false);
    onCaptionRef.current("", "", "#94a3b8");
    controller.play(CHAPTER_FIVE_ASSETS.audio.lanternDown, {
      loop: false,
      volume: 0.48,
      channel: "sfx",
    });
    setView("altar");
    onObjectiveChangeRef.current("Examine the altar");
  };

  const handleInspectPhotograph = async () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || busy) return;
    clearTimers();
    stopActiveDialogue(controller);
    stopMovementAudio(controller);
    const gen = ++genRef.current;
    setView("photograph");
    onObjectiveChangeRef.current("Examine the photograph");

    // Play lantern placement sound once and wait 380ms before starting dialogue
    if (!photoRef.current) {
      controller.play(CHAPTER_FIVE_ASSETS.audio.lanternDown, {
        loop: false,
        volume: 0.42,
        channel: "sfx",
      });
      setPhotoCollected(true);
      photoRef.current = true;
      onDiscoverEvidenceRef.current("clockmaker_photograph");
      onSetFlagRef.current?.("clockmakerPhoto", true);
    }
    if (metRef.current && !photoDialogueRef.current) {
      await wait(380);
      if (!mountedRef.current || genRef.current !== gen) return;
      await runPhotographConversation(controller, gen);
    } else if (photoDialogueRef.current) {
      setStairsUnlocked(true);
      onObjectiveChangeRef.current("Climb the bell tower.");
    }
  };

  const handleReturnToNave = () => {
    markInteraction();
    const controller = audioRef.current;
    stopMovementAudio(controller);
    stopActiveDialogue(controller);
    setDialogueActive(false);
    onCaptionRef.current("", "", "#94a3b8");
    setView("interior");
    if (stairsUnlocked || (metRef.current && photoRef.current)) {
      setStairsUnlocked(true);
      onObjectiveChangeRef.current("Climb the bell tower.");
    } else if (metRef.current) {
      onObjectiveChangeRef.current("Inspect the church altar");
    } else {
      onObjectiveChangeRef.current("Inspect the bell rope");
    }
  };

  const handleClimbStairs = async () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller) return;
    clearTimers();
    stopActiveDialogue(controller);
    stopMovementAudio(controller);
    const gen = ++genRef.current;
    setBusy(false);
    setView("stairs");
    onObjectiveChangeRef.current("Inspect the bell mechanism");

    // Play staircase footsteps ONCE when climbing (non-blocking)
    if (!playedStairsStepsRef.current) {
      playedStairsStepsRef.current = true;
      controller.play(CHAPTER_FIVE_ASSETS.audio.staircaseCreak, {
        loop: false,
        volume: 0.48,
        channel: "sfx",
      });
    }
    controller.setTrackVolume(CHAPTER_FIVE_ASSETS.audio.mechanismRunning, 0.24);
    await wait(900);
    if (!mountedRef.current || genRef.current !== gen) return;
    stopMovementAudio(controller);
  };

  const handleEnterMechanism = async () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller) return;
    clearTimers();
    stopActiveDialogue(controller);
    stopMovementAudio(controller);
    const gen = ++genRef.current;
    setBusy(false);
    setView("mechanism");
    onObjectiveChangeRef.current("Align the three gears");
    controller.setTrackVolume(CHAPTER_FIVE_ASSETS.audio.mechanismRunning, 0.28);
    await playLines(controller, ["gearInstruction"], gen, 350);
  };

  const handleGearTurn = () => {
    markInteraction();
    audioRef.current?.play(CHAPTER_FIVE_ASSETS.audio.gearTurn, {
      loop: false,
      volume: 0.5,
      channel: "sfx",
    });
  };

  const handleGearSolved = async () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller) return;
    clearTimers();
    stopMovementAudio(controller);
    const gen = ++genRef.current;
    setPuzzleFrozen(true);
    onSetFlagRef.current?.("bellMechanismSolved", true);
    controller.play(CHAPTER_FIVE_ASSETS.audio.gearLock, {
      loop: false,
      volume: 0.52,
      channel: "sfx",
    });
    controller.stop(CHAPTER_FIVE_ASSETS.audio.mechanismRunning, 900);
    await wait(650);
    if (!mountedRef.current || genRef.current !== gen) return;
    controller.play(CHAPTER_FIVE_ASSETS.audio.mechanismStop, {
      loop: false,
      volume: 0.46,
      channel: "sfx",
    });
    setView("tower_interior");
    onObjectiveChangeRef.current("Speak with the Bellkeeper");
    await wait(700);
    if (!mountedRef.current || genRef.current !== gen) return;
    await runTowerConversationAndEscape(controller, gen);
  };

  const handleExitChurch = async () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller) return;
    clearTimers();
    stopActiveDialogue(controller);
    stopMovementAudio(controller);
    const gen = ++genRef.current;
    controller.stop(CHAPTER_FIVE_ASSETS.audio.churchAmbience, 900);
    controller.stop(CHAPTER_FIVE_ASSETS.audio.mechanismRunning, 600);
    controller.play(CHAPTER_FIVE_ASSETS.audio.churchDoorOpen, {
      loop: false,
      volume: 0.52,
      channel: "sfx",
    });
    controller.play(CHAPTER_FIVE_ASSETS.audio.outsideWind, {
      loop: true,
      volume: 0.34,
      channel: "ambience",
      fadeInMs: 1100,
    });
    setView("exit");
    onObjectiveChangeRef.current("Find the man in red");
    await wait(600);
    if (!mountedRef.current || genRef.current !== gen) return;
    await playLines(controller, ["objective"], gen, 300);
  };

  const handleFinishChapter = () => {
    markInteraction();
    stopMovementAudio(audioRef.current);
    stopActiveDialogue(audioRef.current);
    onSetFlagRef.current?.("chapter05Complete", true);
    setView("chapter_6_title");
    onObjectiveChangeRef.current("Chapter 6 — Coming Soon");
  };

  const handleSkipDialogue = () => {
    markInteraction();
    genRef.current += 1;
    clearTimers();
    stopActiveDialogue(audioRef.current);
    setDialogueActive(false);
    setBusy(false);
    onCaptionRef.current("", "", "#94a3b8");
    const nextAction = skipActionRef.current;
    skipActionRef.current = null;
    if (nextAction) {
      nextAction();
    }
  };

  const handleReplayDialogue = () => {
    markInteraction();
    const controller = audioRef.current;
    if (!controller || activeSequenceRef.current.length === 0) return;
    clearTimers();
    stopActiveDialogue(controller);
    const gen = ++genRef.current;
    void playLines(controller, activeSequenceRef.current, gen, 420);
  };

  // Emit live Chapter 5 debug snapshot for /dev
  useEffect(() => {
    if (!onDebugChangeRef.current) return;
    const available: string[] = [];
    if (view === "exterior") available.push("Approach church door");
    if (view === "entrance") available.push("Open church door");
    if (view === "interior") {
      if (stairsUnlocked || (metBellkeeper && photoCollected)) {
        available.push("Climb bell tower stairs");
      } else if (metBellkeeper) {
        available.push("Inspect altar");
      } else {
        available.push("Inspect the rope");
      }
    }
    if (view === "bell_rope") available.push("Inspect the rope", "Back to nave");
    if (view === "bellkeeper_emerges" && !busy) available.push("Speak with the Bellkeeper");
    if (view === "bellkeeper_facing" && !busy) available.push("Examine the altar");
    if (view === "altar") available.push(photoCollected ? "View photograph" : "Examine photograph", "Back to nave");
    if (view === "photograph" && !busy) {
      available.push(stairsUnlocked || metBellkeeper ? "Climb bell tower" : "Back — find the Bellkeeper");
    }
    if (view === "mechanism_awakes" && !busy) available.push("Climb bell tower stairs");
    if (view === "stairs" && !busy) available.push("Inspect bell mechanism");
    if (view === "mechanism") available.push("Align 3 gears");
    if (view === "tower_interior" && exitReady) available.push("Flee the church");
    if (view === "exit" && !busy) available.push("Find the man in red");

    const completed: string[] = [];
    if (ropeInspected) completed.push("ropeInspected");
    if (metBellkeeper) completed.push("metBellkeeper");
    if (photoCollected) completed.push("photoCollected");
    if (photoDialoguePlayed) completed.push("photoDialoguePlayed");
    if (stairsUnlocked) completed.push("stairsUnlocked");
    if (puzzleFrozen) completed.push("puzzleSolved");
    if (exitReady) completed.push("exitReady");

    const blockers: string[] = [];
    if (busy) blockers.push("busy=true");
    if (dialogueActive) blockers.push(`dialogue=${currentDialogueId ?? "active"}`);
    if (view === "interior" && !metBellkeeper && photoCollected) {
      blockers.push("must meet Bellkeeper via bell rope");
    }

    const telemetry = audioRef.current?.getTelemetry();
    onDebugChangeRef.current({
      view,
      dialogueId: currentDialogueId,
      objective: currentObjective,
      availableInteractions: available,
      completedInteractions: completed,
      activeAudio: telemetry?.tracks.map((t) => `${t.src} (${t.volume})`) ?? [],
      blockers,
    });
  }, [
    busy,
    currentDialogueId,
    currentObjective,
    dialogueActive,
    exitReady,
    metBellkeeper,
    photoCollected,
    photoDialoguePlayed,
    puzzleFrozen,
    ropeInspected,
    stairsUnlocked,
    view,
  ]);

  const currentImage = VIEW_IMAGES[view];
  const hintText = showInactivityHint ? VIEW_HINTS[view] : null;

  if (view === "chapter_6_title") {
    return (
      <div className="relative flex flex-1 flex-col items-center justify-center bg-black px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-md space-y-4"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-amber-400">
            Chapter 5 Complete
          </p>
          <h2 className="font-serif text-4xl text-zinc-50 sm:text-5xl">
            Chapter 6
          </h2>
          <p className="text-sm text-zinc-400">
            The snowy village waits ahead. Find the man in red—and don&apos;t accept anything he offers.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => onChapterCompleteRef.current?.()}
              className="rounded-full border border-amber-500/70 bg-amber-950/50 px-5 py-2 text-xs font-medium text-amber-100 hover:bg-amber-900/60"
            >
              Continue Story
            </button>
            <button
              type="button"
              onClick={() => {
                setView("exit");
                onObjectiveChangeRef.current("Find the man in red");
              }}
              className="rounded-full border border-zinc-700 bg-zinc-900/70 px-5 py-2 text-xs text-zinc-200 hover:border-zinc-500"
            >
              Back to Exit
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
          key={view}
          src={currentImage.src}
          alt={currentImage.alt}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65 }}
          className="absolute inset-0 h-full w-full object-cover object-center select-none"
          draggable={false}
        />
      </AnimatePresence>

      {/* Subtle cinematic vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.72)_100%)]" />

      {/* Subtle inactivity hint after 8 seconds */}
      <AnimatePresence>
        {hintText && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4 sm:bottom-28"
          >
            <div className="rounded-full border border-amber-500/45 bg-black/80 px-4 py-1.5 text-[11px] text-amber-100/95 shadow-lg backdrop-blur-md">
              {hintText}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick dialogue controls */}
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

      {/* Scene-specific interactive hotspots */}
      {view === "exterior" && (
        <Hotspot
          x="50%"
          y="58%"
          label="Approach church door"
          icon={<DoorOpen className="h-4 w-4 text-amber-300" />}
          onClick={handleApproachEntrance}
        />
      )}

      {view === "entrance" && (
        <Hotspot
          x="50%"
          y="55%"
          label="Open church door"
          icon={<DoorOpen className="h-4 w-4 text-amber-300" />}
          onClick={handleOpenChurchDoor}
          disabled={busy}
        />
      )}

      {view === "interior" && (
        <>
          {(stairsUnlocked || (metBellkeeper && photoCollected)) ? (
            <Hotspot
              x="50%"
              y="48%"
              label="Climb bell tower stairs"
              icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />}
              onClick={handleClimbStairs}
              disabled={busy}
            />
          ) : metBellkeeper ? (
            <Hotspot
              x="70%"
              y="56%"
              label="Inspect altar"
              icon={<Flame className="h-4 w-4 text-amber-300" />}
              onClick={handleInspectAltar}
              disabled={busy}
            />
          ) : (
            <Hotspot
              x="34%"
              y="54%"
              label="Inspect the rope"
              icon={<Hand className="h-4 w-4 text-amber-300" />}
              onClick={handleGoToBellRope}
              disabled={busy}
            />
          )}
        </>
      )}

      {view === "bell_rope" && (
        <>
          <Hotspot
            x="50%"
            y="52%"
            label="Inspect the rope"
            icon={<Hand className="h-4 w-4 text-amber-300" />}
            onClick={handleInspectRope}
            disabled={busy}
          />
          {!busy && (
            <BackButton onClick={handleReturnToNave} label="Back to nave" />
          )}
        </>
      )}

      {view === "bellkeeper_emerges" && !busy && (
        <Hotspot
          x="50%"
          y="60%"
          label="Speak with the Bellkeeper"
          icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />}
          onClick={() => {
            if (audioRef.current) {
              const gen = ++genRef.current;
              void runMeetBellkeeper(audioRef.current, gen);
            }
          }}
        />
      )}

      {view === "bellkeeper_facing" && !busy && (
        <Hotspot
          x="74%"
          y="60%"
          label="Examine the altar"
          icon={<Flame className="h-4 w-4 text-amber-300" />}
          onClick={handleInspectAltar}
        />
      )}

      {view === "altar" && (
        <>
          <Hotspot
            x="52%"
            y="54%"
            label={photoCollected ? "View photograph" : "Examine photograph"}
            icon={<Camera className="h-4 w-4 text-amber-300" />}
            onClick={handleInspectPhotograph}
          />
          <BackButton onClick={handleReturnToNave} label="Back to nave" />
        </>
      )}

      {view === "photograph" && !busy && (
        stairsUnlocked || (metBellkeeper && photoCollected) ? (
          <Hotspot
            x="50%"
            y="62%"
            label="Climb bell tower"
            icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />}
            onClick={handleClimbStairs}
          />
        ) : (
          <BackButton
            onClick={handleReturnToNave}
            label={metBellkeeper ? "Return to church" : "Back — inspect the bell rope"}
          />
        )
      )}

      {view === "mechanism_awakes" && (
        <Hotspot
          x="50%"
          y="58%"
          label="Climb bell tower stairs"
          icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />}
          onClick={handleClimbStairs}
        />
      )}

      {view === "stairs" && (
        <Hotspot
          x="50%"
          y="46%"
          label="Inspect bell mechanism"
          icon={<Cog className="h-4 w-4 text-amber-300" />}
          onClick={handleEnterMechanism}
        />
      )}

      {view === "mechanism" && (
        <GearAlignmentPuzzle
          disabled={puzzleFrozen}
          onTurn={handleGearTurn}
          onSolve={handleGearSolved}
        />
      )}

      {view === "tower_interior" && exitReady && (
        <Hotspot
          x="50%"
          y="64%"
          label="Flee the church"
          icon={<DoorOpen className="h-4 w-4 text-red-300" />}
          onClick={handleExitChurch}
        />
      )}

      {view === "exit" && !busy && (
        <Hotspot
          x="50%"
          y="60%"
          label="Find the man in red"
          icon={<ArrowUpRight className="h-4 w-4 text-amber-300" />}
          onClick={handleFinishChapter}
        />
      )}
    </div>
  );
}

function Hotspot({
  x,
  y,
  label,
  icon,
  onClick,
  disabled = false,
}: {
  x: string;
  y: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{ left: x, top: y }}
      className="group absolute z-20 inline-flex min-h-[44px] -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center gap-2 rounded-full border border-amber-400/75 bg-black/75 px-4 py-2 text-xs font-medium text-amber-50 shadow-[0_0_24px_rgba(0,0,0,0.65)] backdrop-blur-md transition hover:scale-105 hover:border-amber-200 hover:bg-amber-950/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-50"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20">
        {icon}
      </span>
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute left-4 bottom-24 z-20 inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-full border border-zinc-700/80 bg-black/75 px-4 py-2 text-xs text-zinc-200 backdrop-blur-md hover:border-amber-400 sm:left-6 sm:bottom-6"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
