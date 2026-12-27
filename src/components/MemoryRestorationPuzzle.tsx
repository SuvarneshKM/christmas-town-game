"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Camera, Check, Clock, Mail } from "lucide-react";
import type { ChapterSevenMemoryId } from "@/lib/audio/chapterSevenCues";

const SLOTS: {
  id: ChapterSevenMemoryId;
  label: string;
  itemName: string;
  x: string;
  y: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "letter",
    label: "Left Slot",
    itemName: "Forgotten Letter",
    x: "24%",
    y: "50%",
    icon: <Mail className="h-5 w-5 text-amber-300" />,
  },
  {
    id: "photo",
    label: "Center Slot",
    itemName: "Clockmaker Photograph",
    x: "50%",
    y: "44%",
    icon: <Camera className="h-5 w-5 text-sky-300" />,
  },
  {
    id: "timepiece",
    label: "Right Slot",
    itemName: "Broken Pocket Watch",
    x: "76%",
    y: "50%",
    icon: <Clock className="h-5 w-5 text-rose-300" />,
  },
];

export function MemoryRestorationPuzzle({
  placed,
  disabled = false,
  onPlace,
  onRecoverMissing,
  missingLetter = false,
  missingPhoto = false,
}: {
  placed: ChapterSevenMemoryId[];
  disabled?: boolean;
  onPlace: (id: ChapterSevenMemoryId) => void;
  onRecoverMissing?: () => void;
  missingLetter?: boolean;
  missingPhoto?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (placed.length >= 3) return;
    const hideTimer = window.setTimeout(() => setShowHint(false), 0);
    const timer = window.setTimeout(() => setShowHint(true), 8000);
    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(timer);
    };
  }, [placed.length]);

  const hasMissing = missingLetter || missingPhoto;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {/* Progress badge */}
      <div className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center px-4 sm:top-28">
        <div className="rounded-full border border-amber-500/55 bg-black/80 px-4 py-1.5 font-mono text-xs text-amber-100 shadow-lg backdrop-blur-md">
          {placed.length}/3 memories restored
        </div>
      </div>

      {/* Three interactive memory slots */}
      {SLOTS.map((slot) => {
        const isPlaced = placed.includes(slot.id);
        const isLockedMissing =
          (slot.id === "letter" && missingLetter) ||
          (slot.id === "photo" && missingPhoto);

        return (
          <button
            key={slot.id}
            type="button"
            disabled={disabled || isPlaced || isLockedMissing}
            onClick={() => {
              if (!isPlaced && !isLockedMissing) onPlace(slot.id);
            }}
            style={{ left: slot.x, top: slot.y }}
            aria-label={
              isPlaced
                ? `${slot.itemName} restored`
                : isLockedMissing
                  ? `${slot.itemName} missing — use memory recap below`
                  : `Place ${slot.itemName} into ${slot.label}`
            }
            className={`pointer-events-auto absolute flex min-h-[84px] min-w-[110px] -translate-x-1/2 -translate-y-1/2 touch-manipulation flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-3.5 py-3 text-center backdrop-blur-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:min-h-[100px] sm:min-w-[140px] ${
              isPlaced
                ? "border-emerald-400/90 bg-emerald-950/60 text-emerald-100 shadow-[0_0_24px_rgba(52,211,153,0.4)] cursor-default"
                : isLockedMissing
                  ? "border-zinc-700 bg-black/70 text-zinc-500 cursor-not-allowed"
                  : "border-amber-400/80 bg-black/75 text-amber-50 shadow-[0_0_22px_rgba(245,158,11,0.28)] hover:scale-105 hover:border-amber-200 hover:bg-amber-950/55"
            }`}
          >
            <motion.div
              animate={
                isPlaced && !prefersReducedMotion
                  ? { scale: [1, 1.25, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.4 }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
            >
              {isPlaced ? (
                <Check className="h-5 w-5 text-emerald-300" />
              ) : (
                slot.icon
              )}
            </motion.div>
            <span className="text-[11px] font-medium leading-tight">
              {slot.itemName}
            </span>
            <span className="font-mono text-[9px] uppercase tracking-wider opacity-75">
              {isPlaced ? "Restored" : isLockedMissing ? "Missing" : "Place"}
            </span>
          </button>
        );
      })}

      {/* Recovery button for older saves missing letter or photograph */}
      {hasMissing && onRecoverMissing && (
        <div className="pointer-events-auto fixed inset-x-0 bottom-36 z-30 flex justify-center px-4">
          <button
            type="button"
            onClick={onRecoverMissing}
            className="rounded-full border border-sky-400/75 bg-sky-950/80 px-4 py-2 text-xs text-sky-100 shadow-lg backdrop-blur-md hover:bg-sky-900/80"
          >
            Recall missing memories from earlier chapters
          </button>
        </div>
      )}

      {/* Subtle 8s inactivity hint */}
      {showHint && placed.length < 3 && !hasMissing && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4 sm:bottom-28">
          <div className="rounded-full border border-amber-500/50 bg-black/80 px-4 py-1.5 text-[11px] text-amber-100 shadow-lg backdrop-blur-md">
            Hint: Click or press Enter on any glowing slot to place its memory (any order works).
          </div>
        </div>
      )}
    </div>
  );
}
