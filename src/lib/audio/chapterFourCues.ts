export const CHAPTER_FOUR_ASSETS = {
  scenes: {
    exterior: "/scenes/chapter-04/post-office-exterior.webp",
    door: "/scenes/chapter-04/post-office-door.webp",
    interior: "/scenes/chapter-04/post-office-interior.webp",
    shelf: "/scenes/chapter-04/mail-sorting-shelf.webp",
    clock: "/scenes/chapter-04/post-office-clock.webp",
    lockedMailbox: "/scenes/chapter-04/locked-mailbox.webp",
    openMailbox: "/scenes/chapter-04/mailbox-open.webp",
    forgottenLetter: "/scenes/chapter-04/forgotten-letter.webp",
    flashbackClockmaker: "/scenes/chapter-04/flashback-clockmaker.webp",
    redFigureDoor: "/scenes/chapter-04/red-figure-door.webp",
    emptyDoor: "/scenes/chapter-04/empty-post-office-door.webp",
  },
  flashbacks: {
    carForest: "/scenes/chapter-01/car-driving.webp",
    girlRedCoat: "/scenes/chapter-01/figure-appears.webp",
    clockmaker: "/scenes/chapter-04/flashback-clockmaker.webp",
    clockTower: "/scenes/chapter-02/clock-11-47.webp",
  },
  audio: {
    outsideWind: "/audio/ambience/outside-wind.mp3",
    snowFootsteps: "/audio/sfx/walk-to-post-office.wav",
    postOfficeAmbience: "/audio/ambience/post-office-ambience.mp3",
    memoryRumble: "/audio/ambience/memory-rumble.mp3",
    clockTicking: "/audio/ambience/clock-ticking.mp3",
    lockedDoorHandle: "/audio/sfx/locked-door-handle.mp3",
    keyInsert: "/audio/sfx/key-insert.mp3",
    lockTurn: "/audio/sfx/lock-turn.mp3",
    woodenDoorOpen: "/audio/sfx/wooden-door-open.mp3",
    letterRustle: "/audio/sfx/letter-rustle.mp3",
    combinationClick: "/audio/sfx/combination-click.mp3",
    mailboxOpen: "/audio/sfx/mailbox-open.mp3",
    envelopeOpen: "/audio/sfx/envelope-open.mp3",
    threeDoorKnocks: "/audio/sfx/three-door-knocks.mp3",
    churchBell: "/audio/sfx/church-bell.mp3",
  },
  dialogue: {
    arrival: "/audio/dialogue/en-IN/chapter-04/arrival.wav",
    clock: "/audio/dialogue/en-IN/chapter-04/clock.wav",
    letters: "/audio/dialogue/en-IN/chapter-04/letters.wav",
    mailbox: "/audio/dialogue/en-IN/chapter-04/mailbox.wav",
    letter01: "/audio/dialogue/en-IN/chapter-04/letter-01.wav",
    letter02: "/audio/dialogue/en-IN/chapter-04/letter-02.wav",
    letter03: "/audio/dialogue/en-IN/chapter-04/letter-03.wav",
    letter04: "/audio/dialogue/en-IN/chapter-04/letter-04.wav",
    letter05: "/audio/dialogue/en-IN/chapter-04/letter-05.wav",
    letter06: "/audio/dialogue/en-IN/chapter-04/letter-06.wav",
    letter07: "/audio/dialogue/en-IN/chapter-04/letter-07.wav",
    letter08: "/audio/dialogue/en-IN/chapter-04/letter-08.wav",
    letter09: "/audio/dialogue/en-IN/chapter-04/letter-09.wav",
    letter10: "/audio/dialogue/en-IN/chapter-04/letter-10.wav",
    letter11: "/audio/dialogue/en-IN/chapter-04/letter-11.wav",
    letter12: "/audio/dialogue/en-IN/chapter-04/letter-12.wav",
    memoryRealization: "/audio/dialogue/en-IN/chapter-04/memory-realization.wav",
    exit: "/audio/dialogue/en-IN/chapter-04/exit.wav",
  },
} as const;

