"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  Bell,
  DoorOpen,
  FileText,
  Lock,
  Mail,
  Mic,
  Power,
  Radio,
  Search,
  User,
} from "lucide-react";
import type { ResolvedChoice } from "@/lib/sceneforge";
import {
  CHOICE_HOTSPOT_LAYOUTS,
  type HotspotKind,
} from "@/data/hotspots";

function HotspotIcon({ kind, locked }: { kind: HotspotKind; locked: boolean }) {
  if (locked) return <Lock className="h-4 w-4" />;
  switch (kind) {
    case "radio":
      return <Radio className="h-4 w-4" />;
    case "mic":
      return <Mic className="h-4 w-4" />;
    case "switch":
      return <Power className="h-4 w-4" />;
    case "door":
    case "gate":
      return <DoorOpen className="h-4 w-4" />;
    case "person":
      return <User className="h-4 w-4" />;
    case "bell":
      return <Bell className="h-4 w-4" />;
    case "mail":
      return <Mail className="h-4 w-4" />;
    case "plaque":
      return <FileText className="h-4 w-4" />;
    case "object":
    default:
      return <Search className="h-4 w-4" />;
  }
}

export function SceneStage({
  choices,
  onSelectChoice,
}: {
  choices: ResolvedChoice[];
  onSelectChoice: (choiceId: string) => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  // Compute deterministic positions for every choice, using authored coords first
  const placed = choices.map((resolved, idx) => {
    const preset = CHOICE_HOTSPOT_LAYOUTS[resolved.choice.id];
    const fallbackX =
      choices.length === 1
        ? 50
        : 22 + (idx * 56) / Math.max(1, choices.length - 1);
    const fallbackY = 48 + (idx % 2 === 0 ? -4 : 6);

    return {
      resolved,
      x: preset?.xPercent ?? fallbackX,
      y: preset?.yPercent ?? fallbackY,
      label: preset?.label ?? resolved.choice.label,
      kind: preset?.kind ?? ("object" as HotspotKind),
    };
  });

  return (
    <div className="relative h-full w-full flex-1">
      {/* Spatial interactive pins directly on the environment */}
      {placed.map(({ resolved, x, y, label, kind }) => {
        const { choice, available, lockedReason } = resolved;
        const isDread = choice.tone === "dread" || kind === "bell";

        return (
          <button
            key={choice.id}
            type="button"
            disabled={!available}
            onClick={() => available && onSelectChoice(choice.id)}
            title={!available ? lockedReason : choice.sublabel ?? choice.label}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 focus:outline-none ${
              available ? "cursor-pointer" : "cursor-not-allowed opacity-55"
            }`}
          >
            <motion.span
              animate={
                !available || prefersReducedMotion
                  ? {}
                  : { scale: [1, 1.07, 1] }
              }
              transition={{ duration: 2.8, repeat: Infinity }}
              className={`flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition sm:h-13 sm:w-13 ${
                !available
                  ? "border-zinc-700 bg-zinc-950/75 text-zinc-500"
                  : isDread
                    ? "border-red-500/80 bg-red-950/55 text-red-100 shadow-[0_0_28px_rgba(220,38,38,0.45)] group-hover:scale-110"
                    : "border-amber-400/75 bg-zinc-950/65 text-amber-100 shadow-[0_0_24px_rgba(245,158,11,0.35)] group-hover:scale-110 group-hover:border-amber-300"
              }`}
            >
              <HotspotIcon kind={kind} locked={!available} />
            </motion.span>

            <span className="max-w-[140px] truncate rounded-full border border-zinc-800/85 bg-black/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-100 shadow-lg sm:max-w-[175px]">
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
