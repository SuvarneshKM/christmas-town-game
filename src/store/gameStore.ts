"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { STORY_MANIFEST } from "@/data/story";
import { getChapterForNode } from "@/data/chaptersConfig";
import {
  applyChoice,
  createInitialState,
  type EngineState,
} from "@/lib/sceneforge";
import {
  clampVolume,
  DEFAULT_MIXER_VOLUMES,
  type AudioChannel,
  type MixerVolumes,
} from "@/lib/audio/config";

export type DrawerTab = "inventory" | "evidence" | "trust" | "log" | null;
export type LocaleCode = "en-IN" | "hi-IN" | "ml-IN";

export const SAVE_STORAGE_KEY = "christmas-town-thirteenth-bell-save-v1";
export const CURRENT_SAVE_VERSION = 2;

export interface ChapterCheckpoint {
  view: string;
  objective?: string;
  dialogueIndex?: number;
  updatedAt: number;
}

/** SSR-safe storage adapter that avoids accessing Node's experimental localStorage during prerender. */
const safeClientStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore quota/privacy errors
    }
  },
  removeItem: (name) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

function migrateEngineState(saved: Partial<EngineState> | undefined): EngineState {
  const fallback = createInitialState(STORY_MANIFEST);
  if (!saved || !saved.currentNodeId || !STORY_MANIFEST.nodes[saved.currentNodeId]) {
    return fallback;
  }

  return {
    ...fallback,
    ...saved,
    storyId: STORY_MANIFEST.id,
    storyVersion: STORY_MANIFEST.version,
    bellCount: typeof saved.bellCount === "number" ? saved.bellCount : 0,
    trust: {
      ...fallback.trust,
      ...(saved.trust ?? {}),
    },
    flags: { ...(saved.flags ?? {}) },
    inventory: Array.isArray(saved.inventory) ? saved.inventory : [],
    evidence: Array.isArray(saved.evidence) ? saved.evidence : [],
    visitedNodeIds: Array.isArray(saved.visitedNodeIds)
      ? saved.visitedNodeIds
      : [saved.currentNodeId],
    choiceHistory: Array.isArray(saved.choiceHistory) ? saved.choiceHistory : [],
  };
}

interface GameStoreState {
  saveVersion: number;
  engine: EngineState;
  hasActiveSave: boolean;
  lastSavedAt: number | null;
  lastError: string | null;

  audioMuted: boolean;
  mixer: MixerVolumes;
  radioFilterEnabled: boolean;
  showSubtitles: boolean;
  language: LocaleCode;
  mixerOpen: boolean;
  drawerTab: DrawerTab;
  hasHydrated: boolean;
  playerName: string;
  chapterTwoCompleted: boolean;
  chapterThreeCompleted: boolean;
  chapterFourCompleted: boolean;
  chapterFiveCompleted: boolean;
  chapterSixCompleted: boolean;
  chapterSevenCompleted: boolean;
  discoveredEndings: string[];
  gameStartedAt: number | null;
  chapterSevenScene: string | null;
  chapterSevenPlacedMemories: string[];
  chapterCheckpoints: Record<number, ChapterCheckpoint>;

  setHasHydrated: (hydrated: boolean) => void;
  startNewGame: () => void;
  choose: (choiceId: string) => void;
  recordEvidence: (evidenceId: string) => void;
  recordItem: (itemId: string) => void;
  setStoryFlag: (key: string, value: boolean | string | number) => void;
  addDreadOnce: (flagKey: string, delta: number) => void;
  syncBellCount: (targetBell: number) => void;
  setChapterCheckpoint: (chapterNumber: number, view: string, objective?: string, dialogueIndex?: number) => void;
  clearChapterCheckpoint: (chapterNumber: number) => void;
  unlockEnding: (endingId: string) => void;
  setChapterSevenProgress: (scene: string, placedMemories: string[]) => void;
  setPlayerName: (name: string) => void;
  setChapterTwoCompleted: (done: boolean) => void;
  setChapterThreeCompleted: (done: boolean) => void;
  setChapterFourCompleted: (done: boolean) => void;
  setChapterFiveCompleted: (done: boolean) => void;
  setChapterSixCompleted: (done: boolean) => void;
  setChapterSevenCompleted: (done: boolean) => void;
  devJumpToNode: (nodeId: string) => void;
  clearSavedGame: () => void;
  toggleMute: () => void;
  setChannelVolume: (channel: AudioChannel, value: number) => void;
  toggleRadioFilter: () => void;
  resetMixer: () => void;
  setMixerOpen: (open: boolean) => void;
  toggleSubtitles: () => void;
  setLanguage: (language: LocaleCode) => void;
  setDrawerTab: (tab: DrawerTab) => void;
  clearError: () => void;
  resetSave: () => void;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      saveVersion: CURRENT_SAVE_VERSION,
      engine: createInitialState(STORY_MANIFEST),
      hasActiveSave: false,
      lastSavedAt: null,
      lastError: null,

