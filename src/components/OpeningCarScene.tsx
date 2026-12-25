"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DoorOpen, FileText, KeyRound, Mail } from "lucide-react";
import type { ResolvedChoice } from "@/lib/sceneforge";
import type { MixerVolumes } from "@/lib/audio/config";
import {
  OPENING_ASSETS,
  OpeningAudioController,
} from "@/lib/audio/openingCues";

export type OpeningPhase =
  | "driving"
  | "engine_failure"
  | "broken"
  | "ignition_failed"
  | "radio_power_on"
  | "radio_tuning"
  | "radio_static_rise"
  | "radio_dialogue"
  | "radio_cutoff"
  | "silence"
  | "figure_appears"
  | "flicker"
  | "figure_disappears"
  | "exiting_door"
  | "walking"
  | "town_entrance";

interface PhasePlate {
  src: string;
  alt: string;
  fit: "cover" | "contain";
  camera: "drive" | "shudder" | "still" | "push" | "entrance";
}

const PHASE_PLATES: Record<OpeningPhase, PhasePlate> = {
  driving: {
    src: OPENING_ASSETS.scenes.driving,
    alt: "Driving at night through falling snow toward Christmas Town",
    fit: "cover",
    camera: "drive",
  },
  engine_failure: {
    src: OPENING_ASSETS.scenes.driving,
    alt: "Engine failing along the snowy forest road",
    fit: "cover",
    camera: "shudder",
  },
  broken: {
    src: OPENING_ASSETS.scenes.broken,
    alt: "Broken-down car dashboard in the cold dark",
    fit: "contain",
    camera: "still",
  },
  ignition_failed: {
    src: OPENING_ASSETS.scenes.broken,
    alt: "Ignition failing inside the stalled car",
    fit: "contain",
    camera: "shudder",
  },
  radio_power_on: {
    src: OPENING_ASSETS.scenes.broken,
    alt: "Dashboard radio powering on",
    fit: "contain",
    camera: "still",
  },
  radio_tuning: {
    src: OPENING_ASSETS.scenes.radioActive,
    alt: "Radio tuning across frequencies",
    fit: "cover",
    camera: "still",
  },
  radio_static_rise: {
    src: OPENING_ASSETS.scenes.radioActive,
    alt: "Radio static rising inside the cabin",
    fit: "cover",
    camera: "push",
  },
  radio_dialogue: {
    src: OPENING_ASSETS.scenes.radioActive,
    alt: "Active mysterious radio transmission",
    fit: "cover",
    camera: "push",
  },
  radio_cutoff: {
    src: OPENING_ASSETS.scenes.broken,
    alt: "Radio cuts off abruptly into stillness",
    fit: "contain",
    camera: "still",
  },
  silence: {
    src: OPENING_ASSETS.scenes.broken,
    alt: "Quiet cabin before the figure appears",
    fit: "contain",
    camera: "still",
  },
  figure_appears: {
    src: OPENING_ASSETS.scenes.figureAppears,
    alt: "A mysterious figure standing ahead in the headlights",
    fit: "cover",
    camera: "push",
  },
  flicker: {
    src: OPENING_ASSETS.scenes.figureAppears,
    alt: "Headlights flickering over the figure",
    fit: "cover",
    camera: "shudder",
  },
  figure_disappears: {
    src: OPENING_ASSETS.scenes.figureDisappears,
    alt: "Empty road after the figure disappears",
    fit: "contain",
    camera: "still",
  },
  exiting_door: {
    src: OPENING_ASSETS.scenes.figureDisappears,
    alt: "Opening the car door into the winter night",
    fit: "contain",
    camera: "still",
  },
  walking: {
    src: OPENING_ASSETS.scenes.townEntrance,
    alt: "Walking through snow toward the entrance",
    fit: "cover",
    camera: "push",
  },
  town_entrance: {
    src: OPENING_ASSETS.scenes.townEntrance,
    alt: "The iron entrance to Christmas Town under snowfall",
    fit: "cover",
    camera: "entrance",
  },
};

