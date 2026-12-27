import type {
  CharacterId,
  CharacterMeta,
  InventoryItem,
  SceneId,
  SceneMeta,
  SpeakerId,
  SpeakerMeta,
} from "@/lib/sceneforge";

export const SCENES: Record<SceneId, SceneMeta> = {
  arrival: {
    id: "arrival",
    order: 1,
    title: "Arrival",
    location: "North Iron Gate",
    clockLabel: "11:47 PM",
    defaultAtmosphere: "foggy_gate",
  },
  radio_transmission: {
    id: "radio_transmission",
    order: 2,
    title: "Mysterious Radio Transmission",
    location: "Watcher's Booth",
    clockLabel: "11:49 PM",
    defaultAtmosphere: "radio_cabin",
  },
  town_square: {
    id: "town_square",
    order: 3,
    title: "Town Square",
    location: "The Frozen Courtyard",
    clockLabel: "11:51 PM",
    defaultAtmosphere: "frozen_square",
  },
  toy_shop: {
    id: "toy_shop",
    order: 4,
    title: "Toy Shop",
    location: "Vance Clockwork & Toys",
    clockLabel: "11:53 PM",
    defaultAtmosphere: "toy_shop",
  },
  church: {
    id: "church",
    order: 5,
    title: "Church",
    location: "St. Jude in the Pines",
    clockLabel: "11:54 PM",
    defaultAtmosphere: "church_nave",
  },
  post_office: {
    id: "post_office",
    order: 6,
    title: "Post Office",
    location: "Dead-Letter Depot",
    clockLabel: "11:56 PM",
    defaultAtmosphere: "post_office",
  },
  santas_house: {
    id: "santas_house",
    order: 7,
    title: "Santa's House",
    location: "100 Hearthstone Lane",
    clockLabel: "11:58 PM",
    defaultAtmosphere: "santas_parlor",
  },
  clock_tower: {
    id: "clock_tower",
    order: 8,
    title: "Clock Tower",
    location: "The Thirteenth Belfry",
    clockLabel: "11:59 PM",
    defaultAtmosphere: "belfry_shadow",
  },
};

export const SPEAKERS: Record<SpeakerId, SpeakerMeta> = {
  narrator: {
    id: "narrator",
    name: "Narrator",
    role: "Scene",
    accentColor: "#94a3b8",
    italic: true,
    defaultVoice: "rustom_en_suspense",
  },
  protagonist: {
    id: "protagonist",
    name: "You",
    role: "Stranded Driver",
    accentColor: "#e2e8f0",
  },
  whisper: {
    id: "whisper",
    name: "The Gate Whisper",
    role: "Unseen Voice",
    accentColor: "#ef4444",
    italic: true,
    defaultVoice: "rustom_en_suspense",
  },
  radio_voice: {
    id: "radio_voice",
    name: "104.3 FM",
    role: "Transmission",
    accentColor: "#f59e0b",
    defaultVoice: "rustom_en_suspense",
  },
  caretaker: {
    id: "caretaker",
    name: "Written Record",
    role: "Archive",
    accentColor: "#cbd5e1",
    italic: true,
  },
  clara: {
    id: "clara",
    name: "Clara Vance",
    role: "Toymaker",
    accentColor: "#fbbf24",
    defaultVoice: "ishita_en_stories",
  },
  father_marcus: {
    id: "father_marcus",
    name: "Father Marcus",
    role: "Parish Priest",
    accentColor: "#93c5fd",
    defaultVoice: "rustom_en_suspense",
  },
  mrs_hale: {
    id: "mrs_hale",
    name: "Evelyn Hale",
    role: "Postmistress",
    accentColor: "#c4b5fd",
    defaultVoice: "ishita_en_stories",
  },
  nick: {
    id: "nick",
    name: "Arthur Hollis",
    role: "Santa / Former Watchman",
    accentColor: "#fca5a5",
    defaultVoice: "rustom_en_suspense",
  },
};

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  clara: {
    id: "clara",
    name: "Clara Vance",
    role: "Toymaker",
    location: "toy_shop",
    accentColor: "#fbbf24",
    initialTrust: 50,
    summary:
      "Bright, trembling, fiercely protective of her workshop. She swears the blizzard began yesterday—in 1986.",
  },
  father_marcus: {
    id: "father_marcus",
    name: "Father Marcus",
    role: "Parish Priest",
    location: "church",
    accentColor: "#93c5fd",
    initialTrust: 45,
    summary:
      "Soft-spoken and exhausted. He keeps candles lit for people he remembers burying twice.",
  },
  mrs_hale: {
    id: "mrs_hale",
    name: "Evelyn Hale",
    role: "Postmistress",
    location: "post_office",
    accentColor: "#c4b5fd",
    initialTrust: 40,
    summary:
      "Sharp, observant, refuses to smile on command. Her sorting wall holds letters postmarked decades after 1986.",
  },
  nick: {
    id: "nick",
    name: "Arthur Hollis",
    role: "Santa / Former Watchman",
    location: "santas_house",
    accentColor: "#fca5a5",
    initialTrust: 35,
    summary:
      "The town's reluctant Santa. Beneath the rehearsed warmth sits a man who pulled the bell rope in 1986.",
  },
};

