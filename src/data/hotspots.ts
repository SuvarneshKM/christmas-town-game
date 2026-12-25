import type { ChoiceTone } from "@/lib/sceneforge";

export type HotspotKind =
  | "radio"
  | "gate"
  | "plaque"
  | "mail"
  | "door"
  | "person"
  | "object"
  | "bell"
  | "switch"
  | "mic";

export interface SceneHotspotLayout {
  choiceId: string;
  label: string;
  xPercent: number;
  yPercent: number;
  kind: HotspotKind;
  tone?: ChoiceTone;
}

/**
 * Spatial coordinates mapping SceneForge choice IDs directly onto
 * interactive objects inside full-screen scene environments.
 */
export const CHOICE_HOTSPOT_LAYOUTS: Record<string, SceneHotspotLayout> = {
  // Arrival — broken-down car & North Iron Gate (First 60 seconds)
  inspect_plaque: {
    choiceId: "inspect_plaque",
    label: "Welcome Plaque",
    xPercent: 25,
    yPercent: 48,
    kind: "plaque",
  },
  check_maildrop: {
    choiceId: "check_maildrop",
    label: "Mail Drop",
    xPercent: 75,
    yPercent: 52,
    kind: "mail",
  },
  follow_tracks: {
    choiceId: "follow_tracks",
    label: "Enter Town Gate",
    xPercent: 50,
    yPercent: 40,
    kind: "gate",
  },
  take_brass_key: {
    choiceId: "take_brass_key",
    label: "Take Brass Key",
    xPercent: 34,
    yPercent: 52,
    kind: "object",
  },
  leave_key_move_on: {
    choiceId: "leave_key_move_on",
    label: "Go to Radio Booth",
    xPercent: 64,
    yPercent: 42,
    kind: "door",
  },
  head_to_radio_with_lantern: {
    choiceId: "head_to_radio_with_lantern",
    label: "Carry Lantern to Booth",
    xPercent: 52,
    yPercent: 44,
    kind: "door",
  },

  // Radio Booth
  tune_to_1043: {
    choiceId: "tune_to_1043",
    label: "Tune 104.3 FM",
    xPercent: 62,
    yPercent: 54,
    kind: "radio",
  },
  answer_microphone: {
    choiceId: "answer_microphone",
    label: "Speak Into Mic",
    xPercent: 40,
    yPercent: 52,
    kind: "mic",
  },
  cut_radio_power: {
    choiceId: "cut_radio_power",
    label: "Power Switch",
    xPercent: 78,
    yPercent: 58,
    kind: "switch",
  },
  enter_square_from_tuned: {
    choiceId: "enter_square_from_tuned",
    label: "Open Door to Square",
    xPercent: 28,
    yPercent: 46,
    kind: "door",
  },
  enter_square_from_answered: {
    choiceId: "enter_square_from_answered",
    label: "Leave Booth",
    xPercent: 28,
    yPercent: 46,
    kind: "door",
  },
  enter_square_from_dark: {
    choiceId: "enter_square_from_dark",
    label: "Step Outside",
    xPercent: 28,
    yPercent: 46,
    kind: "door",
  },

  // Town Square interactive hub
  visit_toy_shop: {
    choiceId: "visit_toy_shop",
    label: "Toy Shop",
    xPercent: 18,
    yPercent: 54,
    kind: "door",
  },
  visit_church: {
    choiceId: "visit_church",
    label: "Church",
    xPercent: 34,
    yPercent: 45,
    kind: "door",
  },
  visit_post_office: {
    choiceId: "visit_post_office",
    label: "Post Office",
    xPercent: 67,
    yPercent: 47,
    kind: "door",
  },
  visit_santas_house: {
    choiceId: "visit_santas_house",
    label: "Santa's House",
    xPercent: 83,
    yPercent: 55,
    kind: "door",
  },
  climb_clock_tower: {
    choiceId: "climb_clock_tower",
    label: "Clock Tower",
    xPercent: 50,
    yPercent: 31,
    kind: "bell",
  },

  // Toy Shop
  clara_be_gentle: {
    choiceId: "clara_be_gentle",
    label: "Talk to Clara",
    xPercent: 48,
    yPercent: 45,
    kind: "person",
  },
  clara_play_along: {
    choiceId: "clara_play_along",
    label: "Play Along",
    xPercent: 68,
    yPercent: 56,
    kind: "object",
  },
  clara_check_drawer: {
    choiceId: "clara_check_drawer",
    label: "Cash Register",
    xPercent: 66,
    yPercent: 58,
    kind: "object",
  },
  clara_return_square: {
    choiceId: "clara_return_square",
    label: "Exit to Square",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },
  tss_return_square: {
    choiceId: "tss_return_square",
    label: "Exit to Square",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },
  tsr_back_to_square: {
    choiceId: "tsr_back_to_square",
    label: "Exit to Square",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },

  // Church
  church_ask_about_register: {
    choiceId: "church_ask_about_register",
    label: "Father Marcus",
    xPercent: 46,
    yPercent: 44,
    kind: "person",
  },
  church_inspect_altar: {
    choiceId: "church_inspect_altar",
    label: "Parish Register",
    xPercent: 67,
    yPercent: 54,
    kind: "object",
  },
  church_back_to_square: {
    choiceId: "church_back_to_square",
    label: "Exit to Square",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },
  chr_return_square: {
    choiceId: "chr_return_square",
    label: "Exit to Square",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },

  // Post Office
  po_ask_escape: {
    choiceId: "po_ask_escape",
    label: "Ask Evelyn",
    xPercent: 46,
    yPercent: 45,
    kind: "person",
  },
  po_ask_letters: {
    choiceId: "po_ask_letters",
    label: "Future Letters",
    xPercent: 70,
    yPercent: 48,
    kind: "mail",
  },
  pop_return_square: {
    choiceId: "pop_return_square",
    label: "Exit to Square",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },
  pol_return_square: {
    choiceId: "pol_return_square",
    label: "Exit to Square",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },

  // Santa's House
  nick_confront_with_evidence: {
    choiceId: "nick_confront_with_evidence",
    label: "Reel-to-Reel Tape",
    xPercent: 66,
    yPercent: 54,
    kind: "radio",
  },
  nick_ask_if_tired: {
    choiceId: "nick_ask_if_tired",
    label: "Arthur Hollis",
    xPercent: 44,
    yPercent: 46,
    kind: "person",
  },
  shc_go_to_clock_tower: {
    choiceId: "shc_go_to_clock_tower",
    label: "Go to Clock Tower",
    xPercent: 52,
    yPercent: 34,
    kind: "bell",
  },
  shc_back_to_square: {
    choiceId: "shc_back_to_square",
    label: "Exit to Square",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },

  // Clock Tower
  inspect_belfry_ledger: {
    choiceId: "inspect_belfry_ledger",
    label: "Belfry Alcove",
    xPercent: 30,
    yPercent: 56,
    kind: "object",
  },
  climb_directly_to_bell: {
    choiceId: "climb_directly_to_bell",
    label: "Great Bell",
    xPercent: 50,
    yPercent: 34,
    kind: "bell",
  },
  choose_escape: {
    choiceId: "choose_escape",
    label: "Escape Gate",
    xPercent: 22,
    yPercent: 52,
    kind: "door",
  },
  choose_the_truth: {
    choiceId: "choose_the_truth",
    label: "Stop the Gear",
    xPercent: 50,
    yPercent: 35,
    kind: "object",
  },
  choose_eternal_christmas: {
    choiceId: "choose_eternal_christmas",
    label: "Ring Bell 13",
    xPercent: 78,
    yPercent: 50,
    kind: "bell",
  },
};
