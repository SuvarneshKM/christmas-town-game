import type { StoryNode } from "@/lib/sceneforge";

export const TOY_SHOP_NODES: Record<string, StoryNode> = {
  toy_shop_entry: {
    id: "toy_shop_entry",
    sceneId: "toy_shop",
    title: "Vance Clockwork & Toys",
    atmosphere: "toy_shop",
    ambient: { label: "Dozens of tiny wind-up gears ticking out of sync", tone: "wind" },
    lines: [
      {
        id: "ts_1",
        speaker: "narrator",
        stageDirection: "11:53 PM — Shelves of painted nutcrackers stare toward the door.",
        text: "The shop smells of cedar shavings and warm solder. Behind the glass counter, a young woman polishes a silver music box whose melody skips a single hollow note every revolution.",
        audio: { sfx: "chime" },
      },
      {
        id: "ts_2",
        speaker: "clara",
        text: "Oh—careful with the bell above the door! If it rings too late, Arthur makes us start the display window over again. What year did you drive in from?",
        audio: {
          emotionHint: "bright smile edged with nervous hurry",
          sarvamText:
            "Oh—careful with the bell above the door! If it rings too late, Arthur makes us start the display window over again. What year did you drive in from?",
          sarvamSpeaker: "ananya_en_expressive",
        },
      },
    ],
    choices: [
      {
        id: "clara_be_gentle",
        label: "Tell her gently that it's decades past 1986",
        sublabel: "Keep your voice steady and watch how she reacts.",
        nextNodeId: "toy_shop_truth",
        tone: "cautious",
        effects: [
          { type: "adjust_trust", characterId: "clara", delta: 20 },
          { type: "adjust_dread", delta: 5 },
        ],
      },
      {
        id: "clara_play_along",
        label: "Smile and play along—say you're just passing through for the parade",
        sublabel: "Avoid frightening her while scanning the workbench.",
        nextNodeId: "toy_shop_search",
        tone: "curious",
        effects: [
          { type: "adjust_trust", characterId: "clara", delta: -10 },
          { type: "adjust_dread", delta: 8 },
        ],
      },
    ],
  },
  toy_shop_truth: {
    id: "toy_shop_truth",
    sceneId: "toy_shop",
    title: "The Skipped Note",
    atmosphere: "toy_shop",
    ambient: { label: "Slow wind-up music box winding down", tone: "bell_drone" },
    lines: [
      {
        id: "tst_1",
        speaker: "clara",
        text: "Decades? No... no, the blizzard knocked the radio out yesterday. Wait—why does my ledger say December twenty-fourth forty times in a row?",
        audio: {
          emotionHint: "faltering disbelief",
          sarvamText:
            "Decades? No... no, the blizzard knocked the radio out yesterday. Wait—why does my ledger say December twenty-fourth forty times in a row?",
          sarvamSpeaker: "ananya_en_expressive",
        },
      },
      {
        id: "tst_2",
        speaker: "narrator",
        text: "Her hand trembles against the glass. Slowly, she slides a tiny silver music-box key across the felt.",
      },
      {
        id: "tst_3",
        speaker: "clara",
        text: "Take this. My father machined it to stop the tower escapement if the thirteenth chime ever got stuck. Don't tell Arthur I remembered.",
        audio: {
          emotionHint: "quiet fragile resolve",
          sarvamText:
            "<whisper>Take this. My father machined it to stop the tower escapement if the thirteenth chime ever got stuck. Don't tell Arthur I remembered.",
          sarvamSpeaker: "ananya_en_expressive",
        },
      },
    ],
    onEnterEffects: [
      { type: "add_item", itemId: "music_box_key" },
      { type: "set_flag", key: "clara_remembers", value: true },
    ],
    choices: [
      {
        id: "clara_check_drawer",
        label: "Check the scorched receipt tucked behind her register",
        nextNodeId: "toy_shop_receipt",
        tone: "curious",
        effects: [
          { type: "add_evidence", evidenceId: "toy_receipt_1986" },
          { type: "adjust_dread", delta: 4 },
        ],
      },
      {
        id: "clara_return_square",
        label: "Thank Clara and return to the Town Square",
        nextNodeId: "square_hub",
        tone: "cautious",
      },
    ],
  },
  toy_shop_search: {
    id: "toy_shop_search",
    sceneId: "toy_shop",
    title: "Beneath the Workbench",
    atmosphere: "toy_shop",
    ambient: { label: "Wooden clock pendulum ticking steadily", tone: "wind" },
    lines: [
      {
        id: "tss_1",
        speaker: "clara",
        text: "Good. The parade starts at twelve! Every clock here has to wait until Santa gives the signal.",
        audio: {
          emotionHint: "rehearsed forced cheer",
          sarvamText:
            "Good. The parade starts at twelve! Every clock here has to wait until Santa gives the signal.",
          sarvamSpeaker: "ananya_en_expressive",
        },
      },
      {
        id: "tss_2",
        speaker: "narrator",
        text: "While she hums to the painted soldiers, your hand brushes a folded slip of scorched receipt taped beneath the edge of the counter.",
      },
    ],
    onEnterEffects: [{ type: "add_evidence", evidenceId: "toy_receipt_1986" }],
    choices: [
      {
        id: "tss_return_square",
        label: "Slip the receipt away and return to the Town Square",
        nextNodeId: "square_hub",
        tone: "cautious",
      },
    ],
  },
  toy_shop_receipt: {
    id: "toy_shop_receipt",
    sceneId: "toy_shop",
    title: "Signed in 1986",
    atmosphere: "toy_shop",
    ambient: { label: "Faint spring tension humming", tone: "bell_drone" },
    lines: [
      {
        id: "tsr_1",
        speaker: "caretaker",
        text: "\"Dec 24, 1986 — Arthur Hollis. One custom brass ratchet to hold the midnight gear. Paid in full.\"",
      },
      {
        id: "tsr_2",
        speaker: "narrator",
        text: "Even Clara looks pale staring at her father's handwriting. You tuck the hidden evidence safely into your coat.",
      },
    ],
    choices: [
      {
        id: "tsr_back_to_square",
        label: "Leave the workshop and step back into the square",
        nextNodeId: "square_hub",
        tone: "curious",
      },
    ],
  },
};
