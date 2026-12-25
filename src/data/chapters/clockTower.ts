import type { StoryNode } from "@/lib/sceneforge";

export const CLOCK_TOWER_NODES: Record<string, StoryNode> = {
  clock_tower_entry: {
    id: "clock_tower_entry",
    sceneId: "clock_tower",
    title: "The Thirteenth Belfry",
    atmosphere: "belfry_shadow",
    ambient: { label: "Massive bronze weight trembling overhead", tone: "bell_drone" },
    lines: [
      {
        id: "ct_1",
        speaker: "narrator",
        stageDirection: "11:59 PM — Iron stairs wind upward into the freezing dark.",
        text: "The great bronze bell hovers inches from its clapper. Beneath the floorboards, a brass escapement wheel ticks slowly toward the thirteenth notch.",
        audio: { sfx: "bell" },
      },
      {
        id: "ct_2",
        speaker: "whisper",
        text: "Twelve strokes are for the living. Thirteen keeps everyone warm.",
        audio: {
          emotionHint: "intimate resonant stillness",
          sarvamText:
            "<whisper>Twelve strokes are for the living. Thirteen keeps everyone warm.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [
      {
        id: "inspect_belfry_ledger",
        label: "Unlock the maintenance alcove and read the Belfry Ledger",
        sublabel: "Check the thirteen graphite tallies beside the chain.",
        nextNodeId: "clock_tower_final_choice",
        tone: "curious",
        conditions: [
          {
            type: "any",
            conditions: [
              { type: "has_item", itemId: "brass_key" },
              { type: "has_item", itemId: "music_box_key" },
              { type: "min_evidence_count", value: 2 },
            ],
          },
        ],
        lockedReason:
          "Requires Tarnished Brass Key, Silver Music-Box Key, or 2 pieces of evidence",
        effects: [
          { type: "add_evidence", evidenceId: "clapper_ledger" },
          { type: "adjust_dread", delta: 8 },
        ],
      },
      {
        id: "climb_directly_to_bell",
        label: "Step directly beneath the great bell as midnight approaches",
        sublabel: "Make your final decision before the thirteenth ring lands.",
        nextNodeId: "clock_tower_final_choice",
        tone: "dread",
        effects: [{ type: "adjust_dread", delta: 12 }],
      },
    ],
  },
  clock_tower_final_choice: {
    id: "clock_tower_final_choice",
    sceneId: "clock_tower",
    title: "12:00 AM",
    atmosphere: "belfry_shadow",
    ambient: { label: "Heavy silence stretching between chimes", tone: "bell_drone" },
    lines: [
      {
        id: "ctf_1",
        speaker: "narrator",
        text: "Midnight rolls across the frozen rooftops. One... four... eight... twelve. The snow stops falling completely. The clapper draws back for the thirteenth strike.",
        audio: { sfx: "bell" },
      },
      {
        id: "ctf_2",
        speaker: "protagonist",
        text: "One breath left. I can run for the highway, let the bell keep us all warm... or break the loop and face what morning brings.",
      },
    ],
    choices: [
      {
        id: "choose_escape",
        label: "Escape before the thirteenth stroke",
        sublabel: "Use your gate key or transit seal to break out onto the highway.",
        nextNodeId: "ending_escape",
        tone: "cautious",
        conditions: [
          {
            type: "all",
            conditions: [
              { type: "bell_count_below", value: 13 },
              {
                type: "any",
                conditions: [
                  { type: "has_item", itemId: "brass_key" },
                  { type: "has_item", itemId: "postmaster_pass" },
                  { type: "has_item", itemId: "cracked_lantern" },
                ],
              },
            ],
          },
        ],
        lockedReason:
          "Requires Brass Key, Postmaster's Transit Seal, or Cracked Lantern before bell 13",
      },
      {
        id: "choose_the_truth",
        label: "Stop the escapement and uncover The Truth",
        sublabel: "Break the 1986 loop using the town's hidden evidence.",
        nextNodeId: "ending_the_truth",
        tone: "bold",
        conditions: [
          {
            type: "any",
            conditions: [
              { type: "has_evidence", evidenceId: "original_reel_1986" },
              { type: "has_item", itemId: "music_box_key" },
              { type: "has_item", itemId: "tuning_fork" },
              { type: "min_evidence_count", value: 3 },
            ],
          },
        ],
        lockedReason:
          "Requires 3+ evidence, Music-Box Key, Tuning Fork, or 1986 Broadcast Reel",
        effects: [{ type: "set_flag", key: "broke_the_loop", value: true }],
      },
      {
        id: "choose_eternal_christmas",
        label: "Let the thirteenth bell ring — stay for Eternal Christmas",
        sublabel: "Release the rope and accept the warm, repeating Eve.",
        nextNodeId: "ending_eternal_christmas",
        tone: "dread",
        effects: [{ type: "set_bell_count", value: 13 }],
      },
    ],
  },
  ending_escape: {
    id: "ending_escape",
    sceneId: "clock_tower",
    title: "Escape",
    atmosphere: "foggy_gate",
    isEnding: true,
    endingId: "escape",
    endingTitle: "Ending I — Escape",
    endingTagline: "You left the warmth behind before midnight claimed your name.",
    endingSummary:
      "You unlatched the north chain seconds before the thirteenth stroke landed. Down the winding road, your engine turns over in the dark. Behind you, Christmas Town fades into ordinary fog—still faintly celebrating in a year that refuses to move on.",
    lines: [
      {
        id: "ee_1",
        speaker: "narrator",
        text: "The iron gate gives with a shriek of frost. Cold wind bites your lungs—real wind, moving forward into tomorrow.",
        audio: { sfx: "wind" },
      },
      {
        id: "ee_2",
        speaker: "narrator",
        text: "Your dashboard clock clicks past 12:01 AM. In your rearview mirror, the town lights vanish behind a single falling curtain of snow.",
      },
    ],
    choices: [],
  },
  ending_eternal_christmas: {
    id: "ending_eternal_christmas",
    sceneId: "clock_tower",
    title: "Eternal Christmas",
    atmosphere: "santas_parlor",
    isEnding: true,
    endingId: "eternal_christmas",
    endingTitle: "Ending II — Eternal Christmas",
    endingTagline: "Everyone celebrates. Nobody leaves.",
    endingSummary:
      "The thirteenth bell tolls softly—not a warning, but a lullaby. Down in the square, every dead bulb catches warm amber light at once. By the time you step down the stairs, you can no longer remember why you ever wanted to drive past 11:47 PM.",
    lines: [
      {
        id: "eec_1",
        speaker: "narrator",
        text: "Bong. The thirteenth vibration melts the frost off the windowpanes. Below, the Toy Shop music box finally plays its full melody without skipping a note.",
        audio: { sfx: "bell" },
      },
      {
        id: "eec_2",
        speaker: "radio_voice",
        text: "Welcome home. The cocoa is still hot. Tomorrow never has to come.",
        audio: {
          emotionHint: "velvet bittersweet warmth",
          sarvamText:
            "<whisper>Welcome home. The cocoa is still hot. Tomorrow never has to come.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [],
  },
  ending_the_truth: {
    id: "ending_the_truth",
    sceneId: "clock_tower",
    title: "The Truth",
    atmosphere: "frozen_square",
    isEnding: true,
    endingId: "the_truth",
    endingTitle: "Ending III — The Truth",
    endingTagline: "You remembered 1986—and finally let morning arrive.",
    endingSummary:
      "With the evidence gathered across town, you jammed the brass escapement and silenced the thirteenth chime. Around the square, doors swing open quietly as Clara, Father Marcus, Evelyn, and Arthur step into the snow—weary, aged by real time, and finally free to see December 25th.",
    lines: [
      {
        id: "et_1",
        speaker: "narrator",
        text: "Metal meets metal with one sharp crystalline ring. The great clapper hangs motionless as the thirteenth shadow dissolves into drifting snow.",
        audio: { sfx: "chime" },
      },
      {
        id: "et_2",
        speaker: "nick",
        text: "Look at the horizon... I almost forgot what dawn looked like. Thank you for waking us up.",
        audio: {
          emotionHint: "trembling relieved exhale",
          sarvamText:
            "Look at the horizon... I almost forgot what dawn looked like. Thank you for waking us up.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [],
  },
};
