"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Maximize2,
  Play,
  RotateCcw,
  Square,
  Subtitles,
  Volume2,
  X,
} from "lucide-react";
import { TRAILER_PLAYLIST } from "@/data/trailerPlaylist";
import { STORY_MANIFEST } from "@/data/story";
import { getCurrentObjective } from "@/data/objectives";
import { CHOICE_HOTSPOT_LAYOUTS } from "@/data/hotspots";
import {
  applyChoice,
  createInitialState,
  getAvailableChoices,
  getCurrentNode,
  validateManifest,
  type EngineState,
} from "@/lib/sceneforge";
import { audioManager } from "@/lib/audio/manager";
import {
  OPENING_AUDIO_LIST,
  OpeningAudioController,
} from "@/lib/audio/openingCues";
import {
  CHAPTER_TWO_AUDIO_LIST,
  type ChapterTwoView,
} from "@/lib/audio/chapterTwoCues";
import {
  CHAPTER_THREE_AUDIO_LIST,
  type ChapterThreeView,
} from "@/lib/audio/chapterThreeCues";
import {
  CHAPTER_FOUR_AUDIO_LIST,
  type ChapterFourView,
} from "@/lib/audio/chapterFourCues";
import {
  CHAPTER_FIVE_AUDIO_LIST,
  type ChapterFiveView,
} from "@/lib/audio/chapterFiveCues";
import {
  CHAPTER_SIX_AUDIO_LIST,
  type ChapterSixView,
} from "@/lib/audio/chapterSixCues";
import {
  CHAPTER_SEVEN_AUDIO_LIST,
  type ChapterSevenView,
} from "@/lib/audio/chapterSevenCues";
import {
  ChapterTwoScene,
  type ChapterTwoTelemetry,
} from "./ChapterTwoScene";
import { ChapterThreeScene } from "./ChapterThreeScene";
import { ChapterFourScene } from "./ChapterFourScene";
import { ChapterFiveScene, type ChapterFiveDebugSnapshot } from "./ChapterFiveScene";
import { ChapterSixScene } from "./ChapterSixScene";
import { ChapterSevenScene } from "./ChapterSevenScene";
import { useGameStore } from "@/store/gameStore";

