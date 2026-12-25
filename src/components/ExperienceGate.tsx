"use client";

import { motion } from "motion/react";
import { Headphones, Volume2, VolumeX } from "lucide-react";

export function ExperienceGate({
  onEnterWithAudio,
  onEnterMuted,
}: {
  onEnterWithAudio: () => void;
  onEnterMuted: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#04060a]/96 px-6 text-center backdrop-blur-md"
    >
      <div className="max-w-md space-y-7">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-red-900/50 bg-red-950/25 shadow-[0_0_50px_rgba(153,27,27,0.28)]">
          <Headphones className="h-7 w-7 text-amber-200/90" />
        </div>

        <div className="space-y-2.5">
          <p className="text-[11px] uppercase tracking-[0.3em] text-red-300/75">
            Audio Advisory
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-100 sm:text-4xl">
            Best experienced with headphones
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Dim the lights if you can. The prologue uses layered winter wind,
            radio static, distant belfry tolls, and moments of deliberate
            silence.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onEnterWithAudio}
            className="inline-flex w-full max-w-xs items-center justify-center gap-2.5 rounded-full border border-red-700/75 bg-red-900/85 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-zinc-50 shadow-[0_0_40px_rgba(153,27,27,0.35)] transition hover:bg-red-800 hover:shadow-[0_0_56px_rgba(185,28,28,0.5)] focus:outline-none focus:ring-2 focus:ring-red-400/60"
          >
            <Volume2 className="h-4 w-4 text-amber-200" />
            <span>Enter Christmas Town</span>
          </button>

          <button
            type="button"
            onClick={onEnterMuted}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs text-zinc-500 transition hover:text-zinc-200"
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span>Continue muted (subtitles only)</span>
          </button>
        </div>

        <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-600">
          Subtitles included · Reduced motion respected
        </p>
      </div>
    </motion.div>
  );
}