export function OpeningCarScene({
  active,
  mixer,
  audioMuted,
  choices,
  onSelectChoice,
  onCaption,
  onObjectiveChange,
}: {
  active: boolean;
  mixer: MixerVolumes;
  audioMuted: boolean;
  choices: ResolvedChoice[];
  onSelectChoice: (choiceId: string) => void;
  onCaption: (speaker: string, text: string, accent?: string) => void;
  onObjectiveChange: (objective: string) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<OpeningPhase>("driving");
  const [headlightFlash, setHeadlightFlash] = useState(false);

  const audioRef = useRef<OpeningAudioController | null>(null);
  const timersRef = useRef<number[]>([]);
  const startedRef = useRef(false);
  const actionLockRef = useRef<"none" | "ignition" | "exit">("none");
  const cancelledRef = useRef(false);

  const wait = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timersRef.current.push(id);
    });
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  // Preload all Chapter 01 scene plates so transitions never flash
  useEffect(() => {
    for (const src of Object.values(OPENING_ASSETS.scenes)) {
      const img = new Image();
      img.src = src;
    }
  }, []);

  // Keep live audio volumes & mute synced with mixer store
  useEffect(() => {
    audioRef.current?.setSettings(mixer, audioMuted);
  }, [mixer, audioMuted]);

  // Cancel sequence & unload audio cleanly on unmount
  useEffect(() => {
    cancelledRef.current = false;
    return () => {
      cancelledRef.current = true;
      clearTimers();
      audioRef.current?.stopAll(200);
    };
  }, [clearTimers]);

  // Steps 1–4: Loop car-driving + cabin-wind -> crossfade to engine-failure -> stop driving, keep cabin-wind -> wait for ignition click
  useEffect(() => {
    if (!active || startedRef.current) return;
    startedRef.current = true;

    const controller = new OpeningAudioController();
    controller.setSettings(mixer, audioMuted);
    audioRef.current = controller;

    void (async () => {
      onObjectiveChange("Christmas Eve — 11:47 PM");
      onCaption("", "", "#94a3b8");

      // 1. Loop car-driving.mp3 and cabin-wind.mp3
      controller.play(OPENING_ASSETS.audio.cabinWind, {
        loop: true,
        channel: "ambience",
        volume: 0.52,
        fadeInMs: 900,
      });
      controller.play(OPENING_ASSETS.audio.carDriving, {
        loop: true,
        channel: "ambience",
        volume: 0.65,
        fadeInMs: 600,
      });

      await wait(3400);
      if (cancelledRef.current) return;

      // 2. Crossfade driving audio into engine-failure.mp3
      setPhase("engine_failure");
      const engineFailDone = controller.playAndWait(
        OPENING_ASSETS.audio.engineFailure,
        { channel: "sfx", volume: 0.92, fallbackTimeoutMs: 7000 },
      );
      controller.stop(OPENING_ASSETS.audio.carDriving, 900);

      await engineFailDone;
      if (cancelledRef.current) return;

      // 3. Stop driving audio ensured, continue cabin wind, wait for player to click ignition
      controller.stop(OPENING_ASSETS.audio.carDriving, 200);
      setPhase("broken");
      onObjectiveChange("Try the ignition");
      onCaption("11:47 PM", "The engine died.", "#cbd5e1");
    })();
  }, [active, mixer, audioMuted, onCaption, onObjectiveChange, wait]);

  // Steps 5–13: Strict sequential radio & figure reveal sequence
  const handleTryIgnition = useCallback(() => {
    if (phase !== "broken" || actionLockRef.current !== "none") return;
    const controller = audioRef.current;
    if (!controller) return;
    actionLockRef.current = "ignition";

    void (async () => {
      // 5–6. Play ignition-failed.mp3 and wait for completion
      setPhase("ignition_failed");
      onObjectiveChange("Listen...");
      onCaption("Ignition", "Nothing. Won't turn over.", "#cbd5e1");

      await controller.playAndWait(OPENING_ASSETS.audio.ignitionFailed, {
        channel: "sfx",
        volume: 0.95,
        fallbackTimeoutMs: 5500,
      });
      if (cancelledRef.current) return;

      // 7. Play radio-power-on.mp3
      setPhase("radio_power_on");
      onCaption("", "", "#94a3b8");
      await controller.playAndWait(OPENING_ASSETS.audio.radioPowerOn, {
        channel: "sfx",
        volume: 0.9,
        fallbackTimeoutMs: 4000,
      });
      if (cancelledRef.current) return;

      // 8. Play radio-tuning.mp3 (transition to radio-active.webp)
      setPhase("radio_tuning");
      onObjectiveChange("Listen to the radio");
      await controller.playAndWait(OPENING_ASSETS.audio.radioTuning, {
        channel: "radio",
        volume: 0.72,
        fallbackTimeoutMs: 6500,
      });
      if (cancelledRef.current) return;

      // 9. Play radio-static-rise.mp3
      setPhase("radio_static_rise");
      await controller.playAndWait(OPENING_ASSETS.audio.radioStaticRise, {
        channel: "radio",
        volume: 0.65,
        fallbackTimeoutMs: 5500,
      });
      if (cancelledRef.current) return;

      // 10. Start quiet looping radio-static.mp3
      controller.play(OPENING_ASSETS.audio.radioStatic, {
        loop: true,
        channel: "radio",
        volume: 0.24,
        fadeInMs: 250,
      });

      // 11. Play Sarvam radio dialogue over the quiet static
      setPhase("radio_dialogue");
      onCaption(
        "104.3 FM",
        "Welcome to Christmas Town... Don't let the bell ring thirteen times.",
        "#f59e0b",
      );
      await controller.playAndWait(OPENING_ASSETS.audio.firstWhisper, {
        channel: "dialogue",
        volume: 1,
        fallbackTimeoutMs: 11_000,
      });
      if (cancelledRef.current) return;

      // 12. Stop static and play radio-cutoff.mp3
      setPhase("radio_cutoff");
      onCaption("", "", "#94a3b8");
      controller.stop(OPENING_ASSETS.audio.radioStatic, 180);
      await controller.playAndWait(OPENING_ASSETS.audio.radioCutoff, {
        channel: "sfx",
        volume: 0.9,
        fallbackTimeoutMs: 4000,
      });
      if (cancelledRef.current) return;

      // 13. Moment of silence before revealing the mysterious figure
      setPhase("silence");
      await wait(1350);
      if (cancelledRef.current) return;

      setPhase("figure_appears");
      await wait(2900);
      if (cancelledRef.current) return;

      // Flicker headlights -> transition to figure-disappears.webp
      setPhase("flicker");
      const flashSteps = [130, 110, 160, 120, 150];
      for (let i = 0; i < flashSteps.length; i += 1) {
        setHeadlightFlash(i % 2 === 0);
        await wait(flashSteps[i]);
        if (cancelledRef.current) return;
      }

      setHeadlightFlash(false);
      setPhase("figure_disappears");
      onObjectiveChange("Exit the car");
      actionLockRef.current = "none";
    })();
  }, [phase, onCaption, onObjectiveChange, wait]);

  // Steps 14–17: Door open -> crossfade cabin-wind to outside-wind -> snow-footsteps -> town-entrance + church-bell
  const handleExitCar = useCallback(() => {
    if (phase !== "figure_disappears" || actionLockRef.current !== "none") return;
    const controller = audioRef.current;
    if (!controller) return;
    actionLockRef.current = "exit";

    void (async () => {
      // 14. Play car-door-open.mp3
      setPhase("exiting_door");
      onObjectiveChange("Stepping outside");
      onCaption("", "", "#94a3b8");
      await controller.playAndWait(OPENING_ASSETS.audio.carDoorOpen, {
        channel: "sfx",
        volume: 0.95,
        fallbackTimeoutMs: 5500,
      });
      if (cancelledRef.current) return;

      // 15. Crossfade cabin wind into outside wind
      controller.crossfade(
        OPENING_ASSETS.audio.cabinWind,
        OPENING_ASSETS.audio.outsideWind,
        { loop: true, channel: "ambience", volume: 0.62 },
        1400,
      );

      // 16. Play snow-footsteps.mp3 during walking transition
      setPhase("walking");
      await controller.playAndWait(OPENING_ASSETS.audio.snowFootsteps, {
        channel: "sfx",
        volume: 0.92,
        fallbackTimeoutMs: 8500,
      });
      if (cancelledRef.current) return;

      // 17. Play church-bell.mp3 at the town entrance
      setPhase("town_entrance");
      onObjectiveChange("Enter Christmas Town");
      controller.play(OPENING_ASSETS.audio.churchBell, {
        channel: "bells",
        volume: 0.95,
      });
    })();
  }, [phase, onCaption, onObjectiveChange]);

  const plate = PHASE_PLATES[phase];
  const plaqueChoice = choices.find((c) => c.choice.id === "inspect_plaque");
  const mailChoice = choices.find((c) => c.choice.id === "check_maildrop");
  const gateChoice = choices.find((c) => c.choice.id === "follow_tracks");

  const cameraAnimate = prefersReducedMotion
    ? { scale: 1, x: 0, y: 0 }
    : plate.camera === "drive"
      ? { scale: [1.03, 1.07, 1.03], x: [0, -6, 4, 0], y: [0, 3, -2, 0] }
      : plate.camera === "shudder"
        ? { scale: 1.04, x: [-5, 5, -3, 3, 0], y: [2, -2, 1, 0] }
        : plate.camera === "push"
          ? { scale: [1.0, 1.08], x: 0, y: 0 }
          : plate.camera === "entrance"
            ? { scale: [1.04, 1.0], x: 0, y: 0 }
            : { scale: 1, x: 0, y: 0 };

  const cameraTransition =
    plate.camera === "drive"
      ? { duration: 6.5, repeat: Infinity, ease: "easeInOut" as const }
      : plate.camera === "shudder"
        ? { duration: 0.45, repeat: 2, ease: "easeInOut" as const }
        : plate.camera === "push"
          ? { duration: 6, ease: "easeOut" as const }
          : { duration: 2.2, ease: "easeOut" as const };

  return (
    <div className="relative h-full w-full flex-1 overflow-hidden bg-black select-none">
      {/* Two-layer crossfading plate handles both 16:9 and ultra-wide aspect ratios */}
      <AnimatePresence mode="sync">
        <motion.div
          key={plate.src}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.85 }}
          className="absolute inset-0 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={plate.src}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl brightness-50"
          />
          <motion.img
            src={plate.src}
            alt={plate.alt}
            animate={cameraAnimate}
            transition={cameraTransition}
            className={`relative h-full w-full ${
              plate.fit === "contain" ? "object-contain" : "object-cover"
            }`}
          />
        </motion.div>
      </AnimatePresence>

      {/* Headlight flicker blackout overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-75 ${
          headlightFlash ? "opacity-92" : "opacity-0"
        }`}
      />

      <div aria-hidden="true" className="vignette-overlay pointer-events-none absolute inset-0" />

      {/* Hotspot 1: Ignition (waits cleanly for player click) */}
      {phase === "broken" && (
        <button
          type="button"
          onClick={handleTryIgnition}
          style={{ left: "39%", top: "62%" }}
          className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 focus:outline-none"
        >
          <motion.span
            animate={prefersReducedMotion ? {} : { scale: [1, 1.1, 1] }}
            transition={{ duration: 1.9, repeat: Infinity }}
            className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/90 bg-black/70 text-amber-200 shadow-[0_0_32px_rgba(245,158,11,0.55)] backdrop-blur-md transition group-hover:scale-110"
          >
            <KeyRound className="h-6 w-6" />
          </motion.span>
          <span className="rounded-full border border-amber-600/60 bg-black/85 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-amber-100">
            Try Ignition
          </span>
        </button>
      )}

      {/* Hotspot 2: Exit Car (after figure disappears) */}
      {phase === "figure_disappears" && (
        <button
          type="button"
          onClick={handleExitCar}
          style={{ left: "50%", top: "66%" }}
          className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 focus:outline-none"
        >
          <motion.span
            animate={prefersReducedMotion ? {} : { scale: [1, 1.1, 1] }}
            transition={{ duration: 1.9, repeat: Infinity }}
            className="flex h-14 w-14 items-center justify-center rounded-full border border-red-400/90 bg-black/70 text-red-100 shadow-[0_0_34px_rgba(239,68,68,0.55)] backdrop-blur-md transition group-hover:scale-110"
          >
            <DoorOpen className="h-6 w-6" />
          </motion.span>
          <span className="rounded-full border border-red-700/70 bg-black/85 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-red-100">
            Exit Car
          </span>
        </button>
      )}

      {/* Hotspot 3: Town Entrance choices wired straight to SceneForge */}
      {phase === "town_entrance" && (
        <>
          {plaqueChoice?.available && (
            <button
              type="button"
              onClick={() => onSelectChoice(plaqueChoice.choice.id)}
              style={{ left: "24%", top: "54%" }}
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 focus:outline-none"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-300/70 bg-black/65 text-zinc-100 backdrop-blur-md transition group-hover:scale-110 group-hover:border-amber-400">
                <FileText className="h-4 w-4" />
              </span>
              <span className="rounded-full border border-zinc-700/80 bg-black/80 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-zinc-100">
                Welcome Plaque
              </span>
            </button>
          )}

          {mailChoice?.available && (
            <button
              type="button"
              onClick={() => onSelectChoice(mailChoice.choice.id)}
              style={{ left: "76%", top: "56%" }}
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 focus:outline-none"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-300/70 bg-black/65 text-zinc-100 backdrop-blur-md transition group-hover:scale-110 group-hover:border-amber-400">
                <Mail className="h-4 w-4" />
              </span>
              <span className="rounded-full border border-zinc-700/80 bg-black/80 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-zinc-100">
                Mail Drop
              </span>
            </button>
          )}

          {gateChoice?.available && (
            <button
              type="button"
              onClick={() => onSelectChoice(gateChoice.choice.id)}
              style={{ left: "50%", top: "48%" }}
              className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 focus:outline-none"
            >
              <motion.span
                animate={prefersReducedMotion ? {} : { scale: [1, 1.09, 1] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/90 bg-black/70 text-amber-100 shadow-[0_0_36px_rgba(245,158,11,0.5)] backdrop-blur-md transition group-hover:scale-110"
              >
                <DoorOpen className="h-6 w-6" />
              </motion.span>
              <span className="rounded-full border border-amber-700/70 bg-black/85 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-amber-100">
                Enter Christmas Town
              </span>
            </button>
          )}
        </>
      )}
    </div>
  );
}