export function DevToolsClient({
  missingAudioFiles,
  localAudioFiles,
}: {
  missingAudioFiles: { nodeId: string; lineId: string; src: string }[];
  localAudioFiles: { nodeId: string; lineId: string; src: string }[];
}) {
  const [simState, setSimState] = useState<EngineState>(() =>
    createInitialState(STORY_MANIFEST),
  );
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [ch2PreviewView, setCh2PreviewView] = useState<ChapterTwoView | null>(null);
  const [ch2Caption, setCh2Caption] = useState<string>("");
  const [ch2Volume, setCh2Volume] = useState(0.85);
  const [ch2Telemetry, setCh2Telemetry] = useState<ChapterTwoTelemetry | null>(null);
  const [ch3PreviewView, setCh3PreviewView] = useState<ChapterThreeView | null>(null);
  const [ch3Caption, setCh3Caption] = useState("");
  const [ch4PreviewView, setCh4PreviewView] = useState<ChapterFourView | null>(null);
  const [ch4Caption, setCh4Caption] = useState("");
  const [ch5PreviewView, setCh5PreviewView] = useState<ChapterFiveView | null>(null);
  const [ch5Caption, setCh5Caption] = useState("");
  const [ch5Debug, setCh5Debug] = useState<ChapterFiveDebugSnapshot | null>(null);
  const [ch5ResetKey, setCh5ResetKey] = useState(0);
  const [ch6PreviewView, setCh6PreviewView] = useState<ChapterSixView | null>(null);
  const [ch6Caption, setCh6Caption] = useState("");
  const [ch6Muted, setCh6Muted] = useState(false);
  const [ch7PreviewView, setCh7PreviewView] = useState<ChapterSevenView | null>(null);
  const [ch7Caption, setCh7Caption] = useState("");
  const [ch7GiftAccepted, setCh7GiftAccepted] = useState<boolean>(false);
  const [recordingMode, setRecordingMode] = useState(false);
  const [recordingBeatIdx, setRecordingBeatIdx] = useState(0);
  const [recordingKey, setRecordingKey] = useState(0);
  const [recordingCaption, setRecordingCaption] = useState<{
    speaker: string;
    text: string;
    accent?: string;
  } | null>(null);
  const [recordingSubtitles, setRecordingSubtitles] = useState(true);
  const [recordingHudVisible, setRecordingHudVisible] = useState(true);
  const recordingReplayRef = useRef<(() => void) | null>(null);
  const ch2ReplayConvRef = useRef<(() => void) | null>(null);
  const ch3ReplayConvRef = useRef<(() => void) | null>(null);
  const previewControllerRef = useRef<OpeningAudioController | null>(null);
  const resetLiveSave = useGameStore((s) => s.resetSave);
  const clearSavedGame = useGameStore((s) => s.clearSavedGame);
  const mixer = useGameStore((s) => s.mixer);
  const recordEvidence = useGameStore((s) => s.recordEvidence);
  const recordItem = useGameStore((s) => s.recordItem);

  function stopPreview() {
    previewControllerRef.current?.stopAll(100);
    previewControllerRef.current = null;
    setPreviewingId(null);
  }

  function playPreview(item: { id: string; src: string }) {
    stopPreview();
    const ctrl = new OpeningAudioController();
    previewControllerRef.current = ctrl;
    setPreviewingId(item.id);
    ctrl.play(item.src, {
      volume: ch2Volume,
      onEnd: () => {
        setPreviewingId((curr) => (curr === item.id ? null : curr));
      },
    });
  }

  const validation = useMemo(() => validateManifest(STORY_MANIFEST), []);
  const currentNode = getCurrentNode(STORY_MANIFEST, simState);
  const currentScene = STORY_MANIFEST.scenes[currentNode.sceneId];
  const resolvedChoices = getAvailableChoices(STORY_MANIFEST, simState);
  const objective = getCurrentObjective(simState);
  const activeBeat = TRAILER_PLAYLIST[recordingBeatIdx] ?? TRAILER_PLAYLIST[0];

  function openRecordingBeat(index: number) {
    stopPreview();
    setRecordingCaption(null);
    setRecordingBeatIdx(
      (index + TRAILER_PLAYLIST.length) % TRAILER_PLAYLIST.length,
    );
    setRecordingKey((k) => k + 1);
    setRecordingMode(true);
  }

  const nodesByScene = useMemo(() => {
    const grouped: Record<string, typeof STORY_MANIFEST.nodes[string][]> = {};
    for (const node of Object.values(STORY_MANIFEST.nodes)) {
      grouped[node.sceneId] = grouped[node.sceneId] ?? [];
      grouped[node.sceneId].push(node);
    }
    return grouped;
  }, []);

  function jumpToNode(nodeId: string) {
    const target = STORY_MANIFEST.nodes[nodeId];
    if (!target) return;
    setSimState((prev) => ({
      ...prev,
      currentNodeId: target.id,
      currentSceneId: target.sceneId,
      endingId: target.isEnding ? (target.endingId ?? target.id) : null,
      visitedNodeIds: prev.visitedNodeIds.includes(target.id)
        ? prev.visitedNodeIds
        : [...prev.visitedNodeIds, target.id],
      updatedAt: Date.now(),
    }));
  }

  function simulateChoice(choiceId: string) {
    try {
      const next = applyChoice(STORY_MANIFEST, simState, choiceId);
      setSimState(next.state);
    } catch {
      // Locked choice
    }
  }

  return (
    <div className="min-h-dvh bg-[#07090e] px-5 py-6 text-zinc-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-400">
              Development Only · Unavailable in Production
            </p>
            <h1 className="font-serif text-3xl text-zinc-50">
              Christmas Town — Dev Inspector
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => openRecordingBeat(0)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-600/80 bg-red-950/50 px-3 py-2 font-medium text-red-100 hover:bg-red-900/60"
            >
              <Clapperboard className="h-3.5 w-3.5" />
              Recording Mode
            </button>
            <Link
              href="/dev/voices"
              className="rounded-lg border border-amber-700/70 bg-amber-950/40 px-3 py-2 text-amber-100 hover:border-amber-400"
            >
              Voice Audition Studio
            </Link>
            <Link
              href="/dev/voice"
              className="rounded-lg border border-amber-700/70 bg-amber-950/40 px-3 py-2 text-amber-100 hover:border-amber-400"
            >
              Voice Director&apos;s Lab
            </Link>
            <Link
              href="/play"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 hover:border-amber-500"
            >
              Open /play
            </Link>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                setSimState(createInitialState(STORY_MANIFEST));
              }}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 hover:border-amber-500"
            >
              Start Ch 1
            </button>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                const ch2 = STORY_MANIFEST.nodes.square_hub;
                setSimState((prev) => ({
                  ...prev,
                  currentNodeId: ch2.id,
                  currentSceneId: ch2.sceneId,
                  bellCount: Math.max(1, prev.bellCount),
                  flags: {
                    ...prev.flags,
                    heard_frequency: true,
                    chapter_1_complete: true,
                  },
                  endingId: null,
                }));
                setCh2PreviewView("square");
              }}
              className="rounded-lg border border-amber-700/70 bg-amber-950/40 px-3 py-2 text-amber-100 hover:border-amber-400"
            >
              Start Ch 2
            </button>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                const ch5 = STORY_MANIFEST.nodes.church_entry;
                setSimState((prev) => ({
                  ...prev,
                  currentNodeId: ch5.id,
                  currentSceneId: ch5.sceneId,
                  inventory: Array.from(
                    new Set([
                      ...prev.inventory,
                      "brass_key",
                      "forgotten_letter_item",
                    ]),
                  ),
                  evidence: Array.from(
                    new Set([
                      ...prev.evidence,
                      "forgotten_letter_evidence",
                    ]),
                  ),
                  flags: {
                    ...prev.flags,
                    heard_frequency: true,
                    chapter_1_complete: true,
                    chapter_3_complete: true,
                    chapter_4_complete: true,
                  },
                  endingId: null,
                }));
                setCh5PreviewView("exterior");
              }}
              className="rounded-lg border border-sky-700/70 bg-sky-950/40 px-3 py-2 text-sky-100 hover:border-sky-400"
            >
              Start Ch 5
            </button>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                const ch6 = STORY_MANIFEST.nodes.santas_house_entry;
                setSimState((prev) => ({
                  ...prev,
                  currentNodeId: ch6.id,
                  currentSceneId: ch6.sceneId,
                  inventory: Array.from(
                    new Set([
                      ...prev.inventory,
                      "brass_key",
                      "forgotten_letter_item",
                    ]),
                  ),
                  evidence: Array.from(
                    new Set([
                      ...prev.evidence,
                      "forgotten_letter_evidence",
                      "clockmaker_photograph",
                    ]),
                  ),
                  flags: {
                    ...prev.flags,
                    heard_frequency: true,
                    chapter_1_complete: true,
                    chapter_3_complete: true,
                    chapter_4_complete: true,
                    chapter05Complete: true,
                  },
                  endingId: null,
                }));
                setCh6PreviewView("arrival");
              }}
              className="rounded-lg border border-red-700/70 bg-red-950/40 px-3 py-2 text-red-100 hover:border-red-400"
            >
              Start Ch 6
            </button>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                const ch7 = STORY_MANIFEST.nodes.clock_tower_entry;
                setSimState((prev) => ({
                  ...prev,
                  currentNodeId: ch7.id,
                  currentSceneId: ch7.sceneId,
                  inventory: Array.from(
                    new Set([
                      ...prev.inventory,
                      "brass_key",
                      "forgotten_letter_item",
                    ]),
                  ),
                  evidence: Array.from(
                    new Set([
                      ...prev.evidence,
                      "forgotten_letter_evidence",
                      "clockmaker_photograph",
                    ]),
                  ),
                  flags: {
                    ...prev.flags,
                    heard_frequency: true,
                    chapter_1_complete: true,
                    chapter_3_complete: true,
                    chapter_4_complete: true,
                    chapter05Complete: true,
                    chapter06Complete: true,
                    giftAccepted: ch7GiftAccepted,
                  },
                  endingId: null,
                }));
                setCh7PreviewView("start");
              }}
              className="rounded-lg border border-emerald-700/70 bg-emerald-950/40 px-3 py-2 text-emerald-100 hover:border-emerald-400"
            >
              Start Ch 7
            </button>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                setSimState(createInitialState(STORY_MANIFEST));
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 hover:border-zinc-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Simulator
            </button>
            <button
              type="button"
              onClick={() => {
                stopPreview();
                resetLiveSave();
                clearSavedGame();
              }}
              className="rounded-lg border border-red-900/70 bg-red-950/40 px-3 py-2 text-red-200 hover:bg-red-900/50"
            >
              Clear Save
            </button>
          </div>
        </header>

        {/* Automated Checks */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
              {validation.valid ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-red-400" />
              )}
              Graph Validation
            </div>
            <p className="mt-2 text-sm text-zinc-200">
              {validation.errors.length} broken transitions · {validation.warnings.length} unreachable/warnings
            </p>
            {(validation.errors.length > 0 || validation.warnings.length > 0) && (
              <ul className="mt-2 space-y-1 text-xs text-amber-300">
                {[...validation.errors, ...validation.warnings].map((issue, idx) => (
                  <li key={idx}>• {issue}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
              <Volume2 className="h-4 w-4 text-amber-400" />
              Audio Asset Check
            </div>
            <p className="mt-2 text-sm text-zinc-200">
              {localAudioFiles.length} local clip(s) found · {missingAudioFiles.length} missing path(s)
            </p>
            {missingAudioFiles.length > 0 && (
              <ul className="mt-2 space-y-1 font-mono text-[11px] text-red-300">
                {missingAudioFiles.map((m) => (
                  <li key={m.lineId}>
                    {m.nodeId}/{m.lineId}: {m.src}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Jump to Ending
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "ending_escape", label: "Escape" },
                { id: "ending_eternal_christmas", label: "Eternal Christmas" },
                { id: "ending_the_truth", label: "The Truth" },
              ].map((end) => (
                <button
                  key={end.id}
                  type="button"
                  onClick={() => jumpToNode(end.id)}
                  className="rounded-md border border-red-900/60 bg-red-950/30 px-2.5 py-1 text-xs text-red-100 hover:bg-red-900/50"
                >
                  {end.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Main Dev Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Scene Selector / Progression Map */}
          <aside className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 lg:col-span-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Story Progression Map ({Object.keys(STORY_MANIFEST.nodes).length} nodes)
            </h2>
            <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
              {Object.values(STORY_MANIFEST.scenes)
                .sort((a, b) => a.order - b.order)
                .map((scene) => (
                  <div key={scene.id} className="space-y-1">
                    <p className="text-[11px] font-medium text-amber-300">
                      {scene.order}. {scene.title} ({scene.clockLabel})
                    </p>
                    <div className="space-y-1 pl-2">
                      {(nodesByScene[scene.id] ?? []).map((node) => {
                        const active = node.id === currentNode.id;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => jumpToNode(node.id)}
                            className={`flex w-full items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-xs transition ${
                              active
                                ? "border-amber-500 bg-amber-950/35 text-amber-100"
                                : "border-zinc-800/80 bg-zinc-900/40 text-zinc-300 hover:border-zinc-700"
                            }`}
                          >
                            <span className="truncate font-mono text-[11px]">{node.id}</span>
                            {node.isEnding && (
                              <span className="ml-2 rounded bg-red-900/50 px-1.5 py-0.5 text-[9px] uppercase text-red-200">
                                Ending
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          </aside>

          {/* Scene Preview, Dialogue & Choice Simulator */}
          <section className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] text-zinc-500">
                    {currentScene.title} · {currentNode.atmosphere}
                  </p>
                  <h2 className="font-serif text-2xl text-zinc-50">{currentNode.title}</h2>
                </div>
                <span className="rounded-full border border-amber-700/60 bg-amber-950/30 px-2.5 py-1 text-[11px] text-amber-200">
                  Objective: {objective.headline}
                </span>
              </div>

              <div className="space-y-2 border-t border-zinc-800 pt-3">
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                  Dialogue & Audio Preview
                </p>
                {currentNode.lines.map((line) => (
                  <div
                    key={line.id}
                    className="rounded-lg border border-zinc-800/80 bg-zinc-900/50 p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-amber-200">
                        {STORY_MANIFEST.speakers[line.speaker].name}
                      </span>
                      {line.audio?.src && (
                        <button
                          type="button"
                          onClick={() => {
                            audioManager.unlock();
                            audioManager.replayVoice(
                              line.audio?.src,
                              line.id,
                              line.speaker === "radio_voice",
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-200 hover:bg-amber-800/50"
                        >
                          <Play className="h-2.5 w-2.5" />
                          Play WAV
                        </button>
                      )}
                    </div>
                    <p className="text-zinc-200">{line.text}</p>
                    {line.audio?.emotionHint && (
                      <p className="text-[10px] text-zinc-500">
                        Perf: {line.audio.emotionHint}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-zinc-800 pt-3">
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                  Choice Simulator ({resolvedChoices.length})
                </p>
                {resolvedChoices.length === 0 ? (
                  <p className="text-xs text-zinc-500">Ending node — no outgoing choices.</p>
                ) : (
                  resolvedChoices.map(({ choice, available, lockedReason }) => {
                    const hs = CHOICE_HOTSPOT_LAYOUTS[choice.id];
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={!available}
                        onClick={() => simulateChoice(choice.id)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                          available
                            ? "border-zinc-700 bg-zinc-900/70 text-zinc-100 hover:border-amber-500"
                            : "cursor-not-allowed border-zinc-800 bg-zinc-950 text-zinc-500"
                        }`}
                      >
                        <div>
                          <p className="font-medium">{choice.label}</p>
                          <p className="font-mono text-[10px] text-zinc-500">
                            → {choice.nextNodeId}
                            {hs ? ` · hotspot(${hs.xPercent}%, ${hs.yPercent}%)` : ""}
                            {!available && lockedReason ? ` · ${lockedReason}` : ""}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Processed Chapter 01 Audio Preview */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Chapter 01 Audio Preview ({OPENING_AUDIO_LIST.length} recordings)
                </p>
                {previewingId && (
                  <button
                    type="button"
                    onClick={stopPreview}
                    className="inline-flex items-center gap-1 rounded bg-red-950/60 px-2 py-0.5 text-[10px] text-red-200 hover:bg-red-900/70"
                  >
                    <Square className="h-2.5 w-2.5" />
                    Stop
                  </button>
                )}
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {OPENING_AUDIO_LIST.map((item) => {
                  const active = previewingId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (active ? stopPreview() : playPreview(item))}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                        active
                          ? "border-amber-500 bg-amber-950/35 text-amber-100"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:border-zinc-600"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="ml-2 shrink-0 font-mono text-[9px] uppercase text-zinc-500">
                        {active ? "Playing" : item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter 2 Direct Scene & Audio Preview */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] uppercase tracking-wider text-amber-300">
                  Chapter 2 — Town Square Preview
                </p>
                <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                  <label htmlFor="dev-ch2-vol">Vol</label>
                  <input
                    id="dev-ch2-vol"
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(ch2Volume * 100)}
                    onChange={(e) => setCh2Volume(Number(e.target.value) / 100)}
                    className="w-20 accent-amber-500"
                  />
                  <span className="font-mono">{Math.round(ch2Volume * 100)}%</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "square", label: "Town Square" },
                    { id: "tree", label: "Christmas Tree" },
                    { id: "present", label: "Mysterious Present" },
                    { id: "clock", label: "Clock Tower" },
                    { id: "woman", label: "Woman Dialogue" },
                    { id: "toy_shop", label: "Toy Shop Door" },
                  ] as const
                ).map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      stopPreview();
                      setCh2Caption("");
                      setCh2PreviewView(target.id);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                      ch2PreviewView === target.id
                        ? "border-amber-500 bg-amber-950/40 text-amber-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-amber-500/70"
                    }`}
                  >
                    {target.label}
                  </button>
                ))}
                {ch2PreviewView && (
                  <button
                    type="button"
                    onClick={() => {
                      setCh2PreviewView(null);
                      setCh2Caption("");
                    }}
                    className="rounded-md border border-red-900/70 bg-red-950/40 px-2.5 py-1 text-[11px] text-red-200"
                  >
                    Close Preview
                  </button>
                )}
              </div>

              {ch2PreviewView && (
                <div className="relative h-72 w-full overflow-hidden rounded-lg border border-zinc-800 bg-black">
                  <ChapterTwoScene
                    key={ch2PreviewView}
                    active
                    initialView={ch2PreviewView}
                    mixer={{ ...mixer, master: ch2Volume }}
                    audioMuted={false}
                    onDiscoverEvidence={recordEvidence}
                    onCaption={(speaker, text) =>
                      setCh2Caption(text ? `${speaker}: ${text}` : "")
                    }
                    onObjectiveChange={() => {}}
                    onTelemetry={setCh2Telemetry}
                    onReplayConversationReady={(fn) => {
                      ch2ReplayConvRef.current = fn;
                    }}
                  />
                  {ch2Caption && (
                    <div className="pointer-events-none absolute inset-x-3 bottom-2 z-30 rounded bg-black/80 px-2.5 py-1 text-center text-[11px] text-zinc-100">
                      {ch2Caption}
                    </div>
                  )}
                </div>
              )}

              {/* Live Chapter 2 Audio Debug Panel */}
              {ch2PreviewView && (
                <div className="rounded-lg border border-zinc-800/90 bg-zinc-900/50 p-3 text-[11px] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono uppercase tracking-wider text-amber-300">
                      Audio Debug Panel
                    </span>
                    <button
                      type="button"
                      onClick={() => ch2ReplayConvRef.current?.()}
                      className="rounded border border-amber-600/60 bg-amber-950/35 px-2.5 py-0.5 text-[10px] text-amber-100 hover:bg-amber-900/50"
                    >
                      Replay Full Conversation
                    </button>
                  </div>
                  <p className="text-zinc-300">
                    Active dialogue:{" "}
                    <span className="text-amber-100">
                      {ch2Telemetry?.activeDialogue ?? "—"}
                    </span>
                  </p>
                  <p className="text-zinc-400">
                    Duck factor:{" "}
                    <span className="font-mono text-zinc-200">
                      {ch2Telemetry?.duckFactor?.toFixed(2) ?? "1.00"}
                    </span>{" "}
                    · Missing assets:{" "}
                    <span className="font-mono text-emerald-300">
                      {missingAudioFiles.length}
                    </span>
                  </p>
                  <div>
                    <p className="text-zinc-500">Playing tracks ({ch2Telemetry?.tracks.length ?? 0}):</p>
                    {ch2Telemetry?.tracks.length ? (
                      <ul className="mt-1 space-y-0.5 font-mono text-[10px] text-zinc-300">
                        {ch2Telemetry.tracks.map((t) => (
                          <li key={t.src}>
                            • {t.src.split("/").pop()} [{t.channel}] vol={t.volume}{" "}
                            {t.loop ? "(loop)" : ""}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="font-mono text-[10px] text-zinc-500">None</p>
                    )}
                  </div>
                  {ch2Telemetry && ch2Telemetry.errors.length > 0 && (
                    <div className="rounded border border-red-900/60 bg-red-950/30 p-2 text-red-200">
                      <p className="font-medium">Playback errors:</p>
                      <ul className="mt-0.5 font-mono text-[10px]">
                        {ch2Telemetry.errors.map((err, i) => (
                          <li key={i}>• {err}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-1.5 sm:grid-cols-2">
                {CHAPTER_TWO_AUDIO_LIST.map((item) => {
                  const active = previewingId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (active ? stopPreview() : playPreview(item))}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                        active
                          ? "border-amber-500 bg-amber-950/35 text-amber-100"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:border-zinc-600"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="ml-2 shrink-0 font-mono text-[9px] uppercase text-zinc-500">
                        {active ? "Playing" : item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter 3 — The Toymaker Direct Preview */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] uppercase tracking-wider text-amber-300">
                  Chapter 3 — The Toymaker Preview
                </p>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => ch3ReplayConvRef.current?.()}
                    className="rounded border border-amber-600/60 bg-amber-950/35 px-2 py-0.5 text-[10px] text-amber-100"
                  >
                    Replay Workbench
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      recordItem("brass_key");
                      setSimState((prev) => ({
                        ...prev,
                        inventory: prev.inventory.includes("brass_key")
                          ? prev.inventory
                          : [...prev.inventory, "brass_key"],
                      }));
                    }}
                    className="rounded border border-emerald-700/60 bg-emerald-950/35 px-2 py-0.5 text-[10px] text-emerald-100"
                  >
                    Give Brass Key
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "interior", label: "Interior" },
                    { id: "working", label: "Working" },
                    { id: "miniature", label: "Miniature" },
                    { id: "shelf", label: "Shelf" },
                    { id: "music_open", label: "Music Box" },
                    { id: "player_figurine", label: "Workbench" },
                    { id: "key_table", label: "Key Table" },
                  ] as const
                ).map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      stopPreview();
                      setCh3Caption("");
                      setCh3PreviewView(target.id);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                      ch3PreviewView === target.id
                        ? "border-amber-500 bg-amber-950/40 text-amber-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-amber-500/70"
                    }`}
                  >
                    {target.label}
                  </button>
                ))}
                {ch3PreviewView && (
                  <button
                    type="button"
                    onClick={() => {
                      setCh3PreviewView(null);
                      setCh3Caption("");
                    }}
                    className="rounded-md border border-red-900/70 bg-red-950/40 px-2.5 py-1 text-[11px] text-red-200"
                  >
                    Close
                  </button>
                )}
              </div>

              {ch3PreviewView && (
                <div className="relative h-72 w-full overflow-hidden rounded-lg border border-zinc-800 bg-black">
                  <ChapterThreeScene
                    key={ch3PreviewView}
                    active
                    initialView={ch3PreviewView}
                    hasBrassKey={simState.inventory.includes("brass_key")}
                    mixer={{ ...mixer, master: ch2Volume }}
                    audioMuted={false}
                    onDiscoverEvidence={recordEvidence}
                    onPickupKey={() => recordItem("brass_key")}
                    onCaption={(speaker, text) =>
                      setCh3Caption(text ? `${speaker}: ${text}` : "")
                    }
                    onObjectiveChange={() => {}}
                    onReplayConversationReady={(fn) => {
                      ch3ReplayConvRef.current = fn;
                    }}
                  />
                  {ch3Caption && (
                    <div className="pointer-events-none absolute inset-x-3 bottom-2 z-30 rounded bg-black/80 px-2.5 py-1 text-center text-[11px] text-zinc-100">
                      {ch3Caption}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-1.5 sm:grid-cols-2">
                {CHAPTER_THREE_AUDIO_LIST.map((item) => {
                  const active = previewingId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (active ? stopPreview() : playPreview(item))}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                        active
                          ? "border-amber-500 bg-amber-950/35 text-amber-100"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:border-zinc-600"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="ml-2 shrink-0 font-mono text-[9px] uppercase text-zinc-500">
                        {active ? "Playing" : item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter 4 — The Forgotten Letter Direct Preview */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
              <p className="text-[11px] uppercase tracking-wider text-amber-300">
                Chapter 4 — The Forgotten Letter Preview (auto-equips Brass Key)
              </p>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "exterior", label: "Exterior" },
                    { id: "door", label: "Locked Door" },
                    { id: "interior", label: "Interior" },
                    { id: "shelf", label: "Mail Shelf" },
                    { id: "clock", label: "Clock 11:47" },
                    { id: "mailbox_locked", label: "Lock Puzzle" },
                    { id: "letter", label: "Letter + Flashback" },
                    { id: "red_figure", label: "Red Figure" },
                    { id: "empty_door", label: "Exit" },
                  ] as const
                ).map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      stopPreview();
                      setCh4Caption("");
                      setCh4PreviewView(target.id);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                      ch4PreviewView === target.id
                        ? "border-amber-500 bg-amber-950/40 text-amber-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-amber-500/70"
                    }`}
                  >
                    {target.label}
                  </button>
                ))}
                {ch4PreviewView && (
                  <button
                    type="button"
                    onClick={() => {
                      setCh4PreviewView(null);
                      setCh4Caption("");
                    }}
                    className="rounded-md border border-red-900/70 bg-red-950/40 px-2.5 py-1 text-[11px] text-red-200"
                  >
                    Close
                  </button>
                )}
              </div>

              {ch4PreviewView && (
                <div className="relative h-80 w-full overflow-hidden rounded-lg border border-zinc-800 bg-black">
                  <ChapterFourScene
                    key={ch4PreviewView}
                    active
                    initialView={ch4PreviewView}
                    hasBrassKey
                    mixer={{ ...mixer, master: ch2Volume }}
                    audioMuted={false}
                    onDiscoverEvidence={() => {}}
                    onCollectLetter={() => {}}
                    onCaption={(speaker, text) =>
                      setCh4Caption(text ? `${speaker}: ${text}` : "")
                    }
                    onObjectiveChange={() => {}}
                  />
                  {ch4Caption && (
                    <div className="pointer-events-none absolute inset-x-3 bottom-2 z-30 rounded bg-black/80 px-2.5 py-1 text-center text-[11px] text-zinc-100">
                      {ch4Caption}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-1.5 sm:grid-cols-2">
                {CHAPTER_FOUR_AUDIO_LIST.map((item) => {
                  const active = previewingId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (active ? stopPreview() : playPreview(item))}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                        active
                          ? "border-amber-500 bg-amber-950/35 text-amber-100"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:border-zinc-600"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="ml-2 shrink-0 font-mono text-[9px] uppercase text-zinc-500">
                        {active ? "Playing" : item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter 5 — The Bellkeeper Direct Preview */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
              <p className="text-[11px] uppercase tracking-wider text-sky-300">
                Chapter 5 — The Bellkeeper Preview (auto-equips Ch 4 letter)
              </p>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "exterior", label: "Exterior" },
                    { id: "entrance", label: "Door" },
                    { id: "interior", label: "Nave" },
                    { id: "bell_rope", label: "Bell Rope" },
                    { id: "bellkeeper_facing", label: "Bellkeeper" },
                    { id: "altar", label: "Altar" },
                    { id: "photograph", label: "Photo" },
                    { id: "stairs", label: "Stairs" },
                    { id: "mechanism", label: "Gear Puzzle" },
                    { id: "tower_interior", label: "Tower" },
                    { id: "exit", label: "Exit" },
                  ] as const
                ).map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      stopPreview();
                      setCh5Caption("");
                      setCh5PreviewView(target.id);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                      ch5PreviewView === target.id
                        ? "border-sky-500 bg-sky-950/40 text-sky-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-sky-500/70"
                    }`}
                  >
                    {target.label}
                  </button>
                ))}
                {ch5PreviewView && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setCh5Caption("");
                        setCh5Debug(null);
                        setCh5ResetKey((k) => k + 1);
                      }}
                      className="rounded-md border border-amber-700/70 bg-amber-950/40 px-2.5 py-1 text-[11px] text-amber-200"
                    >
                      Reset Ch 5
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCh5PreviewView(null);
                        setCh5Caption("");
                        setCh5Debug(null);
                      }}
                      className="rounded-md border border-red-900/70 bg-red-950/40 px-2.5 py-1 text-[11px] text-red-200"
                    >
                      Close
                    </button>
                  </>
                )}
              </div>

              {ch5PreviewView && (
                <div className="space-y-2">
                  <div className="relative h-80 w-full overflow-hidden rounded-lg border border-zinc-800 bg-black">
                    <ChapterFiveScene
                      key={`${ch5PreviewView}-${ch5ResetKey}`}
                      active
                      initialView={ch5PreviewView}
                      mixer={{ ...mixer, master: ch2Volume }}
                      audioMuted={false}
                      onDiscoverEvidence={recordEvidence}
                      onCaption={(speaker, text) =>
                        setCh5Caption(text ? `${speaker}: ${text}` : "")
                      }
                      onObjectiveChange={() => {}}
                      onDebugChange={setCh5Debug}
                    />
                    {ch5Caption && (
                      <div className="pointer-events-none absolute inset-x-3 bottom-2 z-30 rounded bg-black/80 px-2.5 py-1 text-center text-[11px] text-zinc-100">
                        {ch5Caption}
                      </div>
                    )}
                  </div>
                  {ch5Debug && (
                    <div className="grid gap-1 rounded-lg border border-sky-900/60 bg-black/70 p-2.5 font-mono text-[10px] text-zinc-300 sm:grid-cols-2">
                      <div><span className="text-sky-400">Scene:</span> {ch5Debug.view}</div>
                      <div><span className="text-sky-400">Dialogue:</span> {ch5Debug.dialogueId ?? "none"}</div>
                      <div className="sm:col-span-2"><span className="text-sky-400">Objective:</span> {ch5Debug.objective}</div>
                      <div className="sm:col-span-2"><span className="text-sky-400">Available:</span> {ch5Debug.availableInteractions.join(", ") || "none"}</div>
                      <div className="sm:col-span-2"><span className="text-sky-400">Completed:</span> {ch5Debug.completedInteractions.join(", ") || "none"}</div>
                      <div className="sm:col-span-2"><span className="text-sky-400">Active audio:</span> {ch5Debug.activeAudio.join(", ") || "none"}</div>
                      <div className="sm:col-span-2"><span className="text-amber-400">Blockers:</span> {ch5Debug.blockers.join(", ") || "none"}</div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-1.5 sm:grid-cols-2">
                {CHAPTER_FIVE_AUDIO_LIST.map((item) => {
                  const active = previewingId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (active ? stopPreview() : playPreview(item))}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                        active
                          ? "border-sky-500 bg-sky-950/35 text-sky-100"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:border-zinc-600"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="ml-2 shrink-0 font-mono text-[9px] uppercase text-zinc-500">
                        {active ? "Playing" : item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter 6 — The Man in Red Direct Preview */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] uppercase tracking-wider text-red-300">
                  Chapter 6 — The Man in Red Preview (letter + photo equipped)
                </p>
                <button
                  type="button"
                  onClick={() => setCh6Muted((m) => !m)}
                  className={`rounded border px-2 py-0.5 text-[10px] ${
                    ch6Muted
                      ? "border-red-600 bg-red-950/50 text-red-200"
                      : "border-zinc-700 bg-zinc-900 text-zinc-300"
                  }`}
                >
                  {ch6Muted ? "Muted" : "Audio On"}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "arrival", label: "Entrance" },
                    { id: "lights", label: "Lights On" },
                    { id: "steps", label: "Distant Red Man" },
                    { id: "talk", label: "Confront" },
                    { id: "offer", label: "Gift Choice" },
                    { id: "open", label: "Opened Gift" },
                    { id: "memory", label: "False Memory" },
                    { id: "claim", label: "Evidence Branch" },
                    { id: "fork", label: "Blackout Fork" },
                    { id: "trap", label: "False Path" },
                    { id: "prints", label: "Footprints" },
                    { id: "tower", label: "Clock Tower" },
                  ] as const
                ).map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      stopPreview();
                      setCh6Caption("");
                      setCh6PreviewView(target.id);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                      ch6PreviewView === target.id
                        ? "border-red-500 bg-red-950/40 text-red-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-red-500/70"
                    }`}
                  >
                    {target.label}
                  </button>
                ))}
                {ch6PreviewView && (
                  <button
                    type="button"
                    onClick={() => {
                      setCh6PreviewView(null);
                      setCh6Caption("");
                    }}
                    className="rounded-md border border-red-900/70 bg-red-950/40 px-2.5 py-1 text-[11px] text-red-200"
                  >
                    Close
                  </button>
                )}
              </div>

              {ch6PreviewView && (
                <div className="relative h-80 w-full overflow-hidden rounded-lg border border-zinc-800 bg-black">
                  <ChapterSixScene
                    key={ch6PreviewView}
                    active
                    initialView={ch6PreviewView}
                    hasLetter
                    hasPhotograph
                    mixer={{ ...mixer, master: ch2Volume }}
                    audioMuted={ch6Muted}
                    onSetFlag={(k, v) =>
                      setSimState((prev) => ({
                        ...prev,
                        flags: { ...prev.flags, [k]: v },
                      }))
                    }
                    onAddDreadOnce={(flagKey, delta) =>
                      setSimState((prev) =>
                        prev.flags[flagKey]
                          ? prev
                          : {
                              ...prev,
                              dread: Math.min(100, prev.dread + delta),
                              flags: { ...prev.flags, [flagKey]: true },
                            },
                      )
                    }
                    onCaption={(speaker, text) =>
                      setCh6Caption(text ? `${speaker}: ${text}` : "")
                    }
                    onObjectiveChange={() => {}}
                  />
                  {ch6Caption && (
                    <div className="pointer-events-none absolute inset-x-3 bottom-2 z-30 rounded bg-black/80 px-2.5 py-1 text-center text-[11px] text-zinc-100">
                      {ch6Caption}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-1.5 sm:grid-cols-2">
                {CHAPTER_SIX_AUDIO_LIST.map((item) => {
                  const active = previewingId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (active ? stopPreview() : playPreview(item))}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                        active
                          ? "border-red-500 bg-red-950/35 text-red-100"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:border-zinc-600"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="ml-2 shrink-0 font-mono text-[9px] uppercase text-zinc-500">
                        {active ? "Playing" : item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapter 7 — The Thirteenth Bell Preview */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] uppercase tracking-wider text-emerald-300">
                  Chapter 7 — The Thirteenth Bell (Finale)
                </p>
                <div className="flex items-center gap-1.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setCh7GiftAccepted(false)}
                    className={`rounded border px-2 py-0.5 ${
                      !ch7GiftAccepted
                        ? "border-emerald-500 bg-emerald-950/50 text-emerald-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-400"
                    }`}
                  >
                    Gift Refused
                  </button>
                  <button
                    type="button"
                    onClick={() => setCh7GiftAccepted(true)}
                    className={`rounded border px-2 py-0.5 ${
                      ch7GiftAccepted
                        ? "border-red-500 bg-red-950/50 text-red-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-400"
                    }`}
                  >
                    Gift Accepted
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "start", label: "Entrance" },
                    { id: "father", label: "Clockmaker" },
                    { id: "road", label: "Flashback" },
                    { id: "puzzle", label: "Memory Puzzle" },
                    { id: "choice", label: "Final Choice" },
                    { id: "home", label: "Ending A" },
                    { id: "loop", label: "Ending B" },
                    { id: "secret", label: "Ending C" },
                    { id: "completion", label: "Completion" },
                  ] as const
                ).map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      stopPreview();
                      setCh7Caption("");
                      setCh7PreviewView(target.id);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                      ch7PreviewView === target.id
                        ? "border-emerald-500 bg-emerald-950/40 text-emerald-100"
                        : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-emerald-500/70"
                    }`}
                  >
                    {target.label}
                  </button>
                ))}
                {ch7PreviewView && (
                  <button
                    type="button"
                    onClick={() => {
                      setCh7PreviewView(null);
                      setCh7Caption("");
                    }}
                    className="rounded-md border border-red-900/70 bg-red-950/40 px-2.5 py-1 text-[11px] text-red-200"
                  >
                    Close
                  </button>
                )}
              </div>

              {ch7PreviewView && (
                <div className="relative h-80 w-full overflow-hidden rounded-lg border border-zinc-800 bg-black">
                  <ChapterSevenScene
                    key={`${ch7PreviewView}-${ch7GiftAccepted}`}
                    active
                    initialView={ch7PreviewView}
                    initialPlacedMemories={
                      ch7PreviewView === "choice" ||
                      ch7PreviewView === "home" ||
                      ch7PreviewView === "loop" ||
                      ch7PreviewView === "secret" ||
                      ch7PreviewView === "completion"
                        ? ["letter", "photo", "timepiece"]
                        : []
                    }
                    giftAccepted={ch7GiftAccepted}
                    hasLetter
                    hasPhotograph
                    evidenceCount={simState.evidence.length}
                    discoveredEndings={["christmas-morning"]}
                    playDurationMs={845_000}
                    mixer={{ ...mixer, master: ch2Volume }}
                    audioMuted={ch6Muted}
                    onSetFlag={(k, v) =>
                      setSimState((prev) => ({
                        ...prev,
                        flags: { ...prev.flags, [k]: v },
                      }))
                    }
                    onCaption={(speaker, text) =>
                      setCh7Caption(text ? `${speaker}: ${text}` : "")
                    }
                    onObjectiveChange={() => {}}
                  />
                  {ch7Caption && (
                    <div className="pointer-events-none absolute inset-x-3 bottom-2 z-30 rounded bg-black/80 px-2.5 py-1 text-center text-[11px] text-zinc-100">
                      {ch7Caption}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-1.5 sm:grid-cols-2">
                {CHAPTER_SEVEN_AUDIO_LIST.map((item) => {
                  const active = previewingId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (active ? stopPreview() : playPreview(item))}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                        active
                          ? "border-emerald-500 bg-emerald-950/35 text-emerald-100"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:border-zinc-600"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="ml-2 shrink-0 font-mono text-[9px] uppercase text-zinc-500">
                        {active ? "Playing" : item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* State Inspector */}
          <aside className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 lg:col-span-3 space-y-4 text-xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              State Inspector
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded bg-zinc-900 p-2">
                <p className="text-[10px] text-zinc-500">Bell Count</p>
                <p className="font-mono text-base text-amber-300">{simState.bellCount}/13</p>
              </div>
              <div className="rounded bg-zinc-900 p-2">
                <p className="text-[10px] text-zinc-500">Dread</p>
                <p className="font-mono text-base text-red-300">{simState.dread}</p>
              </div>
            </div>

            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
                Inventory ({simState.inventory.length})
              </p>
              <p className="font-mono text-[11px] text-zinc-300">
                {simState.inventory.length ? simState.inventory.join(", ") : "—"}
              </p>
            </div>

            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
                Evidence ({simState.evidence.length})
              </p>
              <p className="font-mono text-[11px] text-zinc-300">
                {simState.evidence.length ? simState.evidence.join(", ") : "—"}
              </p>
            </div>

            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
                Trust
              </p>
              <pre className="rounded bg-zinc-900 p-2 font-mono text-[10px] text-zinc-300 overflow-x-auto">
                {JSON.stringify(simState.trust, null, 2)}
              </pre>
            </div>

            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
                Story Flags
              </p>
              <pre className="rounded bg-zinc-900 p-2 font-mono text-[10px] text-zinc-300 overflow-x-auto">
                {JSON.stringify(simState.flags, null, 2)}
              </pre>
            </div>
          </aside>
        </div>
      </div>

      {/* Fullscreen 16:9 Cinematic Recording Mode (Dev-Only, zero save side effects) */}
      {recordingMode && activeBeat && (
        <div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
          onKeyDown={(e) => {
            if (e.key === "Escape") setRecordingMode(false);
            if (e.key.toLowerCase() === "h") setRecordingHudVisible((v) => !v);
            if (e.key === "ArrowLeft") openRecordingBeat(recordingBeatIdx - 1);
            if (e.key === "ArrowRight") openRecordingBeat(recordingBeatIdx + 1);
          }}
        >
          <div className="relative flex aspect-video w-full max-w-[1920px] flex-1 max-h-dvh overflow-hidden bg-black">
            {activeBeat.chapter === 2 && (
              <ChapterTwoScene
                key={`rec-${recordingKey}`}
                active
                initialView={activeBeat.view}
                mixer={{ ...mixer, master: ch2Volume }}
                audioMuted={false}
                onDiscoverEvidence={() => {}}
                onCaption={(speaker, text, accent) =>
                  setRecordingCaption(text ? { speaker, text, accent } : null)
                }
                onObjectiveChange={() => {}}
                onReplayReady={(fn) => {
                  recordingReplayRef.current = fn;
                }}
              />
            )}
            {activeBeat.chapter === 3 && (
              <ChapterThreeScene
                key={`rec-${recordingKey}`}
                active
                initialView={activeBeat.view}
                hasBrassKey={false}
                mixer={{ ...mixer, master: ch2Volume }}
                audioMuted={false}
                onDiscoverEvidence={() => {}}
                onPickupKey={() => {}}
                onCaption={(speaker, text, accent) =>
                  setRecordingCaption(text ? { speaker, text, accent } : null)
                }
                onObjectiveChange={() => {}}
                onReplayReady={(fn) => {
                  recordingReplayRef.current = fn;
                }}
              />
            )}
            {activeBeat.chapter === 4 && (
              <ChapterFourScene
                key={`rec-${recordingKey}`}
                active
                initialView={activeBeat.view}
                hasBrassKey
                mixer={{ ...mixer, master: ch2Volume }}
                audioMuted={false}
                onDiscoverEvidence={() => {}}
                onCollectLetter={() => {}}
                onCaption={(speaker, text, accent) =>
                  setRecordingCaption(text ? { speaker, text, accent } : null)
                }
                onObjectiveChange={() => {}}
                onReplayReady={(fn) => {
                  recordingReplayRef.current = fn;
                }}
              />
            )}
            {activeBeat.chapter === 5 && (
              <ChapterFiveScene
                key={`rec-${recordingKey}`}
                active
                initialView={activeBeat.view}
                mixer={{ ...mixer, master: ch2Volume }}
                audioMuted={false}
                onDiscoverEvidence={() => {}}
                onCaption={(speaker, text, accent) =>
                  setRecordingCaption(text ? { speaker, text, accent } : null)
                }
                onObjectiveChange={() => {}}
                onReplayReady={(fn) => {
                  recordingReplayRef.current = fn;
                }}
              />
            )}
            {activeBeat.chapter === 6 && (
              <ChapterSixScene
                key={`rec-${recordingKey}`}
                active
                initialView={activeBeat.view}
                hasLetter
                hasPhotograph
                mixer={{ ...mixer, master: ch2Volume }}
                audioMuted={false}
                onCaption={(speaker, text, accent) =>
                  setRecordingCaption(text ? { speaker, text, accent } : null)
                }
                onObjectiveChange={() => {}}
                onReplayReady={(fn) => {
                  recordingReplayRef.current = fn;
                }}
              />
            )}
            {activeBeat.chapter === 7 && (
              <ChapterSevenScene
                key={`rec-${recordingKey}`}
                active
                initialView={activeBeat.view}
                hasLetter
                hasPhotograph
                giftAccepted={false}
                mixer={{ ...mixer, master: ch2Volume }}
                audioMuted={false}
                onCaption={(speaker, text, accent) =>
                  setRecordingCaption(text ? { speaker, text, accent } : null)
                }
                onObjectiveChange={() => {}}
                onReplayReady={(fn) => {
                  recordingReplayRef.current = fn;
                }}
              />
            )}

            {/* Clean cinematic subtitles only */}
            {recordingSubtitles && recordingCaption && (
              <div className="pointer-events-none absolute inset-x-0 bottom-8 z-30 flex justify-center px-6">
                <div className="max-w-xl rounded-2xl border border-zinc-800/75 bg-black/80 px-5 py-2.5 text-center backdrop-blur-md">
                  <p
                    className="text-[10px] uppercase tracking-[0.22em]"
                    style={{ color: recordingCaption.accent ?? "#fbbf24" }}
                  >
                    {recordingCaption.speaker}
                  </p>
                  <p className="mt-0.5 text-sm text-zinc-100">
                    {recordingCaption.text}
                  </p>
                </div>
              </div>
            )}

            {/* Subtle hover-only control strip (toggle with H key) */}
            {recordingHudVisible && (
              <div className="fixed left-1/2 top-3 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-zinc-700/80 bg-black/80 px-3 py-1.5 text-[11px] text-zinc-200 opacity-30 backdrop-blur-md transition hover:opacity-100">
                <button
                  type="button"
                  onClick={() => openRecordingBeat(recordingBeatIdx - 1)}
                  aria-label="Previous trailer beat"
                  className="rounded p-1 hover:bg-zinc-800"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="px-2 font-mono text-[10px] text-amber-200 whitespace-nowrap">
                  Ch {activeBeat.chapter} · {activeBeat.title} ({recordingBeatIdx + 1}/
                  {TRAILER_PLAYLIST.length})
                </span>
                <button
                  type="button"
                  onClick={() => openRecordingBeat(recordingBeatIdx + 1)}
                  aria-label="Next trailer beat"
                  className="rounded p-1 hover:bg-zinc-800"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openRecordingBeat(recordingBeatIdx)}
                  title="Restart scene"
                  className="rounded p-1 hover:bg-zinc-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => recordingReplayRef.current?.()}
                  title="Replay dialogue"
                  className="rounded p-1 hover:bg-zinc-800"
                >
                  <Play className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRecordingSubtitles((s) => !s)}
                  title="Toggle subtitles"
                  className={`rounded p-1 hover:bg-zinc-800 ${
                    recordingSubtitles ? "text-amber-300" : "text-zinc-500"
                  }`}
                >
                  <Subtitles className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!document.fullscreenElement) {
                      void document.documentElement.requestFullscreen().catch(() => {});
                    } else {
                      void document.exitFullscreen().catch(() => {});
                    }
                  }}
                  title="Toggle fullscreen"
                  className="rounded p-1 hover:bg-zinc-800"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRecordingMode(false)}
                  title="Exit recording mode (Esc)"
                  className="rounded p-1 text-red-300 hover:bg-red-950/60"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
