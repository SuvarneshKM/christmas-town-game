"use client";

import Link from "next/link";
import { Bell, RotateCcw } from "lucide-react";
import type { EngineState, StoryManifest, StoryNode } from "@/lib/sceneforge";

export function EndingSummaryCard({
  node,
  manifest,
  engine,
  onRestart,
}: {
  node: StoryNode;
  manifest: StoryManifest;
  engine: EngineState;
  onRestart: () => void;
}) {
  const hiddenEvidenceFound = engine.evidence.filter(
    (id) => manifest.items[id]?.hidden,
  ).length;
  const characters = manifest.characters
    ? Object.values(manifest.characters)
    : [];

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-red-900/55 bg-[#0c070b]/88 p-6 text-center shadow-2xl backdrop-blur-md sm:p-8">
      <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-800/60 bg-red-950/50">
        <Bell className="h-5 w-5 text-red-400" />
      </div>
      <p className="text-[11px] uppercase tracking-[0.26em] text-red-300/80">
        Story Complete
      </p>
      <h2 className="mt-2 font-serif text-3xl text-zinc-50 sm:text-4xl">
        {node.endingTitle ?? node.title}
      </h2>
      {node.endingTagline && (
        <p className="mt-1 font-serif text-lg italic text-amber-200/85">
          {node.endingTagline}
        </p>
      )}
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-300">
        {node.endingSummary}
      </p>

      <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/65 p-3.5 text-center sm:grid-cols-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
            Bell
          </p>
          <p className="font-mono text-lg text-amber-300">
            {engine.bellCount}/13
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
            Dread
          </p>
          <p className="font-mono text-lg text-red-300">{engine.dread}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
            Evidence
          </p>
          <p className="font-mono text-lg text-zinc-100">
            {engine.evidence.length}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
            Hidden
          </p>
          <p className="font-mono text-lg text-sky-300">
            {hiddenEvidenceFound}
          </p>
        </div>
      </div>

      {characters.length > 0 && (
        <div className="mx-auto mt-5 max-w-md space-y-2 text-left">
          <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            Character Trust
          </p>
          <div className="grid grid-cols-2 gap-2">
            {characters.map((char) => {
              const score = engine.trust[char.id] ?? char.initialTrust;
              return (
                <div
                  key={char.id}
                  className="rounded-lg border border-zinc-800/70 bg-zinc-950/50 px-3 py-2"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="truncate text-zinc-200">{char.name}</span>
                    <span className="font-mono text-zinc-400">{score}%</span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${score}%`,
                        backgroundColor: char.accentColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-full border border-red-700/80 bg-red-900/80 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-white transition hover:bg-red-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Play Again</span>
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950/70 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-zinc-300 transition hover:border-zinc-500 hover:text-white"
        >
          <span>Return to Title</span>
        </Link>
      </div>
    </div>
  );
}
