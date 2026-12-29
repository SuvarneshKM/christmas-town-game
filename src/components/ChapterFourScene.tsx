"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Clock,
  DoorOpen,
  KeyRound,
  Lock,
  Mail,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import type { MixerVolumes } from "@/lib/audio/config";
import { OpeningAudioController } from "@/lib/audio/openingCues";
import {
  CHAPTER_FOUR_ASSETS,
  CHAPTER_FOUR_LETTER_LINES,
  type ChapterFourView,
} from "@/lib/audio/chapterFourCues";
import { PLAYER_GIFT_TAG, PLAYER_NAME } from "@/data/player";
import { useI18n } from "@/lib/i18n";
import { CombinationLockPuzzle } from "./CombinationLockPuzzle";

const VIEW_IMAGES: Record<ChapterFourView, { src: string; alt: string }> = {
  exterior: { src: CHAPTER_FOUR_ASSETS.scenes.exterior, alt: "Snowy exterior of the Christmas Town Post Office" },
  door: { src: CHAPTER_FOUR_ASSETS.scenes.door, alt: "Locked wooden entrance door to the Post Office" },
  interior: { src: CHAPTER_FOUR_ASSETS.scenes.interior, alt: "Lantern-lit Post Office interior with mail shelves and clock" },
  shelf: { src: CHAPTER_FOUR_ASSETS.scenes.shelf, alt: "Tall wooden mail sorting shelf stuffed with old letters" },
  clock: { src: CHAPTER_FOUR_ASSETS.scenes.clock, alt: "Post Office wall clock stopped at 11:47 PM" },
  mailbox_locked: { src: CHAPTER_FOUR_ASSETS.scenes.lockedMailbox, alt: "Locked private brass mailbox with combination latch" },
  mailbox_open: { src: CHAPTER_FOUR_ASSETS.scenes.openMailbox, alt: "Opened mailbox revealing a sealed envelope" },
  letter: { src: CHAPTER_FOUR_ASSETS.scenes.forgottenLetter, alt: "The Forgotten Letter lying open in warm lamplight" },
  red_figure: { src: CHAPTER_FOUR_ASSETS.scenes.redFigureDoor, alt: "A figure in red standing outside the frosted Post Office door" },
  empty_door: { src: CHAPTER_FOUR_ASSETS.scenes.emptyDoor, alt: "Empty snowy doorway after the visitor vanishes" },
  chapter_5_title: { src: CHAPTER_FOUR_ASSETS.scenes.emptyDoor, alt: "Stepping into the snow toward the Bellkeeper" },
};

