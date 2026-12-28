"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check, Home, RotateCcw, Share2, Sparkles } from "lucide-react";
import {
  CHAPTER_SEVEN_ENDINGS,
  type ChapterSevenEndingId,
} from "@/lib/audio/chapterSevenCues";

function formatDuration(ms: number): string {
  const totalSec = Math.max(1, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}

export function ChapterSevenCompletion({
  endingId,
  restoredCount,
  evidenceCount,
  giftAccepted,
  discoveredEndings,
  playDurationMs,
  onReplayFinalChapter,
  onStartNewGame,
}: {
  endingId: ChapterSevenEndingId;
  restoredCount: number;
  evidenceCount: number;
  giftAccepted: boolean | null;
  discoveredEndings: string[];
  playDurationMs: number;
  onReplayFinalChapter: () => void;
  onStartNewGame: () => void;
}) {
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const ending = CHAPTER_SEVEN_ENDINGS[endingId];
  const unlockedCount = new Set(discoveredEndings).size;

  const shareText = encodeURIComponent(
    `I just reached an ending in Christmas Town: The Thirteenth Bell (${unlockedCount}/3 endings discovered). Everyone celebrates. Nobody leaves. Built with @SarvamAI.`,
  );
  const shareUrl = `https://twitter.com/intent/tweet?text=${shareText}`;

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-y-auto bg-black px-4 py-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={ending.image}
        alt={ending.title}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 blur-[2px]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/60" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-2xl rounded-2xl border border-amber-700/50 bg-[#080a0f]/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8 space-y-6"
      >
        <div className="space-y-2 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-amber-400">
            {ending.badge} · {ending.timestamp}
          </p>
          <h2 className="font-serif text-3xl text-zinc-50 sm:text-4xl">
            {ending.title}
          </h2>
          <p className="mx-auto max-w-lg text-sm text-zinc-300">
            {ending.subtitle}
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ending.image}
            alt={ending.title}
            className="h-44 w-full object-cover sm:h-56"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          <Stat label="Memories" value={`${restoredCount}/3`} />
          <Stat label="Evidence" value={String(evidenceCount)} />
          <Stat label="Playtime" value={formatDuration(playDurationMs)} />
          <Stat label="Endings" value={`${unlockedCount}/3`} />
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-xs text-zinc-300 space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Key Decisions
          </p>
          <p className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-amber-400" />
            Man in Red&apos;s Gift:{" "}
            <span className="font-medium text-zinc-100">
              {giftAccepted === true
                ? "Accepted"
                : giftAccepted === false
                  ? "Refused"
                  : "Unknown"}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Final Ending:{" "}
            <span className="font-medium text-zinc-100">{ending.title}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onReplayFinalChapter}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-amber-500/70 bg-amber-950/45 px-4 py-2 text-xs font-medium text-amber-100 hover:bg-amber-900/55"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Chapter 7
          </button>

          {!confirmNewGame ? (
            <button
              type="button"
              onClick={() => setConfirmNewGame(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs text-zinc-200 hover:border-zinc-500"
            >
              Start New Game
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-full border border-red-700/70 bg-red-950/50 px-3 py-1.5 text-xs">
              <span className="text-red-100">Reset run? (Endings kept)</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmNewGame(false);
                  onStartNewGame();
                }}
                className="rounded-full bg-red-700 px-2.5 py-0.5 text-white hover:bg-red-600"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmNewGame(false)}
                className="text-zinc-300 underline"
              >
                Cancel
              </button>
            </div>
          )}

          <Link
            href="/"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs text-zinc-200 hover:border-zinc-500"
          >
            <Home className="h-3.5 w-3.5" />
            Main Menu
          </Link>

          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-sky-700/70 bg-sky-950/40 px-4 py-2 text-xs text-sky-100 hover:bg-sky-900/50"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share on X
          </a>
        </div>

        <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
          Powered by Sarvam AI · Bulbul v4 Pro
        </p>
      </motion.div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-2.5">
      <p className="font-mono text-[10px] uppercase text-zinc-500">{label}</p>
      <p className="mt-0.5 font-serif text-lg text-amber-200">{value}</p>
    </div>
  );
}
