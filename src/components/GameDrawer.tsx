"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  Bell,
  Camera,
  Disc3,
  FileText,
  Flame,
  History,
  KeyRound,
  Mail,
  Package,
  Radio,
  RotateCcw,
  ScrollText,
  Settings,
  Users,
  X,
} from "lucide-react";
import type { EngineState, InventoryItem, StoryManifest } from "@/lib/sceneforge";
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
    case "tape":
      return <Disc3 className="h-4 w-4 text-red-300" />;
    case "bell":
      return <Bell className="h-4 w-4 text-amber-300" />;
    case "letter":
      return <Mail className="h-4 w-4 text-violet-300" />;
    case "gear":
      return <Settings className="h-4 w-4 text-amber-200" />;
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

  const characters = manifest.characters
    ? Object.values(manifest.characters)
    : [];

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

            <div className="grid grid-cols-4 border-b border-zinc-800/80 px-2 pt-2 text-[11px]">
              {(
                [
                  { id: "inventory", label: "Items", count: inventoryItems.length, icon: Package },
                  { id: "evidence", label: "Clues", count: evidenceItems.length, icon: FileText },
                  { id: "trust", label: "Trust", count: characters.length, icon: Users },
                  { id: "log", label: "Log", count: engine.choiceHistory.length, icon: History },
                ] as const
              ).map(({ id, label, count, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSwitchTab(id)}
                    className={`flex flex-col items-center justify-center gap-0.5 border-b-2 pb-2 pt-1 transition ${
                      active
                        ? "border-amber-500 text-amber-200"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <Icon className="h-3.5 w-3.5" />
                      <span className="font-mono text-[10px]">{count}</span>
                    </div>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {tab === "inventory" && (
                <div className="space-y-3">
                  {inventoryItems.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
                      Your pockets are empty. Explore the town to collect useful keys and tools.
                    </p>
                  ) : (
                    inventoryItems.map((item) => (
                      <div key={item.id} className="rounded-xl border border-zinc-800/90 bg-zinc-900/50 p-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/90">
                            <ItemIcon symbol={item.symbol} />
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-zinc-100">{item.name}</h3>
                            <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                              {manifest.scenes[item.foundIn].title}
                            </p>
                          </div>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">{item.description}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === "evidence" && (
                <div className="space-y-3">
                  {evidenceItems.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
                      No evidence documented yet. Hidden clues unlock the truth behind 1986.
                    </p>
                  ) : (
                    evidenceItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-red-950/60 bg-red-950/15 p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-900/50 bg-zinc-950/90">
                              <ItemIcon symbol={item.symbol} />
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-zinc-100">{item.name}</h3>
                              <p className="text-[11px] uppercase tracking-wider text-red-300/60">
                                {manifest.scenes[item.foundIn].title}
                              </p>
                            </div>
                          </div>
                          {item.hidden && (
                            <span className="rounded-full border border-sky-700/50 bg-sky-950/40 px-2 py-0.5 text-[9px] uppercase tracking-wider text-sky-200">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-zinc-300/90">{item.description}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === "trust" && (
                <div className="space-y-3">
                  {characters.map((char) => {
                    const trustScore = engine.trust[char.id] ?? char.initialTrust;
                    return (
                      <div
                        key={char.id}
                        className="rounded-xl border border-zinc-800/80 bg-zinc-900/45 p-3.5"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-zinc-100">{char.name}</span>
                          <span className="font-mono text-xs text-zinc-300">{trustScore}%</span>
                        </div>
                        <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                          {char.role} · {manifest.scenes[char.location].title}
                        </p>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                          <div
                            className="h-full transition-all duration-500"
                            style={{
                              width: `${trustScore}%`,
                              backgroundColor: char.accentColor,
                            }}
                          />
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                          {char.summary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === "log" && (
                <div className="space-y-3">
                  {engine.choiceHistory.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-500">
                      Your choices will be recorded here as you move through the town.
                    </p>
                  ) : (
                    engine.choiceHistory.map((entry, idx) => (
                      <div
                        key={`${entry.choiceId}-${idx}`}
                        className="border-l-2 border-amber-600/60 py-1 pl-3"
                      >
                        <p className="text-[10px] uppercase tracking-widest text-zinc-500">
                          {idx + 1}. {manifest.scenes[entry.sceneId].title}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-200">{entry.label}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-zinc-800/80 px-5 py-4">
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
                <span>Restart Story</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
