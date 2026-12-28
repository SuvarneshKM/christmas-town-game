import { describe, expect, it } from "bun:test";
import {
  CHAPTERS,
  TOTAL_CHAPTERS,
  getChapterByNumber,
  getChapterForNode,
} from "./chaptersConfig";
import { useGameStore } from "@/store/gameStore";

describe("Seven-Chapter Config & Bell Progression", () => {
  it("defines all 7 chapters with the exact authoritative titles and bell progression", () => {
    expect(TOTAL_CHAPTERS).toBe(7);
    expect(CHAPTERS.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(CHAPTERS.map((c) => c.bellCount)).toEqual([1, 3, 5, 7, 9, 11, 12]);
    expect(CHAPTERS.map((c) => c.title)).toEqual([
      "The Arrival",
      "The Town Square",
      "The Toymaker's Workshop",
      "The Forgotten Letter",
      "The Bellkeeper",
      "The Man in Red",
      "The Thirteenth Bell",
    ]);
    expect(getChapterForNode("post_office_entry")?.number).toBe(4);
    expect(getChapterForNode("church_entry")?.number).toBe(5);
    expect(getChapterByNumber(6)?.nodeId).toBe("santas_house_entry");
    expect(getChapterByNumber(7)?.nodeId).toBe("clock_tower_entry");
  });

  it("keeps bellCount monotonic and preserves discoveredEndings across new games", () => {
    const store = useGameStore.getState();
    store.startNewGame();
    expect(useGameStore.getState().engine.bellCount).toBe(1);

    store.syncBellCount(7);
    expect(useGameStore.getState().engine.bellCount).toBe(7);

    // Replaying an earlier chapter must never decrement bellCount
    store.syncBellCount(3);
    expect(useGameStore.getState().engine.bellCount).toBe(7);

    // Mid-chapter checkpoints persist cleanly
    store.setChapterCheckpoint(5, "bell_rope", "Inspect the bell rope");
    expect(useGameStore.getState().chapterCheckpoints[5]?.view).toBe("bell_rope");

    // Endings persist across New Game resets
    store.unlockEnding("christmas-morning");
    store.startNewGame();
    expect(useGameStore.getState().discoveredEndings).toContain("christmas-morning");
    expect(useGameStore.getState().chapterCheckpoints).toEqual({});
  });
});
