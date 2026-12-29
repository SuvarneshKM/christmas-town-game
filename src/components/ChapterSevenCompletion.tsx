"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check, Download, Home, RotateCcw, Share2, Sparkles } from "lucide-react";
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
  const [downloading, setDownloading] = useState(false);
  const ending = CHAPTER_SEVEN_ENDINGS[endingId];
  const unlockedCount = new Set(discoveredEndings).size;

  const handleDownloadCard = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const bg = new Image();
      bg.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        bg.onload = () => resolve();
        bg.onerror = () => reject(new Error("Image load failed"));
        bg.src = ending.image;
      });

      ctx.fillStyle = "#05070c";
      ctx.fillRect(0, 0, 1200, 630);
      const scale = Math.max(1200 / bg.width, 630 / bg.height);
      const dw = bg.width * scale;
      const dh = bg.height * scale;
      ctx.globalAlpha = 0.52;
      ctx.drawImage(bg, (1200 - dw) / 2, (630 - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;

      const grad = ctx.createLinearGradient(0, 0, 0, 630);
      grad.addColorStop(0, "rgba(5,7,12,0.55)");
      grad.addColorStop(0.55, "rgba(5,7,12,0.72)");
      grad.addColorStop(1, "rgba(5,7,12,0.95)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 630);

      ctx.strokeStyle = "rgba(212,175,106,0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(36, 36, 1128, 558);

      ctx.textAlign = "center";
      ctx.fillStyle = "#d4af6a";
      ctx.font = "600 18px ui-monospace, SFMono-Regular, monospace";
      ctx.fillText(`CHRISTMAS TOWN · ${ending.badge.toUpperCase()}`, 600, 145);

      ctx.fillStyle = "#f4f4f5";
      ctx.font = "600 58px Georgia, serif";
      ctx.fillText(ending.title, 600, 235);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "italic 24px Georgia, serif";
      ctx.fillText("“Some Christmas nights never end.”", 600, 295);

      ctx.fillStyle = "#f3dfb0";
      ctx.font = "500 22px ui-monospace, SFMono-Regular, monospace";
      ctx.fillText(
        `Memories ${restoredCount}/3   ·   Evidence ${evidenceCount}   ·   Endings ${unlockedCount}/3   ·   ${formatDuration(playDurationMs)}`,
        600,
        405,
      );

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 18px ui-monospace, SFMono-Regular, monospace";
      ctx.fillText("christmastown.xyz  ·  Powered by Sarvam AI (Bulbul v4 Pro)", 600, 520);

      const link = document.createElement("a");
      link.download = `christmas-town-${endingId}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // Fail gracefully without breaking UI
    } finally {
      setDownloading(false);
    }
  };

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

          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleDownloadCard()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#d4af6a]/70 bg-[#1c160c]/80 px-4 py-2 text-xs text-[#f3dfb0] hover:bg-[#2a2010] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading ? "Saving..." : "Download Card"}
          </button>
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
