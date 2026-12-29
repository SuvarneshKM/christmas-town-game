"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Disc3,
  DoorOpen,
  Hammer,
  KeyRound,
  MapPin,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { MixerVolumes } from "@/lib/audio/config";
import { OpeningAudioController } from "@/lib/audio/openingCues";
import {
  CHAPTER_THREE_ASSETS,
  CHAPTER_THREE_SUBTITLES,
  type ChapterThreeView,
} from "@/lib/audio/chapterThreeCues";

const VIEW_IMAGES: Record<ChapterThreeView, { src: string; alt: string }> = {
  interior: { src: CHAPTER_THREE_ASSETS.scenes.interior, alt: "Warm cluttered interior of the Toymaker's workshop" },
  working: { src: CHAPTER_THREE_ASSETS.scenes.toymakerWorking, alt: "The Toymaker bent over his workbench carving wood" },
  miniature: { src: CHAPTER_THREE_ASSETS.scenes.miniatureTown, alt: "Detailed miniature model of Christmas Town" },
  shelf: { src: CHAPTER_THREE_ASSETS.scenes.figurineShelf, alt: "Shelves lined with carved wooden figurines" },
  music_open: { src: CHAPTER_THREE_ASSETS.scenes.musicBoxOpen, alt: "Open brass and wood music box turning slowly" },
  music_closed: { src: CHAPTER_THREE_ASSETS.scenes.musicBoxClosed, alt: "Closed wooden music box vibrating faintly" },
  player_figurine: { src: CHAPTER_THREE_ASSETS.scenes.playerFigurine, alt: "Unfinished wooden figurine shaped like you" },
  toymaker_facing: { src: CHAPTER_THREE_ASSETS.scenes.toymakerFacing, alt: "The Toymaker looking directly at you" },
  drawer: { src: CHAPTER_THREE_ASSETS.scenes.figurineDrawer, alt: "Open wooden drawer packed with identical figurines" },
  key_table: { src: CHAPTER_THREE_ASSETS.scenes.postOfficeKey, alt: "Tarnished brass post office key resting on the table" },
  chapter_4_title: { src: CHAPTER_THREE_ASSETS.scenes.interior, alt: "Stepping back out into the snow" },
};

