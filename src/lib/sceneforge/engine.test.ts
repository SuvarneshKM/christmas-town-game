import { describe, expect, it } from "bun:test";
import { PROLOGUE_MANIFEST } from "@/data/prologue";
import {
  applyChoice,
  applyEffects,
  createInitialState,
  evaluateCondition,
  getAvailableChoices,
  getProgress,
  validateManifest,
} from "./engine";

describe("SceneForge Engine", () => {
  it("validates the complete prologue manifest with no errors or warnings", () => {
    const result = validateManifest(PROLOGUE_MANIFEST);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("initializes deterministically at the start node", () => {
    const s1 = createInitialState(PROLOGUE_MANIFEST, 1000);
    const s2 = createInitialState(PROLOGUE_MANIFEST, 1000);
    expect(s1).toEqual(s2);
    expect(s1.currentNodeId).toBe("arrival_gate");
    expect(s1.currentSceneId).toBe("arrival");
    expect(s1.inventory).toEqual([]);
    expect(s1.evidence).toEqual([]);
    expect(s1.endingId).toBeNull();
  });

  it("deduplicates items/evidence and clamps dread between 0 and 100", () => {
    const initial = createInitialState(PROLOGUE_MANIFEST, 1000);
    const updated = applyEffects(initial, [
      { type: "add_item", itemId: "brass_key" },
      { type: "add_item", itemId: "brass_key" },
      { type: "add_evidence", evidenceId: "missing_ordinance" },
      { type: "add_evidence", evidenceId: "missing_ordinance" },
      { type: "adjust_dread", delta: 200 },
    ]);

    expect(updated.inventory).toEqual(["brass_key"]);
    expect(updated.evidence).toEqual(["missing_ordinance"]);
    expect(updated.dread).toBe(100);
    // Original state remains immutable
    expect(initial.inventory).toEqual([]);
    expect(initial.dread).toBe(12);

    const lowered = applyEffects(updated, [{ type: "adjust_dread", delta: -500 }]);
    expect(lowered.dread).toBe(0);
  });

  it("evaluates compound conditions accurately", () => {
    const state = applyEffects(createInitialState(PROLOGUE_MANIFEST, 1000), [
      { type: "add_item", itemId: "brass_key" },
      { type: "set_flag", key: "heard_frequency", value: true },
    ]);

    expect(
      evaluateCondition(state, {
        type: "all",
        conditions: [
          { type: "has_item", itemId: "brass_key" },
          { type: "flag_equals", key: "heard_frequency", value: true },
        ],
      }),
    ).toBe(true);

    expect(
      evaluateCondition(state, {
        type: "not",
        condition: { type: "has_item", itemId: "cracked_lantern" },
      }),
    ).toBe(true);
  });

  it("locks conditional choices when required items are missing and unlocks them when collected", () => {
    // Rush straight to square without collecting brass_key or cracked_lantern
    let state = createInitialState(PROLOGUE_MANIFEST, 1000);
    state = applyChoice(PROLOGUE_MANIFEST, state, "follow_tracks", 2000).state;
    state = applyChoice(PROLOGUE_MANIFEST, state, "tune_to_1043", 3000).state;
    state = applyChoice(PROLOGUE_MANIFEST, state, "enter_square_from_tuned", 4000).state;

    const lockedChoices = getAvailableChoices(PROLOGUE_MANIFEST, state);
    const hatch = lockedChoices.find((c) => c.choice.id === "unlock_belfry_hatch");
    const fountain = lockedChoices.find((c) => c.choice.id === "search_fountain");
    expect(hatch?.available).toBe(false);
    expect(fountain?.available).toBe(false);
    expect(() =>
      applyChoice(PROLOGUE_MANIFEST, state, "unlock_belfry_hatch", 5000),
    ).toThrow(/locked/);

    // Now play the brass_key path to Keeper's Warning ending
    let keyRun = createInitialState(PROLOGUE_MANIFEST, 1000);
    keyRun = applyChoice(PROLOGUE_MANIFEST, keyRun, "inspect_plaque", 2000).state;
    keyRun = applyChoice(PROLOGUE_MANIFEST, keyRun, "take_brass_key", 3000).state;
    keyRun = applyChoice(PROLOGUE_MANIFEST, keyRun, "cut_radio_power", 4000).state;
    expect(keyRun.evidence).toContain("frost_polaroid"); // onEnterEffects fired
    keyRun = applyChoice(PROLOGUE_MANIFEST, keyRun, "enter_square_from_dark", 5000).state;

    const unlockedChoices = getAvailableChoices(PROLOGUE_MANIFEST, keyRun);
    expect(
      unlockedChoices.find((c) => c.choice.id === "unlock_belfry_hatch")?.available,
    ).toBe(true);

    keyRun = applyChoice(PROLOGUE_MANIFEST, keyRun, "unlock_belfry_hatch", 6000).state;
    expect(keyRun.evidence).toContain("clapper_ledger");
    const endStep = applyChoice(PROLOGUE_MANIFEST, keyRun, "bar_the_chain", 7000);
    expect(endStep.node.isEnding).toBe(true);
    expect(endStep.state.endingId).toBe("keepers_warning");
    expect(endStep.state.choiceHistory.length).toBe(6);

    const progress = getProgress(PROLOGUE_MANIFEST, endStep.state);
    expect(progress.sceneOrder).toBe(3);
    expect(progress.totalScenes).toBe(3);
    expect(progress.percent).toBeGreaterThan(0);
  });

  it("supports reaching the Answered Signal and Snowline endings", () => {
    let signalRun = createInitialState(PROLOGUE_MANIFEST, 1000);
    signalRun = applyChoice(PROLOGUE_MANIFEST, signalRun, "follow_tracks", 1100).state;
    signalRun = applyChoice(PROLOGUE_MANIFEST, signalRun, "answer_microphone", 1200).state;
    expect(signalRun.flags.answered_radio).toBe(true);
    signalRun = applyChoice(PROLOGUE_MANIFEST, signalRun, "enter_square_from_answered", 1300).state;
    signalRun = applyChoice(PROLOGUE_MANIFEST, signalRun, "grab_bell_rope", 1400).state;
    signalRun = applyChoice(PROLOGUE_MANIFEST, signalRun, "brace_for_thirteen", 1500).state;
    expect(signalRun.endingId).toBe("answered_signal");

    let snowRun = createInitialState(PROLOGUE_MANIFEST, 1000);
    snowRun = applyChoice(PROLOGUE_MANIFEST, snowRun, "check_maildrop", 1100).state;
    expect(snowRun.inventory).toContain("cracked_lantern");
    snowRun = applyChoice(PROLOGUE_MANIFEST, snowRun, "head_to_radio_with_lantern", 1200).state;
    snowRun = applyChoice(PROLOGUE_MANIFEST, snowRun, "tune_to_1043", 1300).state;
    snowRun = applyChoice(PROLOGUE_MANIFEST, snowRun, "enter_square_from_tuned", 1400).state;
    snowRun = applyChoice(PROLOGUE_MANIFEST, snowRun, "search_fountain", 1500).state;
    expect(snowRun.evidence).toContain("watchman_badge");
    snowRun = applyChoice(PROLOGUE_MANIFEST, snowRun, "heed_tag_and_retreat", 1600).state;
    expect(snowRun.endingId).toBe("snowline");
  });
});
