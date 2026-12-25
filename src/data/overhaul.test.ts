import { describe, expect, it } from "bun:test";
import { STORY_MANIFEST } from "@/data/story";
import { CHOICE_HOTSPOT_LAYOUTS } from "@/data/hotspots";
import { getCurrentObjective } from "@/data/objectives";
import { createInitialState } from "@/lib/sceneforge";

describe("Gameplay Overhaul — Objectives & Spatial Hotspots", () => {
  it("gives every non-ending node a concise, clear objective", () => {
    const base = createInitialState(STORY_MANIFEST, 1000);
    for (const node of Object.values(STORY_MANIFEST.nodes)) {
      if (node.isEnding) continue;
      const obj = getCurrentObjective({
        ...base,
        currentNodeId: node.id,
        currentSceneId: node.sceneId,
      });
      expect(obj.headline.length).toBeGreaterThan(3);
      expect(obj.headline.length).toBeLessThanOrEqual(48);
    }
  });

  it("maps every choice in the story to a valid spatial hotspot inside bounds", () => {
    for (const node of Object.values(STORY_MANIFEST.nodes)) {
      for (const choice of node.choices) {
        const hs = CHOICE_HOTSPOT_LAYOUTS[choice.id];
        expect(hs).toBeDefined();
        expect(hs.xPercent).toBeGreaterThanOrEqual(5);
        expect(hs.xPercent).toBeLessThanOrEqual(95);
        expect(hs.yPercent).toBeGreaterThanOrEqual(10);
        expect(hs.yPercent).toBeLessThanOrEqual(90);
      }
    }
  });

  it("opening scene immediately directs the player to enter Christmas Town", () => {
    const start = createInitialState(STORY_MANIFEST, 1000);
    expect(start.currentNodeId).toBe("arrival_gate");
    expect(getCurrentObjective(start).headline).toBe("Enter Christmas Town");
  });
});
