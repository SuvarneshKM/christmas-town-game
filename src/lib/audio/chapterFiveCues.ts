export const CHAPTER_FIVE_ASSETS = {
  scenes: {
    exterior: "/scenes/chapter-05/church-exterior.webp",
    entrance: "/scenes/chapter-05/church-entrance.webp",
    interior: "/scenes/chapter-05/church-interior.webp",
    bellRope: "/scenes/chapter-05/bell-rope.webp",
    bellkeeperEmerges: "/scenes/chapter-05/bellkeeper-emerges.webp",
    bellkeeperFacing: "/scenes/chapter-05/bellkeeper-facing.webp",
    altar: "/scenes/chapter-05/church-altar.webp",
    photograph: "/scenes/chapter-05/clockmaker-photograph.webp",
    stairs: "/scenes/chapter-05/bell-tower-stairs.webp",
    mechanism: "/scenes/chapter-05/bell-mechanism.webp",
    towerInterior: "/scenes/chapter-05/bell-tower-interior.webp",
    exit: "/scenes/chapter-05/church-exit.webp",
  },
  audio: {
    outsideWind: "/audio/ambience/outside-wind.mp3",
    snowFootsteps: "/audio/sfx/snow-footsteps.wav",
    churchAmbience: "/audio/ambience/church-ambience.mp3",
    churchDoorOpen: "/audio/sfx/church-door-open.mp3",
    churchFootsteps: "/audio/sfx/church-footsteps-short.wav",
    ropeMovement: "/audio/sfx/rope-movement.mp3",
    lanternDown: "/audio/sfx/lantern-down.mp3",
    gearTurn: "/audio/sfx/gear-turn.mp3",
    gearLock: "/audio/sfx/gear-lock.mp3",
    mechanismRunning: "/audio/ambience/mechanism-running.mp3",
    mechanismStop: "/audio/sfx/mechanism-stop.mp3",
    churchBellClose: "/audio/sfx/church-bell-close.mp3",
    staircaseCreak: "/audio/sfx/staircase-creak.mp3",
  },
  dialogue: {
    arrival: "/audio/dialogue/en-IN/chapter-05/arrival.wav",
    ropeWarning: "/audio/dialogue/en-IN/chapter-05/rope-warning.wav",
    letterFound: "/audio/dialogue/en-IN/chapter-05/letter-found.wav",
    letterRequest: "/audio/dialogue/en-IN/chapter-05/letter-request.wav",
    remembered: "/audio/dialogue/en-IN/chapter-05/remembered.wav",
    girlRecognized: "/audio/dialogue/en-IN/chapter-05/girl-recognized.wav",
    girlQuestion: "/audio/dialogue/en-IN/chapter-05/girl-question.wav",
    girlIdentity: "/audio/dialogue/en-IN/chapter-05/girl-identity.wav",
    daughter: "/audio/dialogue/en-IN/chapter-05/daughter.wav",
    wish: "/audio/dialogue/en-IN/chapter-05/wish.wav",
    curse: "/audio/dialogue/en-IN/chapter-05/curse.wav",
    mechanismAwakes: "/audio/dialogue/en-IN/chapter-05/mechanism-awakes.wav",
    gearInstruction: "/audio/dialogue/en-IN/chapter-05/gear-instruction.wav",
    gearSolved: "/audio/dialogue/en-IN/chapter-05/gear-solved.wav",
    endLoop: "/audio/dialogue/en-IN/chapter-05/end-loop.wav",
    undoWish: "/audio/dialogue/en-IN/chapter-05/undo-wish.wav",
    clockmakerQuestion: "/audio/dialogue/en-IN/chapter-05/clockmaker-question.wav",
    clockmakerLocation: "/audio/dialogue/en-IN/chapter-05/clockmaker-location.wav",
    granter: "/audio/dialogue/en-IN/chapter-05/granter.wav",
    redMan: "/audio/dialogue/en-IN/chapter-05/red-man.wav",
    warning: "/audio/dialogue/en-IN/chapter-05/warning.wav",
    escape: "/audio/dialogue/en-IN/chapter-05/escape.wav",
    objective: "/audio/dialogue/en-IN/chapter-05/objective.wav",
  },
} as const;

export const CHAPTER_FIVE_DIALOGUE_TEXT: Record<
  keyof typeof CHAPTER_FIVE_ASSETS.dialogue,
  { speaker: "You" | "Bellkeeper"; text: string; accent: string }