export const ITEMS: Record<string, InventoryItem> = {
  brass_key: {
    id: "brass_key",
    name: "Tarnished Brass Key",
    description:
      "Tucked behind the town ordinance plaque. Stamped with a single bell missing its clapper. Fits the outer gate and the belfry maintenance hatch.",
    kind: "item",
    foundIn: "arrival",
    symbol: "key",
  },
  cracked_lantern: {
    id: "cracked_lantern",
    name: "Cracked Storm Lantern",
    description:
      "Warm to the touch despite the sub-zero frost. Its amber flame bends faintly toward the Clock Tower.",
    kind: "item",
    foundIn: "arrival",
    symbol: "lantern",
  },
  music_box_key: {
    id: "music_box_key",
    name: "Silver Music-Box Key",
    description:
      "Given by Clara. Wound backwards, its tiny brass teeth fit the Clock Tower's escapement lock.",
    kind: "item",
    foundIn: "toy_shop",
    symbol: "gear",
  },
  postmaster_pass: {
    id: "postmaster_pass",
    name: "Postmaster's Transit Seal",
    description:
      "Stamped brass tag from Evelyn Hale. Allows an authorized night courier to unlatch the highway chain gate before midnight.",
    kind: "item",
    foundIn: "post_office",
    symbol: "badge",
  },
  tuning_fork: {
    id: "tuning_fork",
    name: "Sanctuary Tuning Fork",
    description:
      "Weighted bronze fork from Father Marcus. Struck near the great bell, it reveals whether the chime is steel or memory.",
    kind: "item",
    foundIn: "church",
    symbol: "bell",
  },
  missing_ordinance: {
    id: "missing_ordinance",
    name: "Midnight Ordinance Plaque",
    description:
      "Cast iron rule bolted to the gatepost: \"No bell shall answer after twelve. Count every strike.\"",
    kind: "evidence",
    foundIn: "arrival",
    symbol: "file",
  },
  cassette_note: {
    id: "cassette_note",
    name: "Damp Slip of Paper",
    description:
      "\"Tune to 104.3. Do not answer if the voice already knows your name.\"",
    kind: "evidence",
    foundIn: "arrival",
    symbol: "note",
  },
  radio_transcript: {
    id: "radio_transcript",
    name: "104.3 Frequency Log",
    description:
      "Hasty notes of a voice counting backward from thirteen while snow scratched the watchbooth glass.",
    kind: "evidence",
    foundIn: "radio_transmission",
    symbol: "radio",
  },
  frost_polaroid: {
    id: "frost_polaroid",
    name: "Frost-Bitten Polaroid",
    description:
      "An empty town square photographed ten minutes ago. Fresh boot prints match the tread of your own boots.",
    kind: "evidence",
    foundIn: "radio_transmission",
    symbol: "camera",
    hidden: true,
  },
  toy_receipt_1986: {
    id: "toy_receipt_1986",
    name: "Scorched 1986 Receipt",
    description:
      "Signed by Arthur Hollis on Dec 24, 1986: \"One custom brass ratchet — lock the midnight gear so no one has to leave.\"",
    kind: "evidence",
    foundIn: "toy_shop",
    symbol: "file",
    hidden: true,
  },
  parish_register: {
    id: "parish_register",
    name: "Torn Parish Register",
    description:
      "Dec 24, 1986 repeats forty times in fading ink. Beside every entry: \"Town begged for one more Eve.\"",
    kind: "evidence",
    foundIn: "church",
    symbol: "file",
    hidden: true,
  },
  future_letters: {
    id: "future_letters",
    name: "Bundle of Undelivered Letters",
    description:
      "Postmarked 1994, 2008, and 2026 — all addressed to stranded drivers whose engines died at 11:47 PM.",
    kind: "evidence",
    foundIn: "post_office",
    symbol: "letter",
  },
  original_reel_1986: {
    id: "original_reel_1986",
    name: "Original 1986 Broadcast Reel",
    description:
      "Arthur's trembling voice recorded before the first loop: \"I only meant to keep them safe one more night.\"",
    kind: "evidence",
    foundIn: "santas_house",
    symbol: "tape",
    hidden: true,
  },
  clapper_ledger: {
    id: "clapper_ledger",
    name: "Torn Belfry Ledger",
    description:
      "Thirteen tallies scratched in graphite. Beside the thirteenth: \"The town stays warm only while we forget.\"",
    kind: "evidence",
    foundIn: "clock_tower",
    symbol: "file",
  },
  mysterious_present_note: {
    id: "mysterious_present_note",
    name: "Blank Gift Tag",
    description:
      "A snow-dusted gift beneath the square tree addressed to you—yet no one remembers leaving it there.",
    kind: "evidence",
    foundIn: "town_square",
    symbol: "note",
    hidden: true,
  },
  frozen_clock_1147: {
    id: "frozen_clock_1147",
    name: "Stopped Town Clock (11:47 PM)",
    description:
      "The town square clock tower ticked once—then stopped dead at 11:47 PM, the exact minute your car died.",
    kind: "evidence",
    foundIn: "town_square",
    symbol: "bell",
    hidden: true,
  },
  miniature_car_clue: {
    id: "miniature_car_clue",
    name: "Miniature Car Model",
    description:
      "A tiny hand-painted model of your own stalled car sitting outside the miniature iron gate.",
    kind: "evidence",
    foundIn: "toy_shop",
    symbol: "note",
    hidden: true,
  },
  girl_figurine_clue: {
    id: "girl_figurine_clue",
    name: "Carved Girl Figurine",
    description:
      "A wooden figurine on the shelf whose face feels eerily familiar.",
    kind: "evidence",
    foundIn: "toy_shop",
    symbol: "note",
    hidden: true,
  },
  music_box_supernatural: {
    id: "music_box_supernatural",
    name: "Self-Playing Music Box",
    description:
      "Its lid snapped shut, yet the muffled melody resumed from inside after two seconds of silence.",
    kind: "evidence",
    foundIn: "toy_shop",
    symbol: "bell",
    hidden: true,
  },
  repeated_visit_drawer: {
    id: "repeated_visit_drawer",
    name: "Drawer of Duplicate Figurines",
    description:
      "Dozens of unfinished wooden carvings sharing your exact face—proof you've stood in this workshop before.",
    kind: "evidence",
    foundIn: "toy_shop",
    symbol: "file",
    hidden: true,
  },
  forgotten_letter_item: {
    id: "forgotten_letter_item",
    name: "The Forgotten Letter",
    description:
      "Written in your own handwriting from the twelfth loop. Reveals the missing girl, her father's wish, and warns: find the Bellkeeper—don't trust the man in red.",
    kind: "item",
    foundIn: "post_office",
    symbol: "letter",
  },
  forgotten_letter_evidence: {
    id: "forgotten_letter_evidence",
    name: "Twelfth Loop Confession",
    description:
      "Proof you wrote this letter yourself during a previous Christmas Eve before forgetting everything at the thirteenth bell.",
    kind: "evidence",
    foundIn: "post_office",
    symbol: "letter",
    hidden: true,
  },
  clockmaker_photograph: {
    id: "clockmaker_photograph",
    name: "Photograph of the Clockmaker's Daughter",
    description:
      "A faded photograph on the church altar showing the girl in the red coat—the clockmaker's daughter who vanished in the storm.",
    kind: "evidence",
    foundIn: "church",
    symbol: "camera",
    hidden: true,
  },
};
