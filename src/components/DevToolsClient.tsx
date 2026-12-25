"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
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
  const previewControllerRef = useRef<OpeningAudioController | null>(null);
  const resetLiveSave = useGameStore((s) => s.resetSave);

  function stopPreview() {
    previewControllerRef.current?.stopAll(100);
    previewControllerRef.current = null;
    setPreviewingId(null);
  }

  function playPreview(item: (typeof OPENING_AUDIO_LIST)[number]) {
    stopPreview();
    const ctrl = new OpeningAudioController();
    previewControllerRef.current = ctrl;
    setPreviewingId(item.id);
    ctrl.play(item.src, {
      volume: 0.9,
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
            <Link
              href="/play"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 hover:border-amber-500"
            >
              Open /play
            </Link>
            <button
              type="button"
              onClick={() => setSimState(createInitialState(STORY_MANIFEST))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 hover:border-zinc-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Simulator
            </button>
            <button
              type="button"
              onClick={resetLiveSave}
              className="rounded-lg border border-red-900/70 bg-red-950/40 px-3 py-2 text-red-200 hover:bg-red-900/50"
            >
              Reset Live Save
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
    </div>
  );
}
