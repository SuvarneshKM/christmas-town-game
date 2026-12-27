"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const GEAR_POSITIONS = [
  { id: 0, label: "Left gear", x: 0.23, y: 0.48, initial: 90 },
  { id: 1, label: "Center gear", x: 0.49, y: 0.46, initial: 270 },
  { id: 2, label: "Right gear", x: 0.76, y: 0.48, initial: 180 },
] as const;

export function GearAlignmentPuzzle({
  disabled = false,
  onTurn,
  onSolve,
}: {
  disabled?: boolean;
  onTurn: (gearIndex: number) => void;
  onSolve: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [angles, setAngles] = useState<number[]>(
    GEAR_POSITIONS.map((g) => g.initial),
  );
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const lastClickRef = useRef<number[]>([0, 0, 0]);
  const solvedRef = useRef(false);

  useEffect(() => {
    if (solved) return;
    const timer = window.setTimeout(() => {
      if (!solvedRef.current) setShowHint(true);
    }, 15_000);
    return () => window.clearTimeout(timer);
  }, [solved]);

  function handleRotate(index: number, timeStamp: number) {
    if (disabled || solvedRef.current) return;
    if (timeStamp - lastClickRef.current[index] < 160) return;
    lastClickRef.current[index] = timeStamp;

    const next = [...angles];
    next[index] = angles[index] + 90;
    const isSolved = next.every((deg) => ((deg % 360) + 360) % 360 === 0);
    setAngles(next);

    if (isSolved && !solvedRef.current) {
      solvedRef.current = true;
      setSolved(true);
      setShowHint(false);
      onTurn(index);
      window.setTimeout(() => onSolve(), 180);
    } else {
      onTurn(index);
    }
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {GEAR_POSITIONS.map((gear, idx) => {
        const displayDeg = ((angles[idx] % 360) + 360) % 360;
        const aligned = displayDeg === 0;
        return (
          <div
            key={gear.id}
            style={{ left: `${gear.x * 100}%`, top: `${gear.y * 100}%` }}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
          >
            {/* Target notch directly above each gear (12 o'clock) */}
            <div
              className={`mb-2 h-2.5 w-2.5 rotate-45 border transition-colors duration-300 ${
                aligned
                  ? "border-emerald-300 bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]"
                  : "border-amber-300/90 bg-amber-500/35"
              }`}
              aria-hidden="true"
            />
            <button
              type="button"
              disabled={disabled || solved}
              onClick={(e) => handleRotate(idx, e.timeStamp)}
              aria-label={`${gear.label}, currently at ${displayDeg} degrees${aligned ? " (aligned)" : ""}. Press Enter or Space to rotate clockwise 90 degrees.`}
              className={`group relative flex h-20 w-20 touch-manipulation items-center justify-center rounded-full border-2 bg-black/45 backdrop-blur-[2px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:h-24 sm:w-24 md:h-28 md:w-28 ${
                solved
                  ? "border-emerald-400/90 shadow-[0_0_24px_rgba(52,211,153,0.5)] cursor-default"
                  : aligned
                    ? "border-emerald-400/80 shadow-[0_0_16px_rgba(52,211,153,0.35)] hover:bg-emerald-950/35"
                    : "border-amber-400/75 shadow-[0_0_16px_rgba(245,158,11,0.3)] hover:border-amber-200 hover:bg-amber-950/35"
              }`}
            >
              <motion.svg
                viewBox="0 0 100 100"
                className="h-14 w-14 sm:h-16 sm:w-16 md:h-20 md:w-20"
                animate={{ rotate: angles[idx] }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.05 }
                    : { type: "spring", stiffness: 260, damping: 24 }
                }
              >
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke={aligned ? "#6ee7b7" : "#fbbf24"}
                  strokeWidth="4"
                  strokeDasharray="10 6"
                  opacity="0.85"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="14"
                  fill="rgba(0,0,0,0.65)"
                  stroke={aligned ? "#6ee7b7" : "#f59e0b"}
                  strokeWidth="3"
                />
                {/* Pointer mark pointing to 12 o'clock when rotation === 0 */}
                <line
                  x1="50"
                  y1="36"
                  x2="50"
                  y2="8"
                  stroke={aligned ? "#6ee7b7" : "#fef08a"}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle
                  cx="50"
                  cy="12"
                  r="5"
                  fill={aligned ? "#6ee7b7" : "#fef08a"}
                />
              </motion.svg>
              <span className="sr-only">Rotate {gear.label}</span>
            </button>
            <span className="mt-1.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-zinc-200">
              {displayDeg}°
            </span>
          </div>
        );
      })}

      {/* Status / Hint Pill */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4 sm:bottom-28">
        <div className="rounded-full border border-amber-600/50 bg-black/80 px-4 py-1.5 text-xs text-amber-100 shadow-lg backdrop-blur-md">
          {solved
            ? "Gears aligned — locking mechanism..."
            : showHint
              ? "Hint: The three marks need to point up."
              : "Click or press Enter to rotate each gear clockwise."}
        </div>
      </div>
    </div>
  );
}