      audioMuted: false,
      mixer: { ...DEFAULT_MIXER_VOLUMES },
      radioFilterEnabled: true,
      showSubtitles: true,
      language: "en-IN" as LocaleCode,
      mixerOpen: false,
      drawerTab: null,
      hasHydrated: false,
      playerName: "",
      chapterTwoCompleted: false,
      chapterThreeCompleted: false,
      chapterFourCompleted: false,
      chapterFiveCompleted: false,
      chapterSixCompleted: false,
      chapterSevenCompleted: false,
      discoveredEndings: [],
      gameStartedAt: null,
      chapterSevenScene: null,
      chapterSevenPlacedMemories: [],
      chapterCheckpoints: {},

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      startNewGame: () => {
        const now = Date.now();
        // Preserve discoveredEndings across new games!
        set((state) => ({
          saveVersion: CURRENT_SAVE_VERSION,
          engine: {
            ...createInitialState(STORY_MANIFEST, now),
            bellCount: 1,
          },
          hasActiveSave: true,
          lastSavedAt: now,
          lastError: null,
          drawerTab: null,
          chapterTwoCompleted: false,
          chapterThreeCompleted: false,
          chapterFourCompleted: false,
          chapterFiveCompleted: false,
          chapterSixCompleted: false,
          chapterSevenCompleted: false,
          gameStartedAt: now,
          chapterSevenScene: null,
          chapterSevenPlacedMemories: [],
          chapterCheckpoints: {},
          discoveredEndings: state.discoveredEndings,
        }));
      },

      recordEvidence: (evidenceId) => {
        const current = get().engine;
        if (current.evidence.includes(evidenceId)) return;
        const now = Date.now();
        set({
          engine: {
            ...current,
            evidence: [...current.evidence, evidenceId],
            updatedAt: now,
          },
          hasActiveSave: true,
          lastSavedAt: now,
        });
      },

      recordItem: (itemId) => {
        const current = get().engine;
        if (current.inventory.includes(itemId)) return;
        const now = Date.now();
        set({
          engine: {
            ...current,
            inventory: [...current.inventory, itemId],
            updatedAt: now,
          },
          hasActiveSave: true,
          lastSavedAt: now,
        });
      },

      setStoryFlag: (key, value) => {
        const current = get().engine;
        const now = Date.now();
        set({
          engine: {
            ...current,
            flags: { ...current.flags, [key]: value },
            updatedAt: now,
          },
          hasActiveSave: true,
          lastSavedAt: now,
        });
      },

      addDreadOnce: (flagKey, delta) => {
        const current = get().engine;
        if (current.flags[flagKey]) return;
        const now = Date.now();
        const nextDread = Math.max(0, Math.min(100, current.dread + delta));
        set({
          engine: {
            ...current,
            dread: nextDread,
            flags: { ...current.flags, [flagKey]: true },
            updatedAt: now,
          },
          hasActiveSave: true,
          lastSavedAt: now,
        });
      },

      syncBellCount: (targetBell) => {
        const current = get().engine;
        const clamped = Math.max(0, Math.min(13, targetBell));
        if (current.bellCount >= clamped) return;
        const now = Date.now();
        set({
          engine: {
            ...current,
            bellCount: clamped,
            updatedAt: now,
          },
          lastSavedAt: now,
        });
      },

      setChapterCheckpoint: (chapterNumber, view, objective, dialogueIndex) => {
        const now = Date.now();
        set((state) => ({
          chapterCheckpoints: {
            ...state.chapterCheckpoints,
            [chapterNumber]: {
              view,
              objective,
              dialogueIndex,
              updatedAt: now,
            },
          },
          hasActiveSave: true,
          lastSavedAt: now,
        }));
      },

      clearChapterCheckpoint: (chapterNumber) => {
        set((state) => {
          const next = { ...state.chapterCheckpoints };
          delete next[chapterNumber];
          return { chapterCheckpoints: next };
        });
      },

