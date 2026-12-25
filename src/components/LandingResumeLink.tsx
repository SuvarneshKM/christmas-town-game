"use client";

import Link from "next/link";
import { RotateCw } from "lucide-react";
import { useGameStore } from "@/store/gameStore";

export function LandingResumeLink() {
  const hasHydrated = useGameStore((s) => s.hasHydrated);
  const hasActiveSave = useGameStore((s) => s.hasActiveSave);
  const engine = useGameStore((s) => s.engine);

  if (!hasHydrated || !hasActiveSave || engine.endingId) {
    return null;
  }

  return (
    <Link
      href="/play"
      className="inline-flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-950/60 px-5 py-2.5 text-sm text-zinc-300 backdrop-blur-sm transition hover:border-amber-500/60 hover:text-amber-100"
    >
      <RotateCw className="h-3.5 w-3.5 text-amber-400" />
      <span>Resume Saved Prologue</span>
    </Link>
  );
}
