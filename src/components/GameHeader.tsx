"use client";

import Link from "next/link";
import {
  Bell,
  ChevronLeft,
  Clock,
  FileText,
  History,
  Package,
  Save,
  SlidersHorizontal,
  Subtitles,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { EngineState, ProgressSnapshot, SceneMeta } from "@/lib/sceneforge";
import type { DrawerTab } from "@/store/gameStore";
import { TOTAL_CHAPTERS, type ChapterMeta } from "@/data/chaptersConfig";
import { useI18n } from "@/lib/i18n";
import { LanguageSelector } from "./LanguageSelector";

export function GameHeader({
  scene,
  chapter,
  progress,
  engine,
  lastSavedAt,
  audioMuted,
  showSubtitles,
  mixerOpen,
  onToggleMixer,
  onToggleMute,
  onToggleSubtitles,
  onOpenDrawer,
}: {
  scene: SceneMeta;
  chapter?: ChapterMeta | null;
  progress: ProgressSnapshot;
  engine: EngineState;
  lastSavedAt: number | null;
  audioMuted: boolean;
  showSubtitles: boolean;
  mixerOpen: boolean;
  onToggleMixer: () => void;
  onToggleMute: () => void;
  onToggleSubtitles: () => void;
  onOpenDrawer: (tab: Exclude<DrawerTab, null>) => void;
}) {
  const { tr } = useI18n();
  const dreadColor =
    engine.dread >= 65
      ? "bg-red-500"
      : engine.dread >= 35
        ? "bg-amber-500"
        : "bg-slate-400";

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-900/70 bg-[#05070b]/55 px-3.5 py-2.5 backdrop-blur-md sm:px-6 sm:py-3">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-2.5 py-1 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
          aria-label="Back to title screen"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Title</span>
        </Link>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-amber-300/85 sm:text-[11px]">
            <span>
              {chapter
                ? `Ch ${chapter.number}/${TOTAL_CHAPTERS}`
                : `${progress.sceneOrder}/${progress.totalScenes}`}
            </span>
            <span className="text-zinc-600">·</span>
            <span className="inline-flex items-center gap-1 text-zinc-300">
              <Clock className="h-3 w-3 text-red-400" />
              {chapter?.clockLabel ?? scene.clockLabel}
            </span>
          </div>
          <p className="truncate font-serif text-base text-zinc-100 sm:text-lg">
            {tr(chapter ? chapter.title : scene.title)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Bell Count mechanic */}
        <div
          title="Thirteenth Bell countdown"
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-mono ${
            engine.bellCount >= 10
              ? "border-red-700/80 bg-red-950/40 text-red-200"
              : "border-zinc-800/80 bg-zinc-950/65 text-zinc-300"
          }`}
        >
          <Bell
            className={`h-3 w-3 ${
              engine.bellCount >= 10 ? "text-red-400 animate-pulse" : "text-amber-400"
            }`}
          />
          <span>{engine.bellCount}/13</span>
        </div>

        {/* Dread meter */}
        <div className="hidden items-center gap-2 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-3 py-1.5 lg:flex">
          <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Dread
          </span>
          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-zinc-800">
            <div
              className={`h-full transition-all duration-700 ${dreadColor}`}
              style={{ width: `${engine.dread}%` }}
            />
          </div>
          <span className="w-6 text-right font-mono text-[11px] text-zinc-300">
            {engine.dread}
          </span>
        </div>

        <span
          title={
            lastSavedAt
              ? `Auto-saved at ${new Date(lastSavedAt).toLocaleTimeString()}`
              : "Progress saves automatically"
          }
          className="hidden items-center gap-1 rounded-full border border-zinc-800/80 bg-zinc-950/60 px-2.5 py-1.5 text-[11px] text-zinc-400 xl:inline-flex"
        >
          <Save className="h-3 w-3 text-emerald-400/80" />
          <span>Saved</span>
        </span>

        {/* Audio controls */}
        <div className="hidden xl:block">
          <LanguageSelector compact />
        </div>
        <button
          type="button"
          onClick={onToggleMixer}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
            mixerOpen
              ? "border-amber-500/70 bg-amber-950/35 text-amber-200"
              : "border-zinc-800/90 bg-zinc-950/70 text-zinc-300 hover:border-zinc-600 hover:text-zinc-100"
          }`}
          aria-label="Open audio mixer"
          title="Audio Direction & Mixer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800/90 bg-zinc-950/70 text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100"
          aria-label={audioMuted ? "Unmute audio" : "Mute audio"}
          title={audioMuted ? "Unmute (M)" : "Mute (M)"}
        >
          {audioMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-red-400" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleSubtitles}
          className={`hidden h-8 w-8 items-center justify-center rounded-full border transition sm:inline-flex ${
            showSubtitles
              ? "border-amber-600/60 bg-amber-950/30 text-amber-200"
              : "border-zinc-800/90 bg-zinc-950/70 text-zinc-500 hover:text-zinc-300"
          }`}
          aria-label="Toggle subtitles"
          title={showSubtitles ? "Hide subtitles" : "Show subtitles"}
        >
          <Subtitles className="h-3.5 w-3.5" />
        </button>

        {/* Case file drawer triggers */}
        <button
          type="button"
          onClick={() => onOpenDrawer("inventory")}
          className="inline-flex items-center gap-1 rounded-full border border-zinc-800/90 bg-zinc-950/70 px-2 py-1.5 text-xs text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-100 sm:px-2.5"
          aria-label="Open inventory"
        >
          <Package className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-mono text-[11px]">
            {engine.inventory.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenDrawer("evidence")}
          className="inline-flex items-center gap-1 rounded-full border border-zinc-800/90 bg-zinc-950/70 px-2 py-1.5 text-xs text-zinc-300 transition hover:border-red-500/50 hover:text-red-100 sm:px-2.5"
          aria-label="Open evidence"
        >
          <FileText className="h-3.5 w-3.5 text-red-400" />
          <span className="font-mono text-[11px]">
            {engine.evidence.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenDrawer("trust")}
          className="hidden h-8 w-8 items-center justify-center rounded-full border border-zinc-800/90 bg-zinc-950/70 text-zinc-400 transition hover:border-sky-600/60 hover:text-sky-200 sm:inline-flex"
          aria-label="Open characters and trust"
          title="Characters & Trust"
        >
          <Users className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onOpenDrawer("log")}
          className="hidden h-8 w-8 items-center justify-center rounded-full border border-zinc-800/90 bg-zinc-950/70 text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-100 md:inline-flex"
          aria-label="Open choice log"
          title="Choice Log"
        >
          <History className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