export function ChapterThreeScene({
  active,
  mixer,
  audioMuted,
  initialView = "interior",
  hasBrassKey = false,
  onDiscoverEvidence,
  onPickupKey,
  onCaption,
  onObjectiveChange,
  onReplayReady,
  onReplayConversationReady,
  onChapterComplete,
}: {
  active: boolean;
  mixer: MixerVolumes;
  audioMuted: boolean;
  initialView?: ChapterThreeView;
  hasBrassKey?: boolean;
  onDiscoverEvidence: (evidenceId: string) => void;
  onPickupKey: () => void;
  onCaption: (speaker: string, text: string, accent?: string) => void;
  onObjectiveChange: (objective: string) => void;
  onReplayReady?: (fn: (() => void) | null) => void;
  onReplayConversationReady?: (fn: (() => void) | null) => void;
  onChapterComplete?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [view, setView] = useState<ChapterThreeView>(initialView);
  const [keyReady, setKeyReady] = useState(initialView === "key_table");
  const [keyTaken, setKeyTaken] = useState(hasBrassKey);
  const [exitReady, setExitReady] = useState(hasBrassKey);
  const [inspectedMiniatureTown, setInspectedMiniatureTown] = useState(false);
  const [inspectedFigurineShelf, setInspectedFigurineShelf] = useState(false);
  const [scarePlayed, setScarePlayed] = useState(false);
  const [boxClosed, setBoxClosed] = useState(initialView === "music_closed");

  const audioRef = useRef<OpeningAudioController | null>(null);
  const muffledCtxRef = useRef<AudioContext | null>(null);
  const muffledSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(false);
  const genRef = useRef(0);
  const workbenchStartedRef = useRef(false);
  const conversationLockRef = useRef(false);
  const exitLockRef = useRef(false);
  const visitedRef = useRef<Set<string>>(new Set());
  const activeVoiceSrcRef = useRef<string | null>(null);

  const mixerRef = useRef(mixer);
  const mutedRef = useRef(audioMuted);

  const stopMuffledMusicBox = useCallback(() => {
    try {
      muffledSourceRef.current?.stop();
      muffledSourceRef.current?.disconnect();
    } catch {
      // Ignore already stopped
    }
    muffledSourceRef.current = null;
    if (muffledCtxRef.current) {
      void muffledCtxRef.current.close().catch(() => {});
      muffledCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    mixerRef.current = mixer;
    mutedRef.current = audioMuted;
    audioRef.current?.setSettings(mixer, audioMuted);
    if (audioMuted) stopMuffledMusicBox();
  }, [mixer, audioMuted, stopMuffledMusicBox]);

  useEffect(() => {
    for (const src of Object.values(CHAPTER_THREE_ASSETS.scenes)) {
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

  const speak = useCallback(
    async (
      controller: OpeningAudioController,
      line: (typeof CHAPTER_THREE_SUBTITLES)[keyof typeof CHAPTER_THREE_SUBTITLES],
      gen: number,
      pauseAfterMs = 260,
    ): Promise<boolean> => {
      if (!mountedRef.current || genRef.current !== gen) return false;
      activeVoiceSrcRef.current = line.src;
      controller.setDucking(0.32, 280);
      onCaption(line.speaker, line.text, line.accent);
      await controller.playAndWait(line.src, {
        channel: "dialogue",
        volume: 1,
        fallbackTimeoutMs: 12_000,
      });
      if (!mountedRef.current || genRef.current !== gen) return false;
      if (pauseAfterMs > 0) await wait(pauseAfterMs);
      return mountedRef.current && genRef.current === gen;
    },
    [onCaption, wait],
  );

  const runWorkbenchSequence = useCallback(
    async (controller: OpeningAudioController, forceReplay = false) => {
      if (workbenchStartedRef.current && !forceReplay) return;
      workbenchStartedRef.current = true;
      conversationLockRef.current = true;
      genRef.current += 1;
      const gen = genRef.current;

      onObjectiveChange("Speak with the Toymaker");
      // Stop carving loop and lay tool down
      controller.stop(CHAPTER_THREE_ASSETS.audio.woodCarving, 150);
      await controller.playAndWait(CHAPTER_THREE_ASSETS.audio.carvingToolDown, {
        channel: "sfx",
        volume: 0.9,
        fallbackTimeoutMs: 3500,
      });
      if (!mountedRef.current || genRef.current !== gen) {
        conversationLockRef.current = false;
        return;
      }

      setView("player_figurine");
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.playerMe, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerEasier, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.playerWhat, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerFace, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.playerMet, gen))) return;

      setView("toymaker_facing");
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerMoreTimes, gen))) return;

      // Drawer opens -> reveal duplicate figurines
      await controller.playAndWait(CHAPTER_THREE_ASSETS.audio.drawerOpen, {
        channel: "sfx",
        volume: 0.92,
        fallbackTimeoutMs: 5000,
      });
      if (!mountedRef.current || genRef.current !== gen) return;

      setView("drawer");
      onDiscoverEvidence("repeated_visit_drawer");
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerAlwaysCome, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.playerPlace, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerNoEnd, gen, 450))) return;

      // Key placed on table
      await controller.playAndWait(CHAPTER_THREE_ASSETS.audio.keyOnTable, {
        channel: "sfx",
        volume: 0.95,
        fallbackTimeoutMs: 3500,
      });
      if (!mountedRef.current || genRef.current !== gen) return;

      setView("key_table");
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerPostOffice, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.playerWhatIsIt, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerLeftBehind, gen))) return;

      // Distant church bell + stop music box -> unsettling silence
      stopMuffledMusicBox();
      controller.stop(CHAPTER_THREE_ASSETS.audio.musicBox, 350);
      controller.play(CHAPTER_THREE_ASSETS.audio.churchBell, {
        channel: "bells",
        volume: 0.9,
      });
      await wait(1400);
      if (!mountedRef.current || genRef.current !== gen) return;

      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerNeedToGo, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.playerCarWait, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerForgetCar, gen))) return;
      if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerManInRed, gen, 250))) return;

      onCaption("", "", "#94a3b8");
      controller.setDucking(1, 700);
      setKeyReady(true);
      onObjectiveChange(keyTaken ? "Leave the workshop" : "Take the brass key");
      conversationLockRef.current = false;
    },
    [keyTaken, onCaption, onDiscoverEvidence, onObjectiveChange, speak, stopMuffledMusicBox, wait],
  );

  // Strict Mode safe audio lifecycle
  useEffect(() => {
    if (!active) return;
    mountedRef.current = true;
    workbenchStartedRef.current = false;
    conversationLockRef.current = false;
    genRef.current += 1;
    const gen = genRef.current;

    const controller = new OpeningAudioController();
    controller.setSettings(mixerRef.current, mutedRef.current);
    audioRef.current = controller;

    onReplayReady?.(() => {
      const src = activeVoiceSrcRef.current;
      if (src) controller.play(src, { channel: "dialogue", volume: 1 });
    });

    onReplayConversationReady?.(() => {
      void runWorkbenchSequence(controller, true);
    });

    // Continuous workshop ambience
    controller.play(CHAPTER_THREE_ASSETS.audio.workshopAmbience, {
      loop: true,
      channel: "ambience",
      volume: 0.44,
      fadeInMs: 1200,
    });

    if (initialView === "interior") {
      onObjectiveChange("Speak with the Toymaker");
      void (async () => {
        // Entrance chime + wooden door close + distant music box & carving
        controller.play(CHAPTER_THREE_ASSETS.audio.shopDoorChime, {
          channel: "sfx",
          volume: 0.72,
        });
        await wait(650);
        controller.play(CHAPTER_THREE_ASSETS.audio.woodenDoorClose, {
          channel: "sfx",
          volume: 0.85,
        });
        controller.play(CHAPTER_THREE_ASSETS.audio.musicBox, {
          loop: true,
          channel: "ambience",
          volume: 0.22,
          fadeInMs: 1800,
        });
        controller.play(CHAPTER_THREE_ASSETS.audio.woodCarving, {
          loop: true,
          channel: "sfx",
          volume: 0.42,
          fadeInMs: 900,
        });

        await wait(900);
        if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.playerHello, gen, 400))) return;

        setView("working");
        if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerDoor, gen, 350))) return;
        if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.playerWoman, gen, 250))) return;

        // Briefly stop carving
        controller.stop(CHAPTER_THREE_ASSETS.audio.woodCarving, 120);
        await wait(350);
        if (!(await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerDidShe, gen, 400))) return;

        // Resume carving
        controller.play(CHAPTER_THREE_ASSETS.audio.woodCarving, {
          loop: true,
          channel: "sfx",
          volume: 0.42,
          fadeInMs: 400,
        });
        onCaption("", "", "#94a3b8");
        controller.setDucking(1, 600);
        onObjectiveChange("Explore the workshop or approach the workbench");
      })();
    } else if (initialView === "working") {
      controller.play(CHAPTER_THREE_ASSETS.audio.musicBox, { loop: true, channel: "ambience", volume: 0.24 });
      controller.play(CHAPTER_THREE_ASSETS.audio.woodCarving, { loop: true, channel: "sfx", volume: 0.42 });
      onObjectiveChange("Explore the workshop or approach the workbench");
    } else if (initialView === "music_open") {
      controller.play(CHAPTER_THREE_ASSETS.audio.musicBox, { loop: true, channel: "ambience", volume: 0.56 });
      onObjectiveChange("Close the music box or return");
    } else if (initialView === "player_figurine") {
      void runWorkbenchSequence(controller, false);
    } else if (initialView === "key_table") {
      onObjectiveChange(hasBrassKey ? "Leave the workshop" : "Take the brass key");
    } else {
      onObjectiveChange("Explore the workshop");
    }

    return () => {
      mountedRef.current = false;
      genRef.current += 1;
      clearTimers();
      stopMuffledMusicBox();
      onReplayReady?.(null);
      onReplayConversationReady?.(null);
      controller.stopAll(200);
      if (audioRef.current === controller) audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, initialView]);

  const navigateWithWoodSteps = useCallback(
    (nextView: ChapterThreeView, objective?: string) => {
      if (conversationLockRef.current || exitLockRef.current) return;
      const controller = audioRef.current;
      controller?.play(CHAPTER_THREE_ASSETS.audio.woodenFootsteps, {
        channel: "sfx",
        volume: 0.7,
      });
      if (nextView === "music_open" && !boxClosed) {
        controller?.setTrackVolume(CHAPTER_THREE_ASSETS.audio.musicBox, 0.56, 700);
      } else {
        controller?.setTrackVolume(CHAPTER_THREE_ASSETS.audio.musicBox, 0.22, 700);
      }
      setView(nextView);
      if (objective) onObjectiveChange(objective);
    },
    [boxClosed, onObjectiveChange],
  );

  const getWorkshopObjective = useCallback(
    (mini: boolean, shelf: boolean, closed: boolean) => {
      const done = (mini ? 1 : 0) + (shelf ? 1 : 0) + (closed ? 1 : 0);
      return done >= 3 ? "Speak to the Toymaker" : `Investigate the workshop — ${done}/3`;
    },
    [],
  );

  const handleInspectMiniature = useCallback(() => {
    if (conversationLockRef.current || exitLockRef.current) return;
    const controller = audioRef.current;
    setInspectedMiniatureTown(true);
    navigateWithWoodSteps(
      "miniature",
      getWorkshopObjective(true, inspectedFigurineShelf, boxClosed),
    );
    onDiscoverEvidence("miniature_car_clue");
    if (!controller || visitedRef.current.has("miniature")) return;
    visitedRef.current.add("miniature");
    genRef.current += 1;
    const gen = genRef.current;
    void (async () => {
      await wait(450);
      await speak(controller, CHAPTER_THREE_SUBTITLES.playerCar, gen, 200);
      if (genRef.current === gen) {
        onCaption("", "", "#94a3b8");
        controller.setDucking(1, 500);
      }
    })();
  }, [boxClosed, getWorkshopObjective, inspectedFigurineShelf, navigateWithWoodSteps, onCaption, onDiscoverEvidence, speak, wait]);

  const handleInspectShelf = useCallback(() => {
    if (conversationLockRef.current || exitLockRef.current) return;
    const controller = audioRef.current;
    setInspectedFigurineShelf(true);
    navigateWithWoodSteps(
      "shelf",
      getWorkshopObjective(inspectedMiniatureTown, true, boxClosed),
    );
    onDiscoverEvidence("girl_figurine_clue");
    controller?.play(CHAPTER_THREE_ASSETS.audio.figurineMovement, {
      channel: "sfx",
      volume: 0.85,
    });
    if (!controller || visitedRef.current.has("shelf")) return;
    visitedRef.current.add("shelf");
    genRef.current += 1;
    const gen = genRef.current;
    void (async () => {
      await wait(500);
      await speak(controller, CHAPTER_THREE_SUBTITLES.playerGirl, gen, 200);
      if (genRef.current === gen) {
        onCaption("", "", "#94a3b8");
        controller.setDucking(1, 500);
      }
    })();
  }, [boxClosed, getWorkshopObjective, inspectedMiniatureTown, navigateWithWoodSteps, onCaption, onDiscoverEvidence, speak, wait]);

  const handleCloseMusicBox = useCallback(() => {
    if (boxClosed || conversationLockRef.current || exitLockRef.current) return;
    const controller = audioRef.current;
    if (!controller) return;
    setBoxClosed(true);
    setView("music_closed");
    onDiscoverEvidence("music_box_supernatural");
    onObjectiveChange(
      getWorkshopObjective(inspectedMiniatureTown, inspectedFigurineShelf, true),
    );

    if (scarePlayed) return;
    setScarePlayed(true);
    conversationLockRef.current = true;
    genRef.current += 1;
    const gen = genRef.current;

    void (async () => {
      // 1–3. Play lid closing sound & fade music box melody over 500ms
      controller.stop(CHAPTER_THREE_ASSETS.audio.musicBox, 500);
      await controller.playAndWait(CHAPTER_THREE_ASSETS.audio.musicBoxClose, {
        channel: "sfx",
        volume: 0.95,
        fallbackTimeoutMs: 3500,
      });
      if (!mountedRef.current || genRef.current !== gen) {
        conversationLockRef.current = false;
        return;
      }

      // 4–5. Reduce workshop ambience & hold ~800ms silence
      controller.setTrackVolume(CHAPTER_THREE_ASSETS.audio.workshopAmbience, 0.14, 400);
      await wait(800);
      if (!mountedRef.current || genRef.current !== gen) {
        conversationLockRef.current = false;
        return;
      }

      // 6. Subtle floorboard creak behind the player
      await controller.playAndWait(CHAPTER_THREE_ASSETS.audio.woodenFloorCreak, {
        channel: "sfx",
        volume: 0.78,
        fallbackTimeoutMs: 3000,
      });
      if (!mountedRef.current || genRef.current !== gen) {
        conversationLockRef.current = false;
        return;
      }

      // 7. Toymaker speaks from behind
      await speak(
        controller,
        CHAPTER_THREE_SUBTITLES.toymakerScareStop,
        gen,
        300,
      );
      if (!mountedRef.current || genRef.current !== gen) {
        conversationLockRef.current = false;
        return;
      }

      // 8. Slowly reveal Toymaker facing the player
      setView("toymaker_facing");
      await wait(650);
      if (!mountedRef.current || genRef.current !== gen) {
        conversationLockRef.current = false;
        return;
      }

      // 9. Ethan responds
      await speak(
        controller,
        CHAPTER_THREE_SUBTITLES.playerScareStanding,
        gen,
        250,
      );
      if (!mountedRef.current || genRef.current !== gen) {
        conversationLockRef.current = false;
        return;
      }

      // 10–11. Return to workshop view & restore ambience without restarting music box
      onCaption("", "", "#94a3b8");
      controller.setDucking(1, 500);
      controller.setTrackVolume(CHAPTER_THREE_ASSETS.audio.workshopAmbience, 0.36, 700);
      setView("working");
      onObjectiveChange(
        getWorkshopObjective(inspectedMiniatureTown, inspectedFigurineShelf, true),
      );
      conversationLockRef.current = false;
    })();
  }, [boxClosed, getWorkshopObjective, inspectedFigurineShelf, inspectedMiniatureTown, onCaption, onDiscoverEvidence, onObjectiveChange, scarePlayed, speak, wait]);

  const handlePickupKey = useCallback(() => {
    if (keyTaken || !keyReady) return;
    const controller = audioRef.current;
    setKeyTaken(true);
    setExitReady(true);
    onPickupKey();
    controller?.play(CHAPTER_THREE_ASSETS.audio.keyPickup, {
      channel: "sfx",
      volume: 0.95,
    });
    onObjectiveChange("Leave the workshop");
  }, [keyReady, keyTaken, onObjectiveChange, onPickupKey]);

  const handleExitWorkshop = useCallback(() => {
    if (exitLockRef.current || !exitReady) return;
    const controller = audioRef.current;
    if (!controller) return;
    exitLockRef.current = true;
    genRef.current += 1;
    const gen = genRef.current;

    void (async () => {
      await speak(controller, CHAPTER_THREE_SUBTITLES.toymakerRemember, gen, 250);
      onCaption("", "", "#94a3b8");
      await controller.playAndWait(CHAPTER_THREE_ASSETS.audio.woodenFootsteps, {
        channel: "sfx",
        volume: 0.8,
        fallbackTimeoutMs: 4500,
      });
      if (!mountedRef.current) return;
      controller.play(CHAPTER_THREE_ASSETS.audio.woodenDoorOpen, {
        channel: "sfx",
        volume: 0.95,
      });
      await wait(550);
      controller.play(CHAPTER_THREE_ASSETS.audio.shopDoorChime, {
        channel: "sfx",
        volume: 0.88,
      });
      controller.crossfade(
        CHAPTER_THREE_ASSETS.audio.workshopAmbience,
        CHAPTER_THREE_ASSETS.audio.outsideWind,
        { loop: true, channel: "ambience", volume: 0.62 },
        1400,
      );
      await wait(1400);
      if (!mountedRef.current) return;

      stopMuffledMusicBox();
      controller.stopAll(1200);
      setView("chapter_4_title");
      onChapterComplete?.();
    })();
  }, [exitReady, onCaption, onChapterComplete, speak, stopMuffledMusicBox, wait]);

  const plate = VIEW_IMAGES[view];

  return (
    <div className="relative h-full w-full flex-1 overflow-hidden bg-black select-none">
      {/* Chapter 4 Title Card */}
      <AnimatePresence>
        {view === "chapter_4_title" && (
          <motion.div
            key="ch4-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.25 : 1.4 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center"
          >
            <p className="text-xs uppercase tracking-[0.34em] text-amber-300/75">
              Chapter 4
            </p>
            <h1 className="mt-3 font-serif text-5xl font-medium tracking-wide text-zinc-100 sm:text-6xl">
              The Forgotten Letter
            </h1>
            <p className="mt-6 text-xs uppercase tracking-[0.22em] text-zinc-500">
              End of Chapter 3
            </p>
            <button
              type="button"
              onClick={() => {
                setView("working");
                setExitReady(keyTaken);
                exitLockRef.current = false;
                workbenchStartedRef.current = false;
                conversationLockRef.current = false;
                onObjectiveChange("Explore the workshop or approach the workbench");
              }}
              className="mt-10 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950/70 px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-zinc-200 transition hover:border-amber-500 hover:text-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Chapter 3
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Two-layer framing gracefully handles 555x275 contact-sheet WebPs */}
      <AnimatePresence mode="sync">
        <motion.div
          key={plate.src}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.2 : 0.75 }}
          className="pointer-events-none absolute inset-0 overflow-hidden"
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
            animate={prefersReducedMotion ? { scale: 1 } : { scale: [1.0, 1.03] }}
            transition={{ duration: 9, ease: "easeOut" }}
            className="relative h-full w-full object-contain"
          />
        </motion.div>
      </AnimatePresence>

      <div aria-hidden="true" className="vignette-overlay pointer-events-none absolute inset-0" />

      {/* Workshop Exploration Hotspots */}
      {(view === "working" || view === "interior") && (
        <>
          <Hotspot
            x={22}
            y={56}
            label={inspectedMiniatureTown ? "Miniature Town ✓" : "Miniature Town"}
            accent={inspectedMiniatureTown ? "amber" : "zinc"}
            icon={<MapPin className="h-5 w-5" />}
            onClick={handleInspectMiniature}
          />
          <Hotspot
            x={38}
            y={38}
            label={inspectedFigurineShelf ? "Figurine Shelf ✓" : "Figurine Shelf"}
            accent={inspectedFigurineShelf ? "amber" : "zinc"}
            icon={<Sparkles className="h-5 w-5" />}
            onClick={handleInspectShelf}
          />
          <Hotspot
            x={76}
            y={54}
            label={boxClosed ? "Music Box ✓" : "Music Box"}
            accent={boxClosed ? "amber" : "zinc"}
            icon={<Disc3 className="h-5 w-5" />}
            onClick={() =>
              navigateWithWoodSteps(
                boxClosed ? "music_closed" : "music_open",
                boxClosed
                  ? getWorkshopObjective(inspectedMiniatureTown, inspectedFigurineShelf, true)
                  : "Close the music box or return",
              )
            }
          />
          <Hotspot
            x={54}
            y={52}
            label={
              inspectedMiniatureTown && inspectedFigurineShelf && boxClosed
                ? "Speak to the Toymaker"
                : "Workbench"
            }
            accent="amber"
            icon={<Hammer className="h-5 w-5" />}
            onClick={() => {
              if (!inspectedMiniatureTown || !inspectedFigurineShelf || !boxClosed) {
                onCaption(
                  "Ethan",
                  "Something in this workshop feels familiar. I should look around first.",
                  "#e2e8f0",
                );
                onObjectiveChange(
                  getWorkshopObjective(inspectedMiniatureTown, inspectedFigurineShelf, boxClosed),
                );
                return;
              }
              if (audioRef.current) {
                void runWorkbenchSequence(audioRef.current, false);
              }
            }}
          />
        </>
      )}

      {/* Music Box Close Lid Interaction */}
      {view === "music_open" && !boxClosed && (
        <Hotspot x={50} y={54} label="Close Lid" accent="red" icon={<Disc3 className="h-5 w-5" />} onClick={handleCloseMusicBox} />
      )}

      {/* Brass Key Pickup & Exit */}
      {view === "key_table" && keyReady && !keyTaken && (
        <Hotspot x={52} y={54} label="Take Brass Key" accent="amber" icon={<KeyRound className="h-5 w-5" />} onClick={handlePickupKey} />
      )}

      {exitReady && (view === "key_table" || view === "working") && (
        <Hotspot x={82} y={50} label="Exit Shop" accent="red" icon={<DoorOpen className="h-5 w-5" />} onClick={handleExitWorkshop} />
      )}

      {/* Clear Return Interaction on Optional Inspections */}
      {(view === "miniature" || view === "shelf" || view === "music_open" || view === "music_closed") && (
        <button
          type="button"
          onClick={() => navigateWithWoodSteps("working", "Explore the workshop or approach the workbench")}
          style={{ left: "14%", top: "78%" }}
          className="absolute z-20 min-h-[44px] -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border border-zinc-700/85 bg-black/80 px-4 py-2 text-xs uppercase tracking-[0.16em] text-zinc-200 backdrop-blur-md transition touch-manipulation hover:border-amber-400 hover:text-amber-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Workshop</span>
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