> = {
  arrival: { speaker: "You", text: "The Bellkeeper. He must be in there.", accent: "#e2e8f0" },
  ropeWarning: { speaker: "Bellkeeper", text: "Don’t touch that rope!", accent: "#93c5fd" },
  letterFound: { speaker: "You", text: "I found a letter. It said you could help me.", accent: "#e2e8f0" },
  letterRequest: { speaker: "Bellkeeper", text: "A letter? Let me see.", accent: "#93c5fd" },
  remembered: { speaker: "Bellkeeper", text: "You’ve remembered more than last time.", accent: "#93c5fd" },
  girlRecognized: { speaker: "You", text: "That girl… I saw her outside my car.", accent: "#e2e8f0" },
  girlQuestion: { speaker: "Bellkeeper", text: "You saw her?", accent: "#93c5fd" },
  girlIdentity: { speaker: "You", text: "Yes. Who is she?", accent: "#e2e8f0" },
  daughter: { speaker: "Bellkeeper", text: "The clockmaker’s daughter. She never made it home that Christmas.", accent: "#93c5fd" },
  wish: { speaker: "Bellkeeper", text: "He wished Christmas Eve would never end until she came home.", accent: "#93c5fd" },
  curse: { speaker: "Bellkeeper", text: "Something granted his wish. It turned his grief into a curse.", accent: "#93c5fd" },
  mechanismAwakes: { speaker: "Bellkeeper", text: "No, no… it’s moving again!", accent: "#93c5fd" },
  gearInstruction: { speaker: "Bellkeeper", text: "Help me align those gears. We can delay the next bell.", accent: "#93c5fd" },
  gearSolved: { speaker: "Bellkeeper", text: "That’ll hold it. Not for long.", accent: "#93c5fd" },
  endLoop: { speaker: "You", text: "How do I end this?", accent: "#e2e8f0" },
  undoWish: { speaker: "Bellkeeper", text: "The wish must be taken back. Only the clockmaker can do that.", accent: "#93c5fd" },
  clockmakerQuestion: { speaker: "You", text: "Then where is he?", accent: "#e2e8f0" },
  clockmakerLocation: { speaker: "Bellkeeper", text: "At the clock tower. Still waiting for his daughter.", accent: "#93c5fd" },
  granter: { speaker: "Bellkeeper", text: "But first, you need to speak to the one who granted the wish.", accent: "#93c5fd" },
  redMan: { speaker: "You", text: "The man in red?", accent: "#e2e8f0" },
  warning: { speaker: "Bellkeeper", text: "Don’t accept anything he offers you.", accent: "#93c5fd" },
  escape: { speaker: "Bellkeeper", text: "Go! Now!", accent: "#93c5fd" },
  objective: { speaker: "You", text: "I need to find the man in red.", accent: "#e2e8f0" },
};

export const CHAPTER_FIVE_AUDIO_LIST: {
  id: string;
  label: string;
  category: "Ambience" | "SFX" | "Dialogue";
  src: string;
}[] = [
  { id: "churchAmbience", label: "Church Ambience", category: "Ambience", src: CHAPTER_FIVE_ASSETS.audio.churchAmbience },
  { id: "mechanismRunning", label: "Mechanism Running", category: "Ambience", src: CHAPTER_FIVE_ASSETS.audio.mechanismRunning },
  { id: "churchDoorOpen", label: "Church Door Open", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.churchDoorOpen },
  { id: "churchFootsteps", label: "Church Footsteps", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.churchFootsteps },
  { id: "ropeMovement", label: "Rope Movement", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.ropeMovement },
  { id: "lanternDown", label: "Lantern Set Down", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.lanternDown },
  { id: "gearTurn", label: "Gear Turn", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.gearTurn },
  { id: "gearLock", label: "Gear Lock", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.gearLock },
  { id: "mechanismStop", label: "Mechanism Stop", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.mechanismStop },
  { id: "churchBellClose", label: "Church Bell (Close)", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.churchBellClose },
  { id: "staircaseCreak", label: "Staircase Steps", category: "SFX", src: CHAPTER_FIVE_ASSETS.audio.staircaseCreak },
  { id: "ch5Arrival", label: "Player — Arrival", category: "Dialogue", src: CHAPTER_FIVE_ASSETS.dialogue.arrival },
  { id: "ch5RopeWarning", label: "Bellkeeper — Don't Touch!", category: "Dialogue", src: CHAPTER_FIVE_ASSETS.dialogue.ropeWarning },
  { id: "ch5Daughter", label: "Bellkeeper — Daughter", category: "Dialogue", src: CHAPTER_FIVE_ASSETS.dialogue.daughter },
  { id: "ch5Warning", label: "Bellkeeper — Whisper Warning", category: "Dialogue", src: CHAPTER_FIVE_ASSETS.dialogue.warning },
  { id: "ch5Escape", label: "Bellkeeper — Go! Now!", category: "Dialogue", src: CHAPTER_FIVE_ASSETS.dialogue.escape },
  { id: "ch5Objective", label: "Player — Man in Red", category: "Dialogue", src: CHAPTER_FIVE_ASSETS.dialogue.objective },
];

export type ChapterFiveView =
  | "exterior"
  | "entrance"
  | "interior"
  | "bell_rope"
  | "bellkeeper_emerges"
  | "bellkeeper_facing"
  | "altar"
  | "photograph"
  | "mechanism_awakes"
  | "stairs"
  | "mechanism"
  | "tower_interior"
  | "exit"
  | "chapter_6_title";
