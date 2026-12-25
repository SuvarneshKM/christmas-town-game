import { describe, expect, it } from "bun:test";
import { STORY_MANIFEST } from "@/data/story";
import {
  applyChoice,
  applyEffects,
  createInitialState,
  evaluateCondition,
  getAvailableChoices,
  getProgress,
  getTrust,
  validateManifest,
} from "./engine";

describe("SceneForge Engine — Milestone 3 Complete Story", () => {
  it("validates the complete 8-scene story manifest with no errors or warnings", () => {
    const result = validateManifest(STORY_MANIFEST);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(Object.keys(STORY_MANIFEST.scenes).length).toBe(8);
  });

  it("initializes character trust, bellCount = 0, and deterministic state", () => {
    const s1 = createInitialState(STORY_MANIFEST, 1000);
    const s2 = createInitialState(STORY_MANIFEST, 1000);
    expect(s1).toEqual(s2);
    expect(s1.currentNodeId).toBe("arrival_gate");
    expect(s1.bellCount).toBe(0);
    expect(getTrust(s1, "clara")).toBe(50);
    expect(getTrust(s1, "nick")).toBe(35);
    expect(s1.endingId).toBeNull();
  });

  it("clamps trust, bellCount, and dread, and deduplicates items/evidence", () => {
    const initial = createInitialState(STORY_MANIFEST, 1000);
    const updated = applyEffects(initial, [
      { type: "add_item", itemId: "brass_key" },
      { type: "add_item", itemId: "brass_key" },
      { type: "add_evidence", evidenceId: "toy_receipt_1986" },
      { type: "add_evidence", evidenceId: "toy_receipt_1986" },
      { type: "adjust_trust", characterId: "clara", delta: 90 },
      { type: "adjust_trust", characterId: "nick", delta: -120 },
      { type: "ring_bell", by: 20 },
      { type: "adjust_dread", delta: 200 },
    ]);

    expect(updated.inventory).toEqual(["brass_key"]);
    expect(updated.evidence).toEqual(["toy_receipt_1986"]);
    expect(getTrust(updated, "clara")).toBe(100);
    expect(getTrust(updated, "nick")).toBe(0);
    expect(updated.bellCount).toBe(13);
    expect(updated.dread).toBe(100);
    expect(initial.bellCount).toBe(0);
  });

  it("evaluates trust, bell count, and evidence count conditions accurately", () => {
    const state = applyEffects(createInitialState(STORY_MANIFEST, 1000), [
      { type: "adjust_trust", characterId: "clara", delta: 25 },
      { type: "ring_bell", by: 4 },
      { type: "add_evidence", evidenceId: "missing_ordinance" },
      { type: "add_evidence", evidenceId: "frost_polaroid" },
    ]);

    expect(
      evaluateCondition(state, {
        type: "all",
        conditions: [
          { type: "trust_at_least", characterId: "clara", value: 70 },
          { type: "bell_count_at_least", value: 4 },
          { type: "bell_count_below", value: 13 },
          { type: "min_evidence_count", value: 2 },
        ],
      }),
    ).toBe(true);
  });

  it("supports reaching Ending I — Escape", () => {
    let state = createInitialState(STORY_MANIFEST, 1000);
    state = applyChoice(STORY_MANIFEST, state, "inspect_plaque", 1100).state;
    state = applyChoice(STORY_MANIFEST, state, "take_brass_key", 1200).state;
    state = applyChoice(STORY_MANIFEST, state, "tune_to_1043", 1300).state;
    state = applyChoice(STORY_MANIFEST, state, "enter_square_from_tuned", 1400).state;
    state = applyChoice(STORY_MANIFEST, state, "visit_post_office", 1500).state;
    state = applyChoice(STORY_MANIFEST, state, "po_ask_escape", 1600).state;
    expect(state.inventory).toContain("postmaster_pass");
    state = applyChoice(STORY_MANIFEST, state, "pop_return_square", 1700).state;
    state = applyChoice(STORY_MANIFEST, state, "climb_clock_tower", 1800).state;
    state = applyChoice(STORY_MANIFEST, state, "inspect_belfry_ledger", 1900).state;

    const choices = getAvailableChoices(STORY_MANIFEST, state);
    expect(choices.find((c) => c.choice.id === "choose_escape")?.available).toBe(true);
    const end = applyChoice(STORY_MANIFEST, state, "choose_escape", 2000);
    expect(end.state.endingId).toBe("escape");
    expect(end.node.isEnding).toBe(true);
    expect(end.state.bellCount).toBeLessThan(13);
  });

  it("supports reaching Ending II — Eternal Christmas", () => {
    let state = createInitialState(STORY_MANIFEST, 1000);
    state = applyChoice(STORY_MANIFEST, state, "follow_tracks", 1100).state;
    state = applyChoice(STORY_MANIFEST, state, "answer_microphone", 1200).state;
    state = applyChoice(STORY_MANIFEST, state, "enter_square_from_answered", 1300).state;
    state = applyChoice(STORY_MANIFEST, state, "climb_clock_tower", 1400).state;
    state = applyChoice(STORY_MANIFEST, state, "climb_directly_to_bell", 1500).state;

    // Escape & The Truth should be locked without keys/evidence
    const choices = getAvailableChoices(STORY_MANIFEST, state);
    expect(choices.find((c) => c.choice.id === "choose_escape")?.available).toBe(false);
    expect(choices.find((c) => c.choice.id === "choose_the_truth")?.available).toBe(false);
    expect(() =>
      applyChoice(STORY_MANIFEST, state, "choose_the_truth", 1600),
    ).toThrow(/locked/);

    const end = applyChoice(STORY_MANIFEST, state, "choose_eternal_christmas", 1700);
    expect(end.state.endingId).toBe("eternal_christmas");
    expect(end.state.bellCount).toBe(13);
  });

  it("supports exploring all locations, collecting hidden evidence, save/resume round-trip, and reaching Ending III — The Truth", () => {
    let state = createInitialState(STORY_MANIFEST, 1000);
    state = applyChoice(STORY_MANIFEST, state, "check_maildrop", 1100).state;
    state = applyChoice(STORY_MANIFEST, state, "head_to_radio_with_lantern", 1200).state;
    state = applyChoice(STORY_MANIFEST, state, "cut_radio_power", 1300).state;
    expect(state.evidence).toContain("frost_polaroid");
    state = applyChoice(STORY_MANIFEST, state, "enter_square_from_dark", 1400).state;

    // Toy Shop
    state = applyChoice(STORY_MANIFEST, state, "visit_toy_shop", 1500).state;
    state = applyChoice(STORY_MANIFEST, state, "clara_be_gentle", 1600).state;
    expect(state.inventory).toContain("music_box_key");
    expect(getTrust(state, "clara")).toBe(70);
    state = applyChoice(STORY_MANIFEST, state, "clara_check_drawer", 1700).state;
    expect(state.evidence).toContain("toy_receipt_1986");
    state = applyChoice(STORY_MANIFEST, state, "tsr_back_to_square", 1800).state;

    // Simulate save/resume round-trip via JSON serialization
    const restored = JSON.parse(JSON.stringify(state)) as typeof state;

    // Church
    state = applyChoice(STORY_MANIFEST, restored, "visit_church", 1900).state;
    state = applyChoice(STORY_MANIFEST, state, "church_ask_about_register", 2000).state;
    expect(state.inventory).toContain("tuning_fork");
    expect(state.evidence).toContain("parish_register");
    state = applyChoice(STORY_MANIFEST, state, "church_back_to_square", 2100).state;

    // Santa's House
    state = applyChoice(STORY_MANIFEST, state, "visit_santas_house", 2200).state;
    state = applyChoice(STORY_MANIFEST, state, "nick_ask_if_tired", 2300).state;
    expect(state.evidence).toContain("original_reel_1986");
    expect(getTrust(state, "nick")).toBe(65);
    state = applyChoice(STORY_MANIFEST, state, "shc_go_to_clock_tower", 2400).state;

    // Clock Tower -> The Truth
    state = applyChoice(STORY_MANIFEST, state, "inspect_belfry_ledger", 2500).state;
    const end = applyChoice(STORY_MANIFEST, state, "choose_the_truth", 2600);
    expect(end.state.endingId).toBe("the_truth");
    expect(end.node.isEnding).toBe(true);
    expect(getProgress(STORY_MANIFEST, end.state).visitedCount).toBeGreaterThan(10);
  });
});