export function ChapterFourScene({
  active,
  mixer,
  audioMuted,
  playerName,
  initialView = "exterior",
  hasBrassKey = false,
  onDiscoverEvidence,
  onCollectLetter,
  onCaption,
  onObjectiveChange,
  onReplayReady,
  onChapterComplete,
}: {
  active: boolean;
  mixer: MixerVolumes;
  audioMuted: boolean;
  playerName?: string;
  initialView?: ChapterFourView;
  hasBrassKey?: boolean;
  onDiscoverEvidence: (evidenceId: string) => void;
  onCollectLetter: () => void;
  onCaption: (speaker: string, text: string, accent?: string) => void;
  onObjectiveChange: (objective: string) => void;
  onReplayReady?: (fn: (() => void) | null) => void;
  onChapterComplete?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const { tr } = useI18n();
  const [view, setView] = useState<ChapterFourView>(initialView);
  const [doorAttempted, setDoorAttempted] = useState(false);
  const [doorUnlocking, setDoorUnlocking] = useState(false);
  const [mailboxDiscovered, setMailboxDiscovered] = useState(
    initialView === "mailbox_locked" || initialView === "mailbox_open" || initialView === "letter",
  );
  const [nameplateInspected, setNameplateInspected] = useState(
    initialView === "mailbox_open" || initialView === "letter",
  );
  const [clockStopped, setClockStopped] = useState(false);
  const [letterLineIdx, setLetterLineIdx] = useState<number>(-1);
  const [flashbackSrc, setFlashbackSrc] = useState<string | null>(null);
  const [letterDone, setLetterDone] = useState(false);
  const [exitReady, setExitReady] = useState(initialView === "empty_door");
  const [shelfClueVisible, setShelfClueVisible] = useState(false);

  const audioRef = useRef<OpeningAudioController | null>(null);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(false);
  const genRef = useRef(0);
  const visitedRef = useRef<Set<string>>(new Set());
  const mixerRef = useRef(mixer);
  const mutedRef = useRef(audioMuted);

  useEffect(() => {
    mixerRef.current = mixer;
    mutedRef.current = audioMuted;
    audioRef.current?.setSettings(mixer, audioMuted);
  }, [mixer, audioMuted]);

  useEffect(() => {
    for (const src of [
      ...Object.values(CHAPTER_FOUR_ASSETS.scenes),
      ...Object.values(CHAPTER_FOUR_ASSETS.flashbacks),
    ]) {
      const img = new Image();
      img.src = src;
    }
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

  const runVisitorSequence = useCallback(
    async (controller: OpeningAudioController, gen: number) => {
      setFlashbackSrc(null);
      setLetterDone(true);
      onCaption("", "", "#94a3b8");
      controller.stop(CHAPTER_FOUR_ASSETS.audio.memoryRumble, 1200);
      await wait(1400);
      if (!mountedRef.current || genRef.current !== gen) return;

      // Three door knocks -> red figure at door
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.audio.threeDoorKnocks, {
        channel: "sfx",
        volume: 0.95,
        fallbackTimeoutMs: 4000,
      });
      if (!mountedRef.current || genRef.current !== gen) return;

      setView("red_figure");
      await wait(2900);
      if (!mountedRef.current || genRef.current !== gen) return;

      // Empty doorway + church bell
      setView("empty_door");
      controller.play(CHAPTER_FOUR_ASSETS.audio.churchBell, {
        channel: "bells",
        volume: 0.9,
      });
      await wait(1200);
      if (!mountedRef.current || genRef.current !== gen) return;

      // Realization + Exit line
      onCaption("You", "That was me... I've been here before.", "#cbd5e1");
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.dialogue.memoryRealization, {
        channel: "dialogue",
        volume: 1,
        fallbackTimeoutMs: 9000,
      });
      if (!mountedRef.current || genRef.current !== gen) return;

      onCaption("You", "I need to find the Bellkeeper.", "#e2e8f0");
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.dialogue.exit, {
        channel: "dialogue",
        volume: 1,
        fallbackTimeoutMs: 9000,
      });
      if (!mountedRef.current || genRef.current !== gen) return;

      onCaption("", "", "#94a3b8");
      controller.setDucking(1, 600);
      setExitReady(true);
      onObjectiveChange("Find the Bellkeeper.");
    },
    [onCaption, onObjectiveChange, wait],
  );

  const runLetterSequence = useCallback(
    async (controller: OpeningAudioController) => {
      genRef.current += 1;
      const gen = genRef.current;
      setView("letter");
      setLetterDone(false);
      setLetterLineIdx(-1);
      setFlashbackSrc(null);
      onCollectLetter();
      onDiscoverEvidence("forgotten_letter_evidence");
      onObjectiveChange("Read the forgotten letter");

      controller.setDucking(0.3, 400);
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.audio.envelopeOpen, {
        channel: "sfx",
        volume: 0.92,
        fallbackTimeoutMs: 5000,
      });
      if (!mountedRef.current || genRef.current !== gen) return;

      // Subtle memory rumble underneath letter & flashbacks
      controller.play(CHAPTER_FOUR_ASSETS.audio.memoryRumble, {
        loop: true,
        channel: "ambience",
        volume: 0.34,
        fadeInMs: 1200,
      });

      for (let i = 0; i < CHAPTER_FOUR_LETTER_LINES.length; i += 1) {
        const line = CHAPTER_FOUR_LETTER_LINES[i];
        setLetterLineIdx(i);
        setFlashbackSrc(
          line.flashback ? CHAPTER_FOUR_ASSETS.flashbacks[line.flashback] : null,
        );
        await controller.playAndWait(line.src, {
          channel: "dialogue",
          volume: 1,
          fallbackTimeoutMs: 12_000,
        });
        if (!mountedRef.current || genRef.current !== gen) return;
        await wait(240);
        if (!mountedRef.current || genRef.current !== gen) return;
      }

      await runVisitorSequence(controller, gen);
    },
    [onCollectLetter, onDiscoverEvidence, onObjectiveChange, runVisitorSequence, wait],
  );

  const handleSkipLetter = useCallback(() => {
    const controller = audioRef.current;
    if (!controller) return;
    genRef.current += 1;
    const gen = genRef.current;
    for (const line of CHAPTER_FOUR_LETTER_LINES) {
      controller.stop(line.src, 60);
    }
    setLetterLineIdx(CHAPTER_FOUR_LETTER_LINES.length - 1);
    onCollectLetter();
    onDiscoverEvidence("forgotten_letter_evidence");
    void runVisitorSequence(controller, gen);
  }, [onCollectLetter, onDiscoverEvidence, runVisitorSequence]);

  // Strict Mode safe lifecycle
  useEffect(() => {
    if (!active) return;
    mountedRef.current = true;
    genRef.current += 1;
    const gen = genRef.current;

    const controller = new OpeningAudioController();
    controller.setSettings(mixerRef.current, mutedRef.current);
    audioRef.current = controller;

    onReplayReady?.(() => {
      if (view === "letter") {
        void runLetterSequence(controller);
      }
    });

    if (initialView === "exterior" || initialView === "door") {
      onObjectiveChange("Enter the Post Office");
      controller.play(CHAPTER_FOUR_ASSETS.audio.outsideWind, {
        loop: true,
        channel: "ambience",
        volume: 0.56,
        fadeInMs: 900,
      });
      if (initialView === "exterior") {
        void (async () => {
          controller.play(CHAPTER_FOUR_ASSETS.audio.snowFootsteps, {
            channel: "sfx",
            volume: 0.72,
          });
          await wait(900);
          if (!mountedRef.current || genRef.current !== gen) return;
          onCaption("You", "The post office... this must be it.", "#e2e8f0");
          await controller.playAndWait(CHAPTER_FOUR_ASSETS.dialogue.arrival, {
            channel: "dialogue",
            volume: 1,
            fallbackTimeoutMs: 8000,
          });
          if (mountedRef.current && genRef.current === gen) {
            onCaption("", "", "#94a3b8");
          }
        })();
      }
    } else {
      controller.play(CHAPTER_FOUR_ASSETS.audio.postOfficeAmbience, {
        loop: true,
        channel: "ambience",
        volume: 0.42,
        fadeInMs: 1000,
      });
      if (initialView === "letter") {
        void runLetterSequence(controller);
      } else if (initialView === "red_figure") {
        void runVisitorSequence(controller, gen);
      } else if (initialView === "empty_door") {
        onObjectiveChange("Find the Bellkeeper.");
      } else {
        onObjectiveChange("Find your letter inside the Post Office");
      }
    }

    return () => {
      mountedRef.current = false;
      genRef.current += 1;
      clearTimers();
      onReplayReady?.(null);
      controller.stopAll(200);
      if (audioRef.current === controller) audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, initialView]);

  const handleTryLockedDoor = useCallback(() => {
    const controller = audioRef.current;
    setDoorAttempted(true);
    controller?.play(CHAPTER_FOUR_ASSETS.audio.lockedDoorHandle, {
      channel: "sfx",
      volume: 0.9,
    });
    onObjectiveChange(
      hasBrassKey ? "Use the brass key to unlock the door" : "Locked — requires brass key",
    );
  }, [hasBrassKey, onObjectiveChange]);

  const handleUseBrassKey = useCallback(() => {
    if (!hasBrassKey || doorUnlocking) return;
    const controller = audioRef.current;
    if (!controller) return;
    setDoorUnlocking(true);

    void (async () => {
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.audio.keyInsert, {
        channel: "sfx",
        volume: 0.9,
        fallbackTimeoutMs: 2500,
      });
      if (!mountedRef.current) return;
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.audio.lockTurn, {
        channel: "sfx",
        volume: 0.92,
        fallbackTimeoutMs: 4000,
      });
      if (!mountedRef.current) return;
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.audio.woodenDoorOpen, {
        channel: "sfx",
        volume: 0.95,
        fallbackTimeoutMs: 5500,
      });
      if (!mountedRef.current) return;

      controller.crossfade(
        CHAPTER_FOUR_ASSETS.audio.outsideWind,
        CHAPTER_FOUR_ASSETS.audio.postOfficeAmbience,
        { loop: true, channel: "ambience", volume: 0.42 },
        1400,
      );
      setDoorUnlocking(false);
      setView("interior");
      onObjectiveChange("Search the Post Office for your letter");
    })();
  }, [doorUnlocking, hasBrassKey, onObjectiveChange]);

  const handleInspectShelf = useCallback(() => {
    const controller = audioRef.current;
    setView("shelf");
    setShelfClueVisible(true);
    controller?.play(CHAPTER_FOUR_ASSETS.audio.letterRustle, {
      channel: "sfx",
      volume: 0.88,
    });
    if (!controller || visitedRef.current.has("shelf")) return;
    visitedRef.current.add("shelf");
    genRef.current += 1;
    const gen = genRef.current;
    void (async () => {
      await wait(450);
      if (!mountedRef.current || genRef.current !== gen) return;
      onCaption("You", "Why hasn't anyone collected these?", "#e2e8f0");
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.dialogue.letters, {
        channel: "dialogue",
        volume: 1,
        fallbackTimeoutMs: 7000,
      });
      if (mountedRef.current && genRef.current === gen) onCaption("", "", "#94a3b8");
    })();
  }, [onCaption, wait]);

  const handleInspectClock = useCallback(() => {
    const controller = audioRef.current;
    setClockStopped(false);
    setView("clock");
    if (!controller || visitedRef.current.has("clock")) {
      setClockStopped(true);
      return;
    }
    visitedRef.current.add("clock");
    genRef.current += 1;
    const gen = genRef.current;
    void (async () => {
      controller.play(CHAPTER_FOUR_ASSETS.audio.clockTicking, {
        loop: true,
        channel: "sfx",
        volume: 0.65,
      });
      await wait(2200);
      if (!mountedRef.current || genRef.current !== gen) {
        controller.stop(CHAPTER_FOUR_ASSETS.audio.clockTicking, 60);
        return;
      }
      controller.stop(CHAPTER_FOUR_ASSETS.audio.clockTicking, 25);
      setClockStopped(true);
      await wait(450);
      onCaption("You", "That time again...", "#cbd5e1");
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.dialogue.clock, {
        channel: "dialogue",
        volume: 1,
        fallbackTimeoutMs: 7000,
      });
      if (mountedRef.current && genRef.current === gen) onCaption("", "", "#94a3b8");
    })();
  }, [onCaption, wait]);

  const handleInspectMailbox = useCallback(() => {
    setMailboxDiscovered(true);
    setView("mailbox_locked");
    onObjectiveChange(
      nameplateInspected ? "Unlock your private mailbox" : "Inspect the mailbox nameplate",
    );
  }, [nameplateInspected, onObjectiveChange]);

  const handleInspectNameplate = useCallback(() => {
    const controller = audioRef.current;
    setNameplateInspected(true);
    onObjectiveChange("Unlock your private mailbox");
    if (!controller || visitedRef.current.has("mailbox")) return;
    visitedRef.current.add("mailbox");
    genRef.current += 1;
    const gen = genRef.current;
    void (async () => {
      await wait(220);
      if (!mountedRef.current || genRef.current !== gen) return;
      onCaption(PLAYER_NAME, "How do they know my name?", "#e2e8f0");
      await controller.playAndWait(CHAPTER_FOUR_ASSETS.dialogue.mailbox, {
        channel: "dialogue",
        volume: 1,
        fallbackTimeoutMs: 7000,
      });
      if (mountedRef.current && genRef.current === gen) onCaption("", "", "#94a3b8");
    })();
  }, [onCaption, onObjectiveChange, wait]);

  const handleUnlockMailbox = useCallback(() => {
    const controller = audioRef.current;
    void (async () => {
      await controller?.playAndWait(CHAPTER_FOUR_ASSETS.audio.mailboxOpen, {
        channel: "sfx",
        volume: 0.92,
        fallbackTimeoutMs: 4000,
      });
      if (mountedRef.current) {
        setView("mailbox_open");
        onObjectiveChange("Take the envelope");
      }
    })();
  }, [onObjectiveChange]);

  const handleExitPostOffice = useCallback(() => {
    const controller = audioRef.current;
    controller?.play(CHAPTER_FOUR_ASSETS.audio.woodenDoorOpen, {
      channel: "sfx",
      volume: 0.92,
    });
    controller?.crossfade(
      CHAPTER_FOUR_ASSETS.audio.postOfficeAmbience,
      CHAPTER_FOUR_ASSETS.audio.outsideWind,
      { loop: true, channel: "ambience", volume: 0.6 },
      1200,
    );
    window.setTimeout(() => {
      controller?.stopAll(1000);
      setView("chapter_5_title");
      onChapterComplete?.();
    }, 900);
  }, [onChapterComplete]);

  const plate = VIEW_IMAGES[view];
  const resolvedName = playerName?.trim() ? playerName.trim() : PLAYER_NAME;
  const nameplateText = playerName?.trim() ? `To ${playerName.trim()}` : PLAYER_GIFT_TAG;

  return (
    <div className="relative h-full w-full flex-1 overflow-hidden bg-black select-none">
      {/* Chapter 5 Title Card */}
      <AnimatePresence>
        {view === "chapter_5_title" && (
          <motion.div
            key="ch5-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.25 : 1.4 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center"
          >
            <p className="text-xs uppercase tracking-[0.34em] text-amber-300/75">
              Chapter 5
            </p>
            <h1 className="mt-3 font-serif text-5xl font-medium tracking-wide text-zinc-100 sm:text-6xl">
              The Bellkeeper
            </h1>
            <p className="mt-6 text-xs uppercase tracking-[0.22em] text-zinc-500">
              End of Chapter 4
            </p>
            <button
              type="button"
              onClick={() => {
                setView("interior");
                setExitReady(false);
                setLetterDone(false);
                onObjectiveChange("Search the Post Office for your letter");
              }}
              className="mt-10 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950/70 px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-zinc-200 transition hover:border-amber-500 hover:text-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Chapter 4
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Base 16:9 Scene Plate */}
      <AnimatePresence mode="sync">
        <motion.div
          key={plate.src}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.8 }}
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={plate.src}
            alt={plate.alt}
            className="h-full w-full object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {/* Desaturated Memory Flashback Overlay during Letter Narration */}
      <AnimatePresence>
        {flashbackSrc && view === "letter" && (
          <motion.div
            key={flashbackSrc}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.42 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.9 }}
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={flashbackSrc}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover grayscale contrast-125"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div aria-hidden="true" className="vignette-overlay pointer-events-none absolute inset-0" />

      {/* Exterior -> Approach Post Office (3-4 short footsteps) */}
      {view === "exterior" && (
        <Hotspot
          x={50}
          y={54}
          label="Approach Post Office"
          accent="amber"
          icon={<DoorOpen className="h-5 w-5" />}
          onClick={() => {
            audioRef.current?.play(CHAPTER_FOUR_ASSETS.audio.snowFootsteps, {
              channel: "sfx",
              volume: 0.72,
            });
            setView("door");
            onObjectiveChange("Enter the Post Office");
          }}
        />
      )}

      {/* Locked Door -> Progressive: Try Handle first, then Use Brass Key */}
      {view === "door" && (
        <>
          {!doorAttempted && (
            <Hotspot
              x={50}
              y={52}
              label="Try Door"
              accent="zinc"
              icon={<Lock className="h-5 w-5" />}
              onClick={handleTryLockedDoor}
            />
          )}
          {doorAttempted && hasBrassKey && (
            <Hotspot
              x={50}
              y={58}
              label="Use Brass Key"
              accent="amber"
              icon={<KeyRound className="h-5 w-5" />}
              onClick={handleUseBrassKey}
            />
          )}
          {doorAttempted && !hasBrassKey && (
            <Hotspot
              x={50}
              y={52}
              label="Locked — Requires Brass Key"
              accent="zinc"
              icon={<Lock className="h-5 w-5" />}
              onClick={handleTryLockedDoor}
            />
          )}
        </>
      )}

      {/* Interior — Progressive contextual actions (no 3 competing primary buttons) */}
      {view === "interior" && (
        <>
          <Hotspot
            x={82}
            y={46}
            label={mailboxDiscovered ? "Private Mailbox" : "Discover Mailbox"}
            icon={<Lock className="h-5 w-5" />}
            accent="amber"
            onClick={handleInspectMailbox}
          />
          {mailboxDiscovered && (
            <Hotspot
              x={72}
              y={22}
              label="Wall Clock"
              icon={<Clock className="h-5 w-5" />}
              accent="red"
              onClick={handleInspectClock}
            />
          )}
          {mailboxDiscovered && (
            <Hotspot
              x={16}
              y={46}
              label="Mail Shelf"
              icon={<Mail className="h-5 w-5" />}
              onClick={handleInspectShelf}
            />
          )}
        </>
      )}

      {/* Mail Sorting Shelf Clue */}
      {view === "shelf" && shelfClueVisible && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-20 -translate-x-1/2 rounded-full border border-amber-700/60 bg-black/82 px-5 py-2 text-xs italic text-amber-100 backdrop-blur-md">
          &ldquo;Your letter is where time stopped.&rdquo;
        </div>
      )}

      {/* Accurate 11:47 PM Clock Hand Overlay */}
      {view === "clock" && (
        <>
          <svg
            viewBox="0 0 1672 941"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            aria-hidden="true"
          >
            <g transform="translate(1228, 326)">
              <line x1="0" y1="0" x2="0" y2="-112" stroke="#16110e" strokeWidth="7" strokeLinecap="round" transform="rotate(282)" />
              <line x1="0" y1="0" x2="0" y2="-76" stroke="#16110e" strokeWidth="9" strokeLinecap="round" transform="rotate(353.5)" />
              <circle cx="0" cy="0" r="10" fill="#16110e" />
            </g>
          </svg>
          <div className="pointer-events-none fixed left-1/2 top-24 z-20 -translate-x-1/2">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-800/65 bg-black/85 px-4 py-1.5 font-mono text-xs tracking-[0.2em] text-red-200 backdrop-blur-md">
              <Clock className="h-3.5 w-3.5 text-red-400" />
              11:47 PM {clockStopped ? "· STOPPED" : ""}
            </span>
          </div>
        </>
      )}

      {/* Brass Nameplate ("To Ethan") -> Combination Lock Puzzle (1147) */}
      {view === "mailbox_locked" && !nameplateInspected && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4">
          <div className="rounded-lg border border-amber-500/70 bg-gradient-to-b from-[#6e5224]/95 via-[#4b3615]/95 to-[#2b1e0a]/95 px-8 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.75)]">
            <p className="font-serif text-lg tracking-[0.14em] text-amber-100 drop-shadow">
              {nameplateText}
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={handleInspectNameplate}
              className="min-h-[44px] rounded-full border border-amber-400/90 bg-black/80 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-amber-100 shadow-[0_0_24px_rgba(245,158,11,0.35)] backdrop-blur-md transition hover:scale-105 hover:bg-amber-950/60 touch-manipulation"
            >
              Inspect Nameplate
            </button>
          </div>
        </div>
      )}

      {view === "mailbox_locked" && nameplateInspected && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4">
          <p className="mb-3 rounded border border-amber-600/65 bg-gradient-to-b from-[#5d441d]/95 to-[#2f210c]/95 px-5 py-1.5 font-serif text-sm tracking-[0.12em] text-amber-100 shadow-lg">
            {nameplateText}
          </p>
          <CombinationLockPuzzle
            onDigitChange={() =>
              audioRef.current?.play(CHAPTER_FOUR_ASSETS.audio.combinationClick, {
                channel: "sfx",
                volume: 0.75,
              })
            }
            onUnlock={handleUnlockMailbox}
            onWrongAttempt={() =>
              audioRef.current?.play(CHAPTER_FOUR_ASSETS.audio.lockedDoorHandle, {
                channel: "sfx",
                volume: 0.45,
              })
            }
            onViewClock={handleInspectClock}
          />
        </div>
      )}

      {/* Mailbox Opened -> Take Envelope */}
      {view === "mailbox_open" && (
        <Hotspot
          x={50}
          y={54}
          label="Open Envelope"
          accent="amber"
          icon={<Mail className="h-6 w-6" />}
          onClick={() => audioRef.current && void runLetterSequence(audioRef.current)}
        />
      )}

      {/* Synchronized Forgotten Letter Parchment View */}
      {view === "letter" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center px-4 py-16">
          <div className="w-full max-w-xl rounded-2xl border border-amber-900/60 bg-[#120d09]/88 p-6 text-zinc-100 shadow-2xl backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-amber-900/40 pb-2 text-[11px] uppercase tracking-[0.22em] text-amber-300/80">
              <span>{nameplateText}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => audioRef.current && void runLetterSequence(audioRef.current)}
                  className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-200 hover:border-amber-400"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  Replay
                </button>
                {!letterDone && (
                  <button
                    type="button"
                    onClick={handleSkipLetter}
                    className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-200 hover:border-amber-400"
                  >
                    <SkipForward className="h-2.5 w-2.5" />
                    Skip
                  </button>
                )}
              </div>
            </div>
            <div className="max-h-[48vh] space-y-2 overflow-y-auto pr-1 font-serif text-base leading-relaxed sm:text-lg">
              <p className="font-serif text-lg italic text-amber-200">
                {tr(`Dear ${resolvedName},`)}
              </p>
              {CHAPTER_FOUR_LETTER_LINES.map((line, i) => (
                <p
                  key={line.id}
                  className={`transition-opacity duration-500 ${
                    i === letterLineIdx
                      ? "text-amber-100 opacity-100"
                      : i < letterLineIdx
                        ? "text-zinc-300 opacity-75"
                        : "text-zinc-600 opacity-35"
                  }`}
                >
                  {tr(line.text)}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Exit Post Office -> Chapter 5 */}
      {exitReady && view === "empty_door" && (
        <Hotspot
          x={50}
          y={54}
          label="Find the Bellkeeper"
          accent="red"
          icon={<DoorOpen className="h-6 w-6" />}
          onClick={handleExitPostOffice}
        />
      )}

      {/* Back to Interior from Inspections */}
      {(view === "shelf" || view === "clock" || view === "mailbox_locked") && (
        <button
          type="button"
          onClick={() => {
            audioRef.current?.stop(CHAPTER_FOUR_ASSETS.audio.clockTicking, 120);
            setView("interior");
            onObjectiveChange("Search the Post Office for your letter");
          }}
          style={{ left: "14%", top: "78%" }}
          className="absolute z-30 min-h-[44px] -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border border-zinc-700/85 bg-black/80 px-4 py-2 text-xs uppercase tracking-[0.16em] text-zinc-200 backdrop-blur-md transition touch-manipulation hover:border-amber-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Interior</span>
        </button>
      )}
    </div>
  );
}

function Hotspot({
  x,
  y,
  label,
  icon,
  accent = "zinc",
  onClick,
}: {
  x: number;
  y: number;
  label: string;
  icon: React.ReactNode;
  accent?: "amber" | "red" | "zinc";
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
      <span className={`flex h-12 w-12 items-center justify-center rounded-full border bg-black/68 backdrop-blur-md transition duration-200 group-hover:scale-110 ${ring}`}>
        {icon}
      </span>
      <span className="rounded-full border border-zinc-700/80 bg-black/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-100 whitespace-nowrap">
        {label}
      </span>
    </button>
  );
}