export const CHAPTER_FOUR_LETTER_LINES = [
  { id: "letter-01", text: "If you’re reading this, you’ve forgotten everything again.", src: CHAPTER_FOUR_ASSETS.dialogue.letter01, flashback: null },
  { id: "letter-02", text: "This is the twelfth time I’ve tried to leave.", src: CHAPTER_FOUR_ASSETS.dialogue.letter02, flashback: "carForest" as const },
  { id: "letter-03", text: "The road always brings me back.", src: CHAPTER_FOUR_ASSETS.dialogue.letter03, flashback: null },
  { id: "letter-04", text: "The people remember pieces of me, but I remember nothing.", src: CHAPTER_FOUR_ASSETS.dialogue.letter04, flashback: null },
  { id: "letter-05", text: "When the bell rings thirteen times, everything starts again.", src: CHAPTER_FOUR_ASSETS.dialogue.letter05, flashback: "clockTower" as const },
  { id: "letter-06", text: "There was a little girl. She disappeared during a snowstorm.", src: CHAPTER_FOUR_ASSETS.dialogue.letter06, flashback: "girlRedCoat" as const },
  { id: "letter-07", text: "Her father couldn’t accept that she was gone.", src: CHAPTER_FOUR_ASSETS.dialogue.letter07, flashback: "clockmaker" as const },
  { id: "letter-08", text: "He wished Christmas Eve would never end until she came home.", src: CHAPTER_FOUR_ASSETS.dialogue.letter08, flashback: null },
  { id: "letter-09", text: "Someone granted that wish.", src: CHAPTER_FOUR_ASSETS.dialogue.letter09, flashback: null },
  { id: "letter-10", text: "Find the Bellkeeper. He knows how it began.", src: CHAPTER_FOUR_ASSETS.dialogue.letter10, flashback: null },
  { id: "letter-11", text: "And please... don’t make the same mistake I did.", src: CHAPTER_FOUR_ASSETS.dialogue.letter11, flashback: null },
  { id: "letter-12", text: "Don’t trust the man in red.", src: CHAPTER_FOUR_ASSETS.dialogue.letter12, flashback: null },
] as const;

export const CHAPTER_FOUR_AUDIO_LIST: {
  id: string;
  label: string;
  category: "Ambience" | "SFX" | "Dialogue";
  src: string;
}[] = [
  { id: "postOfficeAmbience", label: "Post Office Ambience", category: "Ambience", src: CHAPTER_FOUR_ASSETS.audio.postOfficeAmbience },
  { id: "memoryRumble", label: "Memory Rumble", category: "Ambience", src: CHAPTER_FOUR_ASSETS.audio.memoryRumble },
  { id: "lockedDoorHandle", label: "Locked Door Handle", category: "SFX", src: CHAPTER_FOUR_ASSETS.audio.lockedDoorHandle },
  { id: "keyInsert", label: "Key Insert", category: "SFX", src: CHAPTER_FOUR_ASSETS.audio.keyInsert },
  { id: "lockTurn", label: "Lock Turn", category: "SFX", src: CHAPTER_FOUR_ASSETS.audio.lockTurn },
  { id: "letterRustle", label: "Letter Rustle", category: "SFX", src: CHAPTER_FOUR_ASSETS.audio.letterRustle },
  { id: "combinationClick", label: "Combination Click", category: "SFX", src: CHAPTER_FOUR_ASSETS.audio.combinationClick },
  { id: "mailboxOpen", label: "Mailbox Open", category: "SFX", src: CHAPTER_FOUR_ASSETS.audio.mailboxOpen },
  { id: "envelopeOpen", label: "Envelope Open", category: "SFX", src: CHAPTER_FOUR_ASSETS.audio.envelopeOpen },
  { id: "threeDoorKnocks", label: "Three Door Knocks", category: "SFX", src: CHAPTER_FOUR_ASSETS.audio.threeDoorKnocks },
  { id: "ch4Arrival", label: "Player — Post Office Arrival", category: "Dialogue", src: CHAPTER_FOUR_ASSETS.dialogue.arrival },
  { id: "ch4Letter01", label: "Past Self — Letter Line 1", category: "Dialogue", src: CHAPTER_FOUR_ASSETS.dialogue.letter01 },
  { id: "ch4Letter12", label: "Past Self — Don't Trust Red", category: "Dialogue", src: CHAPTER_FOUR_ASSETS.dialogue.letter12 },
  { id: "ch4Exit", label: "Player — Find the Bellkeeper", category: "Dialogue", src: CHAPTER_FOUR_ASSETS.dialogue.exit },
];

export type ChapterFourView =
  | "exterior"
  | "door"
  | "interior"
  | "shelf"
  | "clock"
  | "mailbox_locked"
  | "mailbox_open"
  | "letter"
  | "red_figure"
  | "empty_door"
  | "chapter_5_title";
