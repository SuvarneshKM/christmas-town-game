import type { StoryNode } from "@/lib/sceneforge";

export const TOWN_SQUARE_NODES: Record<string, StoryNode> = {
  square_hub: {
    id: "square_hub",
    sceneId: "town_square",
    title: "The Frozen Courtyard",
    atmosphere: "frozen_square",
    ambient: { label: "Low iron resonance beneath soft snow", tone: "bell_drone" },
    lines: [
      {
        id: "sq_hub_1",
        speaker: "narrator",
        stageDirection: "11:51 PM — Four lit storefronts ring the central belfry.",
        text: "A pine tree wrapped in dead bulbs towers beside a frozen fountain. Warm, mismatched light spills from four doorways around the square while the Clock Tower spire looms above them all.",
      },
      {
        id: "sq_hub_2",
        speaker: "whisper",
        text: "Everyone celebrates. Nobody leaves.",
        audio: {
          emotionHint: "distant airy echo",
          sarvamText: "<whisper>Everyone celebrates. Nobody leaves.",
          sarvamSpeaker: "rustom_en_suspense",
        },
      },
    ],
    choices: [
      {
        id: "visit_toy_shop",
        label: "Enter the Toy Shop",
        sublabel: "Tiny brass gears tick brightly behind frost-rimmed glass.",
        nextNodeId: "toy_shop_entry",
        tone: "curious",
        conditions: [
          {
            type: "not",
            condition: { type: "flag_equals", key: "visited_toy_shop", value: true },
          },
        ],
        hideWhenUnavailable: true,
        effects: [
          { type: "set_flag", key: "visited_toy_shop", value: true },
          { type: "ring_bell", by: 1 },
        ],
      },
      {
        id: "visit_church",
        label: "Step inside St. Jude Church",
        sublabel: "Tallow candles tremble behind stained-glass angels.",
        nextNodeId: "church_entry",
        tone: "cautious",
        conditions: [
          {
            type: "not",
            condition: { type: "flag_equals", key: "visited_church", value: true },
          },
        ],
        hideWhenUnavailable: true,
        effects: [
          { type: "set_flag", key: "visited_church", value: true },
          { type: "ring_bell", by: 1 },
        ],
      },
      {
        id: "visit_post_office",
        label: "Open the Post Office door",
        sublabel: "A brass sorting lamp burns over towering stacks of old mail.",
        nextNodeId: "post_office_entry",
        tone: "curious",
        conditions: [
          {
            type: "not",
            condition: { type: "flag_equals", key: "visited_post_office", value: true },
          },
        ],
        hideWhenUnavailable: true,
        effects: [
          { type: "set_flag", key: "visited_post_office", value: true },
          { type: "ring_bell", by: 1 },
        ],
      },
      {
        id: "visit_santas_house",
        label: "Knock on Santa's House",
        sublabel: "Woodsmoke curls from a cottage painted too red for the dark.",
        nextNodeId: "santas_house_entry",
        tone: "bold",
        conditions: [
          {
            type: "not",
            condition: { type: "flag_equals", key: "visited_santas_house", value: true },
          },
        ],
        hideWhenUnavailable: true,
        effects: [
          { type: "set_flag", key: "visited_santas_house", value: true },
          { type: "ring_bell", by: 1 },
        ],
      },
      {
        id: "climb_clock_tower",
        label: "Approach the Clock Tower Belfry",
        sublabel: "Face the iron doors before midnight strikes thirteen.",
        nextNodeId: "clock_tower_entry",
        tone: "dread",
        effects: [{ type: "adjust_dread", delta: 8 }],
      },
    ],
  },
};
