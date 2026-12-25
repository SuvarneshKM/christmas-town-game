import type { StoryNode } from "@/lib/sceneforge";

export const POST_OFFICE_NODES: Record<string, StoryNode> = {
  post_office_entry: {
    id: "post_office_entry",
    sceneId: "post_office",
    title: "Dead-Letter Depot",
    atmosphere: "post_office",
    ambient: { label: "Brass desk lamp buzzing over paper stacks", tone: "static" },
    lines: [
      {
        id: "po_1",
        speaker: "narrator",
        stageDirection: "11:56 PM — Mail cubbies stretch to the darkened ceiling.",
        text: "Behind the iron teller grille sits a silver-haired woman stamping envelopes with crisp, mechanical precision. Every envelope reads: RETURN TO SENDER.",
      },
      {
        id: "po_2",
        speaker: "mrs_hale",
        text: "Save the pleasantries. Everyone else in town smiles till their jaw aches. You want out—or do you want to know why your envelope is already stamped?",
        audio: {
          emotionHint: "clipped dry candor",
          sarvamText:
            "Save the pleasantries. Everyone else in town smiles till their jaw aches. You want out—or do you want to know why your envelope is already stamped?",
          sarvamSpeaker: "ananya_en_expressive",
        },
      },
    ],
    choices: [
      {
        id: "po_ask_escape",
        label: "Ask how to leave before the bell hits thirteen",
        sublabel: "Keep it honest and direct with her.",
        nextNodeId: "post_office_pass",
        tone: "bold",
        effects: [
          { type: "adjust_trust", characterId: "mrs_hale", delta: 24 },
          { type: "add_item", itemId: "postmaster_pass" },
        ],
      },
      {
        id: "po_ask_letters",
        label: "Ask about the stacked letters stamped with future years",
        sublabel: "Look closer at the cubbies marked 1994, 2008, and 2026.",
        nextNodeId: "post_office_letters",
        tone: "curious",
        effects: [
          { type: "adjust_trust", characterId: "mrs_hale", delta: 15 },
          { type: "add_evidence", evidenceId: "future_letters" },
          { type: "adjust_dread", delta: 7 },
        ],
      },
    ],
  },
  post_office_pass: {
    id: "post_office_pass",
    sceneId: "post_office",
    title: "The Night Courier's Seal",
    atmosphere: "post_office",
    ambient: { label: "Heavy iron stamp thudding softly", tone: "static" },
    lines: [
      {
        id: "pop_1",
        speaker: "mrs_hale",
        text: "Take the transit seal. Unlatch the highway chain from the tower porch before thirteen lands—don't look back at the lights.",
        audio: {
          emotionHint: "brisk protective warning",
          sarvamText:
            "Take the transit seal. Unlatch the highway chain from the tower porch before thirteen lands—don't look back at the lights.",
          sarvamSpeaker: "ananya_en_expressive",
        },
      },
      {
        id: "pop_2",
        speaker: "narrator",
        text: "She slides a heavy brass badge beneath the grille. Across the counter, a bundle of letters stamped 2026 glints under the lamp.",
      },
    ],
    onEnterEffects: [{ type: "add_evidence", evidenceId: "future_letters" }],
    choices: [
      {
        id: "pop_return_square",
        label: "Pocket the transit seal and return to the Town Square",
        nextNodeId: "square_hub",
        tone: "curious",
      },
    ],
  },
  post_office_letters: {
    id: "post_office_letters",
    sceneId: "post_office",
    title: "Return to Sender",
    atmosphere: "post_office",
    ambient: { label: "Paper whispering in the cold draft", tone: "wind" },
    lines: [
      {
        id: "pol_1",
        speaker: "mrs_hale",
        text: "Every few winters the road brings another stranded car at 11:47. Arthur calls it hospitality. I call it collecting keepsakes.",
        audio: {
          emotionHint: "bitter weary clarity",
          sarvamText:
            "Every few winters the road brings another stranded car at 11:47. Arthur calls it hospitality. I call it collecting keepsakes.",
          sarvamSpeaker: "ananya_en_expressive",
        },
      },
      {
        id: "pol_2",
        speaker: "narrator",
        text: "Before you leave, she presses a stamped brass transit seal into your hand—just in case you decide to walk away.",
      },
    ],
    onEnterEffects: [{ type: "add_item", itemId: "postmaster_pass" }],
    choices: [
      {
        id: "pol_return_square",
        label: "Thank Evelyn and return to the Town Square",
        nextNodeId: "square_hub",
        tone: "cautious",
      },
    ],
  },
};
