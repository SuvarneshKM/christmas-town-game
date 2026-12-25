"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Trash2, Wrench, X } from "lucide-react";
import { STORY_MANIFEST } from "@/data/story";
import type { EngineState } from "@/lib/sceneforge";

const SCENE_SEQUENCE = [
  { label: "Ch 1 — Arrival Car", nodeId: "arrival_gate" },
  { label: "Ch 1 — Radio Booth", nodeId: "radio_entry" },
  { label: "Ch 2 — Town Square", nodeId: "square_hub" },
  { label: "Toy Shop", nodeId: "toy_shop_entry" },
  { label: "Church", nodeId: "church_entry" },
  { label: "Post Office", nodeId: "post_office_entry" },
  { label: "Santa's House", nodeId: "santas_house_entry" },
  { label: "Clock Tower", nodeId: "clock_tower_entry" },
] as const;

export function DevToolbar({
  engine,
  objective,
  onJumpToNode,
  onStartChapter1,
  onStartChapter2,
  onRestartChapter,
  onReplayDialogue,
  onResetAll,
  onClearSave,
}: {
  engine: EngineState;
  objective: string;
  onJumpToNode: (nodeId: string) => void;
  onStartChapter1: () => void;
  onStartChapter2: () => void;
  onRestartChapter: () => void;
  onReplayDialogue: () => void;
  onResetAll: () => void;
  onClearSave: () => void;
}) {
  const [open, setOpen] = useState(false);

  // Never render or bind hotkeys in production
  const isDev = process.env.NODE_ENV !== "production";

  useEffect(() => {
    if (!isDev) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "F2") {
        event.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      if (event.shiftKey && event.key === "ArrowLeft") {
        event.preventDefault();
        const idx = SCENE_SEQUENCE.findIndex(
          (s) => s.nodeId === engine.currentNodeId,
        );
        const prevIdx = idx > 0 ? idx - 1 : 0;
        onJumpToNode(SCENE_SEQUENCE[prevIdx].nodeId);
        return;
      }

      if (event.shiftKey && event.key === "ArrowRight") {
        event.preventDefault();
        const idx = SCENE_SEQUENCE.findIndex(
          (s) => s.nodeId === engine.currentNodeId,
        );
        const nextIdx =
          idx >= 0 && idx < SCENE_SEQUENCE.length - 1
            ? idx + 1
            : idx === -1
              ? 2
              : SCENE_SEQUENCE.length - 1;
        onJumpToNode(SCENE_SEQUENCE[nextIdx].nodeId);
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [engine.currentNodeId, isDev, onJumpToNode]);

  if (!isDev) return null;

  const currentIdx = SCENE_SEQUENCE.findIndex(
    (s) => s.nodeId === engine.currentNodeId,
  );

  return (
    <div className="fixed bottom-3 left-3 z-[60] font-mono text-[11px]">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Open Dev Toolbar (F2)"
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-600/60 bg-black/85 px-3 py-1.5 text-amber-200 shadow-lg backdrop-blur-md hover:border-amber-400"
        >
          <Wrench className="h-3 w-3" />
          <span>DEV (F2)</span>
        </button>
      ) : (
        <div className="w-[calc(100vw-1.5rem)] max-w-md rounded-xl border border-amber-700/60 bg-[#080a0f]/95 p-3 text-zinc-200 shadow-2xl backdrop-blur-xl space-y-2.5">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
              <Wrench className="h-3.5 w-3.5" />
              Dev Testing Toolbar (F2)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              aria-label="Collapse developer toolbar"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={onStartChapter1}
              className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 hover:border-amber-500"
            >
              Start Ch 1
            </button>
            <button
              type="button"
              onClick={onStartChapter2}
              className="rounded border border-amber-700/70 bg-amber-950/40 px-2 py-1 text-amber-100 hover:border-amber-400"
            >
              Start Ch 2
            </button>
            <button
              type="button"
              onClick={onRestartChapter}
              className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 hover:border-zinc-500"
            >
              <RotateCcw className="h-3 w-3" />
              Restart
            </button>
            <button
              type="button"
              onClick={onReplayDialogue}
              className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 hover:border-amber-500"
            >
              Replay Voice
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const prevIdx = currentIdx > 0 ? currentIdx - 1 : 0;
                onJumpToNode(SCENE_SEQUENCE[prevIdx].nodeId);
              }}
              title="Shift + Left Arrow"
              className="inline-flex items-center gap-0.5 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 hover:border-amber-500"
            >
              <ChevronLeft className="h-3 w-3" />
              Prev
            </button>
            <select
              value={engine.currentNodeId}
              onChange={(e) => onJumpToNode(e.target.value)}
              className="min-w-0 flex-1 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-[11px] text-zinc-100"
            >
              {Object.values(STORY_MANIFEST.nodes).map((node) => (
                <option key={node.id} value={node.id}>
                  {STORY_MANIFEST.scenes[node.sceneId].title} — {node.id}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const nextIdx =
                  currentIdx >= 0 && currentIdx < SCENE_SEQUENCE.length - 1
                    ? currentIdx + 1
                    : currentIdx === -1
                      ? 2
                      : SCENE_SEQUENCE.length - 1;
                onJumpToNode(SCENE_SEQUENCE[nextIdx].nodeId);
              }}
              title="Shift + Right Arrow"
              className="inline-flex items-center gap-0.5 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 hover:border-amber-500"
            >
              Next
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          <div className="rounded border border-zinc-800 bg-zinc-950/70 p-2 text-[10px] space-y-1 text-zinc-400">
            <p>
              <span className="text-zinc-500">Objective:</span>{" "}
              <span className="text-amber-200">{objective}</span>
            </p>
            <p>
              <span className="text-zinc-500">Node:</span>{" "}
              <span className="text-zinc-200">{engine.currentNodeId}</span> ·{" "}
              <span className="text-zinc-500">Evidence:</span>{" "}
              <span className="text-zinc-200">{engine.evidence.length}</span> ·{" "}
              <span className="text-zinc-500">Flags:</span>{" "}
              <span className="text-zinc-200">{Object.keys(engine.flags).length}</span>
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={onResetAll}
              className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[10px] text-zinc-300 hover:border-amber-500"
            >
              Reset Progress
            </button>
            <button
              type="button"
              onClick={onClearSave}
              className="inline-flex items-center gap-1 rounded border border-red-900/70 bg-red-950/40 px-2 py-1 text-[10px] text-red-200 hover:bg-red-900/60"
            >
              <Trash2 className="h-3 w-3" />
              Clear Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
