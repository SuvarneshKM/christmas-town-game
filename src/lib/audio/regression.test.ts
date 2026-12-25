import { describe, expect, it } from "bun:test";
import { STORY_MANIFEST } from "@/data/story";
import {
  applyChoice,
  createInitialState,
  getAvailableChoices,
} from "@/lib/sceneforge";
import { CHAPTER_TWO_ASSETS, CHAPTER_TWO_DIALOGUE_SUBTITLES } from "./chapterTwoCues";
import { OPENING_ASSETS } from "./openingCues";

describe("Regression — Chapter 1 -> Chapter 2 Progression & Non-Blocking Clues", () => {
  it("completes normal progression from Chapter 1 arrival into Chapter 2 Town Square", () => {
    let state = createInitialState(STORY_MANIFEST, 1000);
    expect(state.currentNodeId).toBe("arrival_gate");

    state = applyChoice(STORY_MANIFEST, state, "follow_tracks", 1100).state;
    state = applyChoice(STORY_MANIFEST, state, "tune_to_1043", 1200).state;
    state = applyChoice(STORY_MANIFEST, state, "enter_square_from_tuned", 1300).state;

    expect(state.currentNodeId).toBe("square_hub");
    expect(state.currentSceneId).toBe("town_square");
    expect(state.flags.heard_frequency).toBe(true);
    expect(state.bellCount).toBeGreaterThanOrEqual(1);
  });

  it("allows entering Toy Shop and Clock Tower without collecting optional clues", () => {
    let state = createInitialState(STORY_MANIFEST, 1000);
    state = applyChoice(STORY_MANIFEST, state, "follow_tracks", 1100).state;
    state = applyChoice(STORY_MANIFEST, state, "tune_to_1043", 1200).state;
    state = applyChoice(STORY_MANIFEST, state, "enter_square_from_tuned", 1300).state;

    const choices = getAvailableChoices(STORY_MANIFEST, state);
    expect(choices.find((c) => c.choice.id === "visit_toy_shop")?.available).toBe(true);
    expect(choices.find((c) => c.choice.id === "climb_clock_tower")?.available).toBe(true);
  });

  it("keeps Chapter 1 and Chapter 2 asset manifests cleanly separated and mapped", () => {
    expect(Object.keys(OPENING_ASSETS.audio).length).toBe(14);
    expect(Object.keys(CHAPTER_TWO_ASSETS.audio).length).toBe(10);
    expect(Object.keys(CHAPTER_TWO_ASSETS.dialogue).length).toBe(14);
    expect(CHAPTER_TWO_DIALOGUE_SUBTITLES.womanGreeting.src).toBe(
      CHAPTER_TWO_ASSETS.dialogue.womanGreeting,
    );
    expect(CHAPTER_TWO_DIALOGUE_SUBTITLES.playerWhatWasThat.src).toBe(
      CHAPTER_TWO_ASSETS.dialogue.playerWhatWasThat,
    );
  });
});
