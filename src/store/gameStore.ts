"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { STORY_MANIFEST } from "@/data/story";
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

export const SAVE_STORAGE_KEY = "christmas-town-thirteenth-bell-save-v1";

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
  engine: EngineState;
  hasActiveSave: boolean;
  lastSavedAt: number | null;
  lastError: string | null;

  audioMuted: boolean;
  mixer: MixerVolumes;
  radioFilterEnabled: boolean;
  showSubtitles: boolean;
  mixerOpen: boolean;
  drawerTab: DrawerTab;
  hasHydrated: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  startNewGame: () => void;
  choose: (choiceId: string) => void;
  toggleMute: () => void;
  setChannelVolume: (channel: AudioChannel, value: number) => void;
  toggleRadioFilter: () => void;
  resetMixer: () => void;
  setMixerOpen: (open: boolean) => void;
  toggleSubtitles: () => void;
  setDrawerTab: (tab: DrawerTab) => void;
  clearError: () => void;
  resetSave: () => void;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      engine: createInitialState(STORY_MANIFEST),
      hasActiveSave: false,
      lastSavedAt: null,
      lastError: null,

      audioMuted: false,
      mixer: { ...DEFAULT_MIXER_VOLUMES },
      radioFilterEnabled: true,
      showSubtitles: true,
      mixerOpen: false,
      drawerTab: null,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      startNewGame: () => {
        const now = Date.now();
        set({
          engine: createInitialState(STORY_MANIFEST, now),
          hasActiveSave: true,
          lastSavedAt: now,
          lastError: null,
          drawerTab: null,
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
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        engine: state.engine,
        hasActiveSave: state.hasActiveSave,
        lastSavedAt: state.lastSavedAt,
        audioMuted: state.audioMuted,
        mixer: state.mixer,
        radioFilterEnabled: state.radioFilterEnabled,
        showSubtitles: state.showSubtitles,
      }),
      merge: (persisted, current) => {
        const data = (persisted ?? {}) as Partial<GameStoreState>;
        return {
          ...current,
          ...data,
          engine: migrateEngineState(data.engine),
          mixer: {
            ...DEFAULT_MIXER_VOLUMES,
            ...(data.mixer ?? {}),
          },
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
