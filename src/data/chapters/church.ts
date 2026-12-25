import type { StoryNode } from "@/lib/sceneforge";

export const CHURCH_NODES: Record<string, StoryNode> = {
  church_entry: {
    id: "church_entry",
    sceneId: "church",
    title: "St. Jude in the Pines",
    atmosphere: "church_nave",
    ambient: { label: "Hollow stone reverb & guttering candles", tone: "bell_drone" },
    lines: [
      {
        id: "ch_1",
        speaker: "narrator",
        stageDirection: "11:54 PM — Every pew is empty, yet wax runs fresh along the rail.",
        text: "A tall priest stands before the altar, snuffing candles one by one. When you step across the stone threshold, he doesn't turn right away.",
      },
      {
        id: "ch_2",
        speaker: "father_marcus",
        text: "You're late for midnight mass, stranger. Or perhaps... early. The bell never tells us which Eve we're keeping anymore.",
        audio: {
          emotionHint: "weary solemn stillness",
          sarvamText:
            "You're late for midnight mass, stranger. Or perhaps... early. The bell never tells us which Eve we're keeping anymore.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [
      {
        id: "church_ask_about_register",
        label: "Ask directly why the town repeats the same night",
        sublabel: "Appeal to his conscience rather than accusing him.",
        nextNodeId: "church_confession",
        tone: "curious",
        effects: [
          { type: "adjust_trust", characterId: "father_marcus", delta: 22 },
          { type: "adjust_dread", delta: 6 },
        ],
      },
      {
        id: "church_inspect_altar",
        label: "Inspect the open parish register beside the lectern",
        sublabel: "Read quietly while his back is turned.",
        nextNodeId: "church_register",
        tone: "bold",
        effects: [
          { type: "adjust_trust", characterId: "father_marcus", delta: -8 },
          { type: "add_evidence", evidenceId: "parish_register" },
          { type: "adjust_dread", delta: 10 },
        ],
      },
    ],
  },
  church_confession: {
    id: "church_confession",
    sceneId: "church",
    title: "The Unfinished Hymn",
    atmosphere: "church_nave",
    ambient: { label: "Subtle low organ hum inside the walls", tone: "bell_drone" },
    lines: [
      {
        id: "chc_1",
        speaker: "father_marcus",
        text: "In eighty-six, a storm tore the highway away. People were terrified of losing their homes, their children. Arthur swore the bell could hold the night still until morning came.",
        audio: {
          emotionHint: "quiet heavy grief",
          sarvamText:
            "In eighty-six, a storm tore the highway away. People were terrified of losing their homes, their children. Arthur swore the bell could hold the night still until morning came.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
      {
        id: "chc_2",
        speaker: "narrator",
        text: "He lays a weighted bronze tuning fork beside the hymnbook—and pulls back a crimson bookmark revealing forty identical entries of December 24, 1986.",
      },
    ],
    onEnterEffects: [
      { type: "add_item", itemId: "tuning_fork" },
      { type: "add_evidence", evidenceId: "parish_register" },
      { type: "set_flag", key: "knows_1986_origin", value: true },
    ],
    choices: [
      {
        id: "church_back_to_square",
        label: "Take the tuning fork and return to the Town Square",
        nextNodeId: "square_hub",
        tone: "cautious",
      },
    ],
  },
  church_register: {
    id: "church_register",
    sceneId: "church",
    title: "Forty Christmases",
    atmosphere: "church_nave",
    ambient: { label: "Cold draft rustling thin vellum pages", tone: "wind" },
    lines: [
      {
        id: "chr_1",
        speaker: "caretaker",
        text: "\"Dec 24, 1986 — We asked for one more Eve. Forgive us, the fire is still warm.\"",
      },
      {
        id: "chr_2",
        speaker: "father_marcus",
        text: "If you mean to stop the belfry, keep the bronze fork. I haven't the courage left to strike it myself.",
        audio: {
          emotionHint: "soft resigned sorrow",
          sarvamText:
            "If you mean to stop the belfry, keep the bronze fork. I haven't the courage left to strike it myself.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    onEnterEffects: [{ type: "add_item", itemId: "tuning_fork" }],
    choices: [
      {
        id: "chr_return_square",
        label: "Leave St. Jude and return to the Town Square",
        nextNodeId: "square_hub",
        tone: "curious",
      },
    ],
  },
};
