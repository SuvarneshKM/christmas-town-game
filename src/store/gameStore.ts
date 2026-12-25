"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { PROLOGUE_MANIFEST } from "@/data/prologue";
import {
  applyChoice,
  createInitialState,
  type EngineState,
} from "@/lib/sceneforge";

export type DrawerTab = "inventory" | "evidence" | "log" | null;

export const SAVE_STORAGE_KEY = "christmas-town-thirteenth-bell-save-v1";

interface GameStoreState {
  engine: EngineState;
  hasActiveSave: boolean;
  lastSavedAt: number | null;
  lastError: string | null;
  audioMuted: boolean;
  audioVolume: number;
  showSubtitles: boolean;
  drawerTab: DrawerTab;
  hasHydrated: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  startNewGame: () => void;
  choose: (choiceId: string) => void;
  toggleMute: () => void;
  setAudioVolume: (volume: number) => void;
  toggleSubtitles: () => void;
  setDrawerTab: (tab: DrawerTab) => void;
  clearError: () => void;
  resetSave: () => void;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      engine: createInitialState(PROLOGUE_MANIFEST),
      hasActiveSave: false,
      lastSavedAt: null,
      lastError: null,
      audioMuted: false,
      audioVolume: 0.85,
      showSubtitles: true,
      drawerTab: null,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      startNewGame: () => {
        const now = Date.now();
        set({
          engine: createInitialState(PROLOGUE_MANIFEST, now),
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
          const result = applyChoice(PROLOGUE_MANIFEST, current, choiceId, now);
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

      setAudioVolume: (volume) =>
        set({ audioVolume: Math.max(0, Math.min(1, volume)) }),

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
          engine: createInitialState(PROLOGUE_MANIFEST, now),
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
        audioVolume: state.audioVolume,
        showSubtitles: state.showSubtitles,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