      unlockEnding: (endingId) => {
        const current = get().discoveredEndings;
        if (current.includes(endingId)) return;
        set({
          discoveredEndings: [...current, endingId],
          chapterSevenCompleted: true,
          lastSavedAt: Date.now(),
        });
      },

      setChapterSevenProgress: (scene, placedMemories) => {
        set({
          chapterSevenScene: scene,
          chapterSevenPlacedMemories: placedMemories,
          lastSavedAt: Date.now(),
        });
      },

      setPlayerName: (name) => set({ playerName: name.trim().slice(0, 24) }),

      setChapterTwoCompleted: (done) => set({ chapterTwoCompleted: done }),
      setChapterThreeCompleted: (done) => set({ chapterThreeCompleted: done }),
      setChapterFourCompleted: (done) => set({ chapterFourCompleted: done }),
      setChapterFiveCompleted: (done) => set({ chapterFiveCompleted: done }),
      setChapterSixCompleted: (done) => set({ chapterSixCompleted: done }),
      setChapterSevenCompleted: (done) => set({ chapterSevenCompleted: done }),

      devJumpToNode: (nodeId) => {
        const target = STORY_MANIFEST.nodes[nodeId];
        if (!target) return;
        const current = get().engine;
        const now = Date.now();
        // Initialize prerequisite flags/items when jumping directly to a chapter
        const chPrereqFlags =
          target.id === "square_hub"
            ? {
                ...current.flags,
                heard_frequency: true,
                chapter_1_complete: true,
              }
            : target.id === "post_office_entry"
              ? {
                  ...current.flags,
                  heard_frequency: true,
                  chapter_1_complete: true,
                  chapter_3_complete: true,
                }
              : target.id === "church_entry"
                ? {
                    ...current.flags,
                    heard_frequency: true,
                    chapter_1_complete: true,
                    chapter_3_complete: true,
                    chapter_4_complete: true,
                  }
                : target.id === "santas_house_entry"
                  ? {
                      ...current.flags,
                      heard_frequency: true,
                      chapter_1_complete: true,
                      chapter_3_complete: true,
                      chapter_4_complete: true,
                      chapter05Complete: true,
                    }
                  : target.id === "clock_tower_entry"
                    ? {
                        ...current.flags,
                        heard_frequency: true,
                        chapter_1_complete: true,
                        chapter_3_complete: true,
                        chapter_4_complete: true,
                        chapter05Complete: true,
                        chapter06Complete: true,
                      }
                    : current.flags;
        const nextInventory = [...current.inventory];
        if (
          (target.id === "post_office_entry" ||
            target.id === "church_entry" ||
            target.id === "santas_house_entry" ||
            target.id === "clock_tower_entry") &&
          !nextInventory.includes("brass_key")
        ) {
          nextInventory.push("brass_key");
        }
        if (
          (target.id === "church_entry" ||
            target.id === "santas_house_entry" ||
            target.id === "clock_tower_entry") &&
          !nextInventory.includes("forgotten_letter_item")
        ) {
          nextInventory.push("forgotten_letter_item");
        }
        const nextEvidence = [...current.evidence];
        if (
          (target.id === "church_entry" ||
            target.id === "santas_house_entry" ||
            target.id === "clock_tower_entry") &&
          !nextEvidence.includes("forgotten_letter_evidence")
        ) {
          nextEvidence.push("forgotten_letter_evidence");
        }
        if (
          (target.id === "santas_house_entry" ||
            target.id === "clock_tower_entry") &&
          !nextEvidence.includes("clockmaker_photograph")
        ) {
          nextEvidence.push("clockmaker_photograph");
        }
        const chapterMeta = getChapterForNode(target.id);
        set({
          engine: {
            ...current,
            currentNodeId: target.id,
            currentSceneId: target.sceneId,
            inventory: nextInventory,
            evidence: nextEvidence,
            bellCount: chapterMeta
              ? Math.max(current.bellCount, chapterMeta.bellCount)
              : current.bellCount,
            flags: chPrereqFlags,
            endingId: target.isEnding ? (target.endingId ?? target.id) : null,
            visitedNodeIds: current.visitedNodeIds.includes(target.id)
              ? current.visitedNodeIds
              : [...current.visitedNodeIds, target.id],
            updatedAt: now,
          },
          lastError: null,
          drawerTab: null,
        });
      },

