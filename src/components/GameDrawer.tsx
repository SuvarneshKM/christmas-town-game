"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  Camera,
  FileText,
  Flame,
  History,
  KeyRound,
  Package,
  Radio,
  RotateCcw,
  ScrollText,
  X,
} from "lucide-react";
import type { InventoryItem, StoryManifest, EngineState } from "@/lib/sceneforge";
import type { DrawerTab } from "@/store/gameStore";

function ItemIcon({ symbol }: { symbol: InventoryItem["symbol"] }) {
  switch (symbol) {
    case "key":
      return <KeyRound className="h-4 w-4 text-amber-300" />;
    case "lantern":
      return <Flame className="h-4 w-4 text-amber-400" />;
    case "radio":
      return <Radio className="h-4 w-4 text-amber-300" />;
    case "camera":
      return <Camera className="h-4 w-4 text-sky-300" />;
    case "badge":
      return <Award className="h-4 w-4 text-zinc-300" />;
    case "note":
      return <ScrollText className="h-4 w-4 text-zinc-300" />;
    case "file":
    default:
      return <FileText className="h-4 w-4 text-zinc-300" />;
  }
}

export function GameDrawer({
  tab,
  onClose,
  onSwitchTab,
  manifest,
  engine,
  lastSavedAt,
  onRestart,
}: {
  tab: DrawerTab;
  onClose: () => void;
  onSwitchTab: (tab: Exclude<DrawerTab, null>) => void;
  manifest: StoryManifest;
  engine: EngineState;
  lastSavedAt: number | null;
  onRestart: () => void;
}) {
  const inventoryItems = engine.inventory
    .map((id) => manifest.items[id])
    .filter((item): item is InventoryItem => Boolean(item));

  const evidenceItems = engine.evidence
    .map((id) => manifest.items[id])
    .filter((item): item is InventoryItem => Boolean(item));

  const savedLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Not saved yet";

  return (
    <AnimatePresence>
      {tab && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[2px]"
          />
          <motion.aside
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            aria-label="Game case file drawer"
            className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l border-zinc-800/80 bg-[#0a0d13]/95 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-4">
              <h2 className="font-serif text-xl tracking-wide text-zinc-100">
                Case File
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                aria-label="Close drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 border-b border-zinc-800/80 px-3 pt-2 text-xs">
              {(
                [
                  {
                    id: "inventory",
                    label: "Items",
                    count: inventoryItems.length,
                    icon: Package,
                  },
                  {
                    id: "evidence",
                    label: "Evidence",
                    count: evidenceItems.length,
                    icon: FileText,
                  },
                  {
                    id: "log",
                    label: "Log",
                    count: engine.choiceHistory.length,
                    icon: History,
                  },
                ] as const
              ).map(({ id, label, count, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSwitchTab(id)}
                    className={`flex items-center justify-center gap-1.5 border-b-2 pb-2.5 pt-1.5 transition ${
                      active
                        ? "border-amber-500 text-amber-200"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                    <span className="rounded-full bg-zinc-800/90 px-1.5 py-0.5 text-[10px] text-zinc-300">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {tab === "inventory" && (
                <div className="space-y-3">
                  {inventoryItems.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
                      Your pockets are empty. Inspect objects along the gate and
                      booth to find useful items.
                    </p>
                  ) : (
                    inventoryItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-zinc-800/90 bg-zinc-900/50 p-3.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950/90 border border-zinc-800">
                            <ItemIcon symbol={item.symbol} />
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-zinc-100">
                              {item.name}
                            </h3>
                            <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                              {manifest.scenes[item.foundIn].title}
                            </p>
                          </div>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                          {item.description}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === "evidence" && (
                <div className="space-y-3">
                  {evidenceItems.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
                      No evidence documented yet. Clues unlock deeper context in
                      the Town Square.
                    </p>
                  ) : (
                    evidenceItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-red-950/60 bg-red-950/15 p-3.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-900/50 bg-zinc-950/90">
                            <ItemIcon symbol={item.symbol} />
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-zinc-100">
                              {item.name}
                            </h3>
                            <p className="text-[11px] uppercase tracking-wider text-red-300/60">
                              {manifest.scenes[item.foundIn].title}
                            </p>
                          </div>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-zinc-300/90">
                          {item.description}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === "log" && (
                <div className="space-y-3">
                  {engine.choiceHistory.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
                      Your decisions will be recorded here as you move through
                      the prologue.
                    </p>
                  ) : (
                    engine.choiceHistory.map((entry, idx) => (
                      <div
                        key={`${entry.choiceId}-${idx}`}
                        className="border-l-2 border-amber-600/60 pl-3 py-1"
                      >
                        <p className="text-[10px] uppercase tracking-widest text-zinc-500">
                          {idx + 1}. {manifest.scenes[entry.sceneId].title}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-200">
                          {entry.label}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-zinc-800/80 px-5 py-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Local Auto-Save</span>
                <span className="font-mono text-zinc-300">{savedLabel}</span>
              </div>
              <button
                type="button"
                onClick={onRestart}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-800/70 hover:bg-red-950/30 hover:text-red-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart Prologue</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
