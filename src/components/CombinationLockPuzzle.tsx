"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, ChevronUp, Clock, Lock, Unlock } from "lucide-react";

const SOLUTION = [1, 1, 4, 7];

export function CombinationLockPuzzle({
  onDigitChange,
  onUnlock,
  onWrongAttempt,
  onViewClock,
}: {
  onDigitChange: () => void;
  onUnlock: () => void;
  onWrongAttempt: (attempts: number) => void;
  onViewClock: () => void;
}) {
  const [digits, setDigits] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [attempts, setAttempts] = useState(0);
  const [errorShake, setErrorShake] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  function stepDigit(index: number, delta: number) {
    if (unlocked) return;
    onDigitChange();
    setDigits((prev) => {
      const next = [...prev] as [number, number, number, number];
      next[index] = (next[index] + delta + 10) % 10;
      return next;
    });
  }

  function handleTryUnlock() {
    if (unlocked) return;
    const isCorrect = digits.every((d, i) => d === SOLUTION[i]);
    if (isCorrect) {
      setUnlocked(true);
      onUnlock();
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setErrorShake(true);
    onWrongAttempt(nextAttempts);
    window.setTimeout(() => setErrorShake(false), 450);
  }

  return (
    <motion.div
      animate={errorShake ? { x: [-8, 8, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto w-full max-w-md rounded-2xl border border-amber-700/50 bg-[#0b0908]/92 p-5 shadow-2xl backdrop-blur-md space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-amber-300">
          {unlocked ? <Unlock className="h-4 w-4 text-emerald-400" /> : <Lock className="h-4 w-4" />}
          <span>Private Box — Combination</span>
        </div>
        <button
          type="button"
          onClick={onViewClock}
          className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900/80 px-2.5 py-1 text-[10px] text-zinc-300 hover:border-amber-500 hover:text-amber-100"
        >
          <Clock className="h-3 w-3 text-red-400" />
          Check Clock
        </button>
      </div>

      {/* 4 Mechanical Digit Wheels */}
      <div className="grid grid-cols-4 gap-2.5">
        {digits.map((digit, index) => (
          <div
            key={index}
            className="flex flex-col items-center rounded-xl border border-zinc-700/80 bg-zinc-950/90 py-2"
          >
            <button
              type="button"
              onClick={() => stepDigit(index, 1)}
              aria-label={`Increase digit ${index + 1}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition touch-manipulation hover:bg-zinc-800 hover:text-amber-200"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
            <span className="my-1 font-mono text-3xl font-semibold tracking-wider text-amber-100">
              {digit}
            </span>
            <button
              type="button"
              onClick={() => stepDigit(index, -1)}
              aria-label={`Decrease digit ${index + 1}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition touch-manipulation hover:bg-zinc-800 hover:text-amber-200"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleTryUnlock}
        disabled={unlocked}
        className={`w-full min-h-[44px] rounded-xl border px-4 py-2.5 text-xs font-medium uppercase tracking-[0.2em] transition ${
          unlocked
            ? "border-emerald-600 bg-emerald-950/50 text-emerald-100"
            : errorShake
              ? "border-red-600 bg-red-950/50 text-red-100"
              : "border-amber-600/75 bg-amber-950/45 text-amber-100 hover:bg-amber-900/55"
        }`}
      >
        {unlocked ? "Unlocked" : "Turn Latch"}
      </button>

      {attempts > 0 && !unlocked && (
        <p className="text-center text-xs text-red-300/90">
          The latch doesn&apos;t budge. ({attempts} attempt{attempts === 1 ? "" : "s"})
        </p>
      )}

      {attempts >= 3 && !unlocked && (
        <div className="pt-1 text-center">
          {!showHint ? (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="text-[11px] uppercase tracking-[0.16em] text-amber-300/80 underline hover:text-amber-200"
            >
              Show Hint
            </button>
          ) : (
            <p className="rounded-lg border border-amber-800/50 bg-amber-950/25 px-3 py-2 text-xs text-amber-100">
              Your letter is where time stopped: <strong>11:47 PM</strong>.
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
