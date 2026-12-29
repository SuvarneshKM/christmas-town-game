"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  Radio,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import type { AudioChannel, MixerVolumes } from "@/lib/audio/config";
import { LanguageSelector } from "./LanguageSelector";

const CHANNELS: {
  key: AudioChannel;
  label: string;
  hint: string;
}[] = [
  { key: "master", label: "Master", hint: "Overall output level" },
  { key: "dialogue", label: "Dialogue", hint: "Whisper & radio voices" },
  { key: "ambience", label: "Ambience", hint: "Winter wind & low drone" },
  { key: "radio", label: "Radio Static", hint: "104.3 carrier hiss" },
  { key: "bells", label: "Distant Bells", hint: "Belfry resonance & tolls" },
  { key: "sfx", label: "Effects", hint: "Footsteps & tension cues" },
];

export function AudioMixerPanel({
  open,
  onClose,
  mixer,
  muted,
  radioFilterEnabled,
  ambienceActive,
  onChangeVolume,
  onToggleMute,
  onToggleRadioFilter,
  onReset,
  onPreviewBell,
  onPreviewStatic,
}: {
  open: boolean;
  onClose: () => void;
  mixer: MixerVolumes;
  muted: boolean;
  radioFilterEnabled: boolean;
  ambienceActive: boolean;
  onChangeVolume: (channel: AudioChannel, value: number) => void;
  onToggleMute: () => void;
  onToggleRadioFilter: () => void;
  onReset: () => void;
  onPreviewBell: () => void;
  onPreviewStatic: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="mixer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px]"
          />
          <motion.aside
            key="mixer-panel"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            aria-label="Audio mixer controls"
            className="fixed right-3 top-16 z-40 w-[calc(100vw-1.5rem)] max-w-xs rounded-2xl border border-zinc-800/90 bg-[#0a0d14]/95 p-5 shadow-2xl backdrop-blur-xl sm:right-6"
          >
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-amber-400" />
                <h2 className="font-serif text-lg tracking-wide text-zinc-100">
                  Audio Direction
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close audio mixer"
                className="rounded-full p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 border-b border-zinc-800/80 pb-3">
              <LanguageSelector compact showAudioNote />
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/60 px-3 py-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-zinc-400">
                <Wind
                  className={`h-3.5 w-3.5 ${
                    ambienceActive && !muted
                      ? "text-emerald-400"
                      : "text-zinc-600"
                  }`}
                />
                {muted
                  ? "All layers muted"
                  : ambienceActive
                    ? "Layered ambience active"
                    : "Ambience awaiting interaction"}
              </span>
              <button
                type="button"
                onClick={onToggleMute}
                className="inline-flex items-center gap-1 text-zinc-200 transition hover:text-amber-200"
              >
                {muted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-red-400" />
                    <span>Unmute</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                    <span>Mute</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              {CHANNELS.map(({ key, label, hint }) => {
                const pct = Math.round(mixer[key] * 100);
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor={`mixer-${key}`}
                        className="font-medium text-zinc-200"
                      >
                        {label}
                      </label>
                      <span className="font-mono text-[11px] text-zinc-400">
                        {pct}%
                      </span>
                    </div>
                    <input
                      id={`mixer-${key}`}
                      type="range"
                      min={0}
                      max={100}
                      value={pct}
                      onChange={(e) =>
                        onChangeVolume(key, Number(e.target.value) / 100)
                      }
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-800 accent-amber-500"
                    />
                    <p className="text-[10px] text-zinc-500">{hint}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 border-t border-zinc-800/80 pt-3.5">
              <button
                type="button"
                onClick={onToggleRadioFilter}
                aria-pressed={radioFilterEnabled}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition ${
                  radioFilterEnabled
                    ? "border-amber-600/60 bg-amber-950/25 text-amber-100"
                    : "border-zinc-800 bg-zinc-950/50 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Radio className="h-3.5 w-3.5 text-amber-400" />
                  <span>Radio Transmission Filter</span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {radioFilterEnabled ? "ON" : "OFF"}
                </span>
              </button>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onPreviewBell}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-2 text-[11px] text-zinc-300 transition hover:border-red-700/60 hover:text-red-100"
                >
                  <Bell className="h-3 w-3 text-red-400" />
                  <span>Test Bell</span>
                </button>
                <button
                  type="button"
                  onClick={onPreviewStatic}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 py-2 text-[11px] text-zinc-300 transition hover:border-amber-600/60 hover:text-amber-100"
                >
                  <Radio className="h-3 w-3 text-amber-400" />
                  <span>Test Static</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onReset}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-transparent py-1.5 text-[11px] text-zinc-500 transition hover:border-zinc-800 hover:text-zinc-300"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Mixer</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