      clearSavedGame: () => {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(SAVE_STORAGE_KEY);
        }
        const now = Date.now();
        set({
          engine: createInitialState(STORY_MANIFEST, now),
          hasActiveSave: false,
          lastSavedAt: null,
          lastError: null,
          drawerTab: null,
          chapterTwoCompleted: false,
        });
      },

      choose: (choiceId) => {
        const current = get().engine;
        try {
          const now = Date.now();
          const result = applyChoice(STORY_MANIFEST, current, choiceId, now);
          set({
            engine: result.state,
            hasActiveSave: true,
            lastSavedAt: now,
            lastError: null,
          });
        } catch (err) {
          set({
            lastError:
              err instanceof Error ? err.message : "Could not advance scene.",
          });
        }
      },

      toggleMute: () => set((state) => ({ audioMuted: !state.audioMuted })),

      setChannelVolume: (channel, value) =>
        set((state) => ({
          mixer: {
            ...state.mixer,
            [channel]: clampVolume(value),
          },
        })),

      toggleRadioFilter: () =>
        set((state) => ({ radioFilterEnabled: !state.radioFilterEnabled })),

      resetMixer: () =>
        set({
          mixer: { ...DEFAULT_MIXER_VOLUMES },
          radioFilterEnabled: true,
          audioMuted: false,
        }),

      setMixerOpen: (open) => set({ mixerOpen: open }),

      toggleSubtitles: () =>
        set((state) => ({ showSubtitles: !state.showSubtitles })),

      setLanguage: (language) => {
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem("christmas-town-language-v1", language);
            document.documentElement.lang =
              language === "hi-IN" ? "hi" : language === "ml-IN" ? "ml" : "en";
          } catch {
            // Ignore
          }
        }
        set({ language });
      },

      setDrawerTab: (tab) =>
        set((state) => ({
          drawerTab: state.drawerTab === tab ? null : tab,
        })),

      clearError: () => set({ lastError: null }),

      resetSave: () => {
        const now = Date.now();
        set({
          engine: createInitialState(STORY_MANIFEST, now),
          hasActiveSave: false,
          lastSavedAt: null,
          lastError: null,
          drawerTab: null,
        });
      },
    }),
    {
      name: SAVE_STORAGE_KEY,
      storage: createJSONStorage(() => safeClientStorage),
      partialize: (state) => ({
        saveVersion: CURRENT_SAVE_VERSION,
        engine: state.engine,
        hasActiveSave: state.hasActiveSave,
        lastSavedAt: state.lastSavedAt,
        audioMuted: state.audioMuted,
        mixer: state.mixer,
        radioFilterEnabled: state.radioFilterEnabled,
        showSubtitles: state.showSubtitles,
        language: state.language,
        playerName: state.playerName,
        chapterTwoCompleted: state.chapterTwoCompleted,
        chapterThreeCompleted: state.chapterThreeCompleted,
        chapterFourCompleted: state.chapterFourCompleted,
        chapterFiveCompleted: state.chapterFiveCompleted,
        chapterSixCompleted: state.chapterSixCompleted,
        chapterSevenCompleted: state.chapterSevenCompleted,
        discoveredEndings: state.discoveredEndings,
        gameStartedAt: state.gameStartedAt,
        chapterSevenScene: state.chapterSevenScene,
        chapterSevenPlacedMemories: state.chapterSevenPlacedMemories,
        chapterCheckpoints: state.chapterCheckpoints,
      }),
      merge: (persisted, current) => {
        const data = (persisted ?? {}) as Partial<GameStoreState>;
        const migratedEngine = migrateEngineState(data.engine);
        // Legacy v1 migration: reconcile bellCount with current chapter without lowering existing progress
        const ch = getChapterForNode(migratedEngine.currentNodeId);
        const reconciledBell = ch
          ? Math.max(migratedEngine.bellCount, ch.bellCount)
          : migratedEngine.bellCount;
        return {
          ...current,
          ...data,
          saveVersion: CURRENT_SAVE_VERSION,
          engine: {
            ...migratedEngine,
            bellCount: Math.min(13, reconciledBell),
          },
          chapterCheckpoints:
            data.chapterCheckpoints && typeof data.chapterCheckpoints === "object"
              ? data.chapterCheckpoints
              : {},
          mixer: {
            ...DEFAULT_MIXER_VOLUMES,
            ...(data.mixer ?? {}),
          },
          language:
            data.language === "hi-IN" || data.language === "ml-IN" || data.language === "en-IN"
              ? data.language
              : "en-IN",
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        if (typeof window !== "undefined" && state?.language) {
          document.documentElement.lang =
            state.language === "hi-IN" ? "hi" : state.language === "ml-IN" ? "ml" : "en";
        }
      },
    },
  ),
);
