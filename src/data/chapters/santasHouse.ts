import type { StoryNode } from "@/lib/sceneforge";

export const SANTAS_HOUSE_NODES: Record<string, StoryNode> = {
  santas_house_entry: {
    id: "santas_house_entry",
    sceneId: "santas_house",
    title: "100 Hearthstone Lane",
    atmosphere: "santas_parlor",
    ambient: { label: "Crackling hearth & heavy wall clock", tone: "bell_drone" },
    lines: [
      {
        id: "sh_1",
        speaker: "narrator",
        stageDirection: "11:58 PM — The cottage smells of clove, pine, and old wool.",
        text: "A broad man in a faded velvet coat sits beside an unmoving fire. A wooden reel-to-reel recorder rests beside his armrest—its tape still turning slowly.",
      },
      {
        id: "sh_2",
        speaker: "nick",
        text: "Ho... welcome inside out of the snow, friend. Sit down. Nobody should have to spend Christmas Eve alone on that highway.",
        audio: {
          emotionHint: "rehearsed warmth hiding deep exhaustion",
          sarvamText:
            "Ho... welcome inside out of the snow, friend. Sit down. Nobody should have to spend Christmas Eve alone on that highway.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [
      {
        id: "nick_confront_with_evidence",
        label: "Press him about the 1986 loop and the tape reel",
        sublabel: "Show that you know this town isn't just celebrating.",
        nextNodeId: "santas_house_confession",
        tone: "bold",
        effects: [
          { type: "adjust_trust", characterId: "nick", delta: 18 },
          { type: "adjust_dread", delta: 10 },
        ],
      },
      {
        id: "nick_ask_if_tired",
        label: "Ask quietly if he's tired of keeping everyone safe",
        sublabel: "Meet the watchman beneath the Santa coat.",
        nextNodeId: "santas_house_confession",
        tone: "cautious",
        effects: [
          { type: "adjust_trust", characterId: "nick", delta: 30 },
          { type: "adjust_dread", delta: 4 },
        ],
      },
    ],
  },
  santas_house_confession: {
    id: "santas_house_confession",
    sceneId: "santas_house",
    title: "The Watchman's Tape",
    atmosphere: "santas_parlor",
    ambient: { label: "Magnetic tape hiss slowly fading", tone: "static" },
    lines: [
      {
        id: "shc_1",
        speaker: "nick",
        text: "I only pulled the rope once to buy them another warm night. By the thirteenth ring, nobody remembered there was a winter outside anymore.",
        audio: {
          emotionHint: "unmasked quiet sorrow",
          sarvamText:
            "<whisper>I only pulled the rope once to buy them another warm night. By the thirteenth ring, nobody remembered there was a winter outside anymore.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
      {
        id: "shc_2",
        speaker: "narrator",
        text: "He lifts the magnetic reel off the spindle and places it in your hands—proof of the voice behind 104.3 FM.",
      },
      {
        id: "shc_3",
        speaker: "nick",
        text: "The tower is waiting. You can leave, you can stay warm with us... or you can stop the gear and let morning finally come.",
        audio: {
          emotionHint: "tired solemn release",
          sarvamText:
            "The tower is waiting. You can leave, you can stay warm with us... or you can stop the gear and let morning finally come.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    onEnterEffects: [
      { type: "add_evidence", evidenceId: "original_reel_1986" },
      { type: "set_flag", key: "heard_arthur_confession", value: true },
    ],
    choices: [
      {
        id: "shc_go_to_clock_tower",
        label: "Take the tape reel and head straight to the Clock Tower",
        nextNodeId: "clock_tower_entry",
        tone: "dread",
      },
      {
        id: "shc_back_to_square",
        label: "Return to the Town Square to check remaining buildings",
        nextNodeId: "square_hub",
        tone: "curious",
      },
    ],
  },
};
