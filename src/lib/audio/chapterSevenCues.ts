export const CHAPTER_SEVEN_ASSETS = {
  scenes: {
    entrance: "/scenes/chapter-07/clock-tower-entrance.webp",
    doorOpen: "/scenes/chapter-07/clock-tower-door-open.webp",
    stairs: "/scenes/chapter-07/clock-tower-stairs.webp",
    room: "/scenes/chapter-07/clockmaker-room.webp",
    facing: "/scenes/chapter-07/clockmaker-facing.webp",
    desk: "/scenes/chapter-07/clockmaker-desk.webp",
    watch: "/scenes/chapter-07/broken-pocket-watch.webp",
    memoryRoad: "/scenes/chapter-07/memory-snowy-road.webp",
    memoryGirl: "/scenes/chapter-07/memory-little-girl.webp",
    mechanism: "/scenes/chapter-07/final-clock-mechanism.webp",
    restored: "/scenes/chapter-07/clock-mechanism-restored.webp",
    redManFinal: "/scenes/chapter-07/red-man-final.webp",
    finalChoice: "/scenes/chapter-07/final-choice.webp",
    reunion: "/scenes/chapter-07/father-daughter-reunion.webp",
    morning: "/scenes/chapter-07/christmas-morning.webp",
    carSunrise: "/scenes/chapter-07/car-sunrise.webp",
    loopLetter: "/scenes/chapter-07/loop-letter.webp",
    girlRoadside: "/scenes/chapter-07/girl-roadside.webp",
    passengerDoorOpen: "/scenes/chapter-07/passenger-door-open.webp",
  },
  audio: {
    towerAmbience: "/audio/ambience/tower-ambience.mp3",
    morningAmbience: "/audio/ambience/morning-ambience.mp3",
    towerDoorOpen: "/audio/sfx/tower-door-open.mp3",
    towerDoorSlam: "/audio/sfx/tower-door-slam.mp3",
    towerStairs: "/audio/sfx/tower-stairs.mp3",
    multipleClocks: "/audio/sfx/multiple-clocks.mp3",
    pocketWatch: "/audio/sfx/pocket-watch.mp3",
    clockRestored: "/audio/sfx/clock-restored.mp3",
    memoryTransition: "/audio/sfx/memory-transition.mp3",
    loopReset: "/audio/sfx/loop-reset.mp3",
    curseBreaking: "/audio/sfx/curse-breaking.mp3",
    evidencePlace: "/audio/sfx/evidence-place.mp3",
    heartbeatRise: "/audio/sfx/heartbeat-rise.mp3",
    twelfthBell: "/audio/sfx/twelfth-bell.mp3",
    thirteenthBell: "/audio/sfx/thirteenth-bell.mp3",
    // Reused Chapter 1 continuity SFX
    engineFailure: "/audio/sfx/engine-failure.mp3",
    carDoorOpen: "/audio/sfx/car-door-open.mp3",
    radioStaticRise: "/audio/sfx/radio-static-rise.mp3",
  },
  dialogue: {
    "door-01": "/audio/dialogue/en-IN/chapter-07/door-01.wav",
    "door-02": "/audio/dialogue/en-IN/chapter-07/door-02.wav",
    "slam-01": "/audio/dialogue/en-IN/chapter-07/slam-01.wav",
    "room-01": "/audio/dialogue/en-IN/chapter-07/room-01.wav",
    "father-01": "/audio/dialogue/en-IN/chapter-07/father-01.wav",
    "father-02": "/audio/dialogue/en-IN/chapter-07/father-02.wav",
    "father-03": "/audio/dialogue/en-IN/chapter-07/father-03.wav",
    "portrait-01": "/audio/dialogue/en-IN/chapter-07/portrait-01.wav",
    "watch-01": "/audio/dialogue/en-IN/chapter-07/watch-01.wav",
    "road-01": "/audio/dialogue/en-IN/chapter-07/road-01.wav",
    "girl-01": "/audio/dialogue/en-IN/chapter-07/girl-01.wav",
    "girl-02": "/audio/dialogue/en-IN/chapter-07/girl-02.wav",
    "girl-03": "/audio/dialogue/en-IN/chapter-07/girl-03.wav",
    "letter-01": "/audio/dialogue/en-IN/chapter-07/letter-01.wav",
    "photo-01": "/audio/dialogue/en-IN/chapter-07/photo-01.wav",
    "timepiece-01": "/audio/dialogue/en-IN/chapter-07/timepiece-01.wav",
    "restored-01": "/audio/dialogue/en-IN/chapter-07/restored-01.wav",
    "twelve-01": "/audio/dialogue/en-IN/chapter-07/twelve-01.wav",
    "choice-01": "/audio/dialogue/en-IN/chapter-07/choice-01.wav",
    "choice-02": "/audio/dialogue/en-IN/chapter-07/choice-02.wav",
    "truth-01": "/audio/dialogue/en-IN/chapter-07/truth-01.wav",
    "truth-02": "/audio/dialogue/en-IN/chapter-07/truth-02.wav",
    "truth-03": "/audio/dialogue/en-IN/chapter-07/truth-03.wav",
    "truth-04": "/audio/dialogue/en-IN/chapter-07/truth-04.wav",
    "reunion-01": "/audio/dialogue/en-IN/chapter-07/reunion-01.wav",
    "home-01": "/audio/dialogue/en-IN/chapter-07/home-01.wav",
    "forget-01": "/audio/dialogue/en-IN/chapter-07/forget-01.wav",
    "loop-01": "/audio/dialogue/en-IN/chapter-07/loop-01.wav",
    "chance-01": "/audio/dialogue/en-IN/chapter-07/chance-01.wav",
    "stop-01": "/audio/dialogue/en-IN/chapter-07/stop-01.wav",
  },
} as const;

export type ChapterSevenDialogueKey = keyof typeof CHAPTER_SEVEN_ASSETS.dialogue;
export type ChapterSevenMemoryId = "letter" | "photo" | "timepiece";
export type ChapterSevenEndingId =
  | "christmas-morning"
  | "fourteenth-christmas"
  | "one-more-chance";

export const CHAPTER_SEVEN_DIALOGUE_TEXT: Record<
  ChapterSevenDialogueKey,
  { speaker: string; text: string; accent: string }
> = {
  "door-01": { speaker: "Clockmaker", text: "You’re late.", accent: "#cbd5e1" },
  "door-02": { speaker: "You", text: "Do you know me?", accent: "#e2e8f0" },
  "slam-01": { speaker: "Clockmaker", text: "You’ve climbed these stairs twelve times already.", accent: "#cbd5e1" },
  "room-01": { speaker: "Clockmaker", text: "Every Christmas Eve, she’d sit right there.", accent: "#cbd5e1" },
  "father-01": { speaker: "You", text: "Your daughter?", accent: "#e2e8f0" },
  "father-02": { speaker: "Clockmaker", text: "She was supposed to come home before midnight.", accent: "#cbd5e1" },
  "father-03": { speaker: "Clockmaker", text: "I only wanted one more minute.", accent: "#cbd5e1" },
  "portrait-01": { speaker: "Clockmaker", text: "She made me sit still for that picture. The longest minute of my life.", accent: "#cbd5e1" },
  "watch-01": { speaker: "You", text: "Eleven forty-seven. That’s when my car stopped.", accent: "#e2e8f0" },
  "road-01": { speaker: "You", text: "Wait. The engine was still running.", accent: "#e2e8f0" },
  "girl-01": { speaker: "You", text: "I saw her. I was afraid to stop.", accent: "#e2e8f0" },
  "girl-02": { speaker: "You", text: "I drove right past her.", accent: "#e2e8f0" },
  "girl-03": { speaker: "Clockmaker", text: "And every Christmas Eve, you get another chance.", accent: "#cbd5e1" },
  "letter-01": { speaker: "You", text: "My handwriting. I’ve been trying to tell myself for twelve nights.", accent: "#e2e8f0" },
  "photo-01": { speaker: "Clockmaker", text: "She picked that red coat so I could spot her in a crowd.", accent: "#cbd5e1" },
  "timepiece-01": { speaker: "You", text: "Eleven forty-seven. I remember what I did.", accent: "#e2e8f0" },
  "restored-01": { speaker: "Clockmaker", text: "Listen. The minute hand moved.", accent: "#cbd5e1" },
  "twelve-01": { speaker: "Man in Red", text: "There’s still time to forget.", accent: "#fca5a5" },
  "choice-01": { speaker: "Clockmaker", text: "Please. Let me see her again.", accent: "#cbd5e1" },
  "choice-02": { speaker: "Daughter", text: "You don’t have to be afraid anymore.", accent: "#fbcfe8" },
  "truth-01": { speaker: "You", text: "She needed my help. I kept driving. I’m sorry.", accent: "#e2e8f0" },
  "truth-02": { speaker: "You", text: "You can let the night end now.", accent: "#e2e8f0" },
  "truth-03": { speaker: "Clockmaker", text: "I’ve kept her waiting long enough.", accent: "#cbd5e1" },
  "truth-04": { speaker: "Clockmaker", text: "I take back my wish.", accent: "#cbd5e1" },
  "reunion-01": { speaker: "Daughter", text: "Dad. It’s snowing.", accent: "#fbcfe8" },
  "home-01": { speaker: "104.3 FM", text: "Merry Christmas… and thank you.", accent: "#fbbf24" },
  "forget-01": { speaker: "Man in Red", text: "See you next Christmas.", accent: "#fca5a5" },
  "loop-01": { speaker: "You", text: "This is the thirteenth time I’ve written this.", accent: "#e2e8f0" },
  "chance-01": { speaker: "You", text: "There she is. I can still stop.", accent: "#e2e8f0" },
  "stop-01": { speaker: "Daughter", text: "I’ve been waiting for you.", accent: "#fbcfe8" },
};

export const CHAPTER_SEVEN_ENDINGS: Record<
  ChapterSevenEndingId,
  { title: string; subtitle: string; timestamp: string; image: string; badge: string }
> = {
  "christmas-morning": {
    title: "Christmas Morning",
    subtitle: "The thirteenth bell rang, the curse broke, and dawn finally reached Christmas Town.",
    timestamp: "December 25 · 6:00 AM",
    image: CHAPTER_SEVEN_ASSETS.scenes.carSunrise,
    badge: "Ending A",
  },
  "fourteenth-christmas": {
    title: "The Fourteenth Christmas",
    subtitle: "The loop continues. A familiar letter waits on the passenger seat.",
    timestamp: "December 24 · 11:47 PM",
    image: CHAPTER_SEVEN_ASSETS.scenes.loopLetter,
    badge: "Ending B",
  },
  "one-more-chance": {
    title: "One More Chance",
    subtitle: "Before the thirteenth bell could ring, you chose to stop the car.",
    timestamp: "December 24 · 11:47 PM",
    image: CHAPTER_SEVEN_ASSETS.scenes.passengerDoorOpen,
    badge: "Secret Ending C",
  },
};

export const CHAPTER_SEVEN_AUDIO_LIST: {
  id: string;
  label: string;
  category: "Ambience" | "SFX" | "Dialogue";
  src: string;
}[] = [
  { id: "towerAmbience", label: "Tower Ambience (Loop)", category: "Ambience", src: CHAPTER_SEVEN_ASSETS.audio.towerAmbience },
  { id: "morningAmbience", label: "Morning Ambience (Loop)", category: "Ambience", src: CHAPTER_SEVEN_ASSETS.audio.morningAmbience },
  { id: "towerDoorOpen", label: "Tower Door Open", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.towerDoorOpen },
  { id: "towerDoorSlam", label: "Tower Door Slam", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.towerDoorSlam },
  { id: "towerStairs", label: "Tower Stairs", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.towerStairs },
  { id: "multipleClocks", label: "Multiple Clocks", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.multipleClocks },
  { id: "pocketWatch", label: "Pocket Watch", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.pocketWatch },
  { id: "clockRestored", label: "Clock Restored", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.clockRestored },
  { id: "memoryTransition", label: "Memory Transition", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.memoryTransition },
  { id: "evidencePlace", label: "Evidence Place", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.evidencePlace },
  { id: "heartbeatRise", label: "Heartbeat Rise", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.heartbeatRise },
  { id: "twelfthBell", label: "Twelfth Bell", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.twelfthBell },
  { id: "thirteenthBell", label: "Thirteenth Bell", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.thirteenthBell },
  { id: "curseBreaking", label: "Curse Breaking", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.curseBreaking },
  { id: "loopReset", label: "Loop Reset", category: "SFX", src: CHAPTER_SEVEN_ASSETS.audio.loopReset },
  { id: "ch7Door01", label: "Clockmaker — You're late", category: "Dialogue", src: CHAPTER_SEVEN_ASSETS.dialogue["door-01"] },
  { id: "ch7Reunion01", label: "Daughter — It's snowing", category: "Dialogue", src: CHAPTER_SEVEN_ASSETS.dialogue["reunion-01"] },
  { id: "ch7Home01", label: "Radio — Merry Christmas", category: "Dialogue", src: CHAPTER_SEVEN_ASSETS.dialogue["home-01"] },
  { id: "ch7Forget01", label: "Man in Red — Next Christmas", category: "Dialogue", src: CHAPTER_SEVEN_ASSETS.dialogue["forget-01"] },
  { id: "ch7Stop01", label: "Daughter — Waiting for you", category: "Dialogue", src: CHAPTER_SEVEN_ASSETS.dialogue["stop-01"] },
];

export type ChapterSevenView =
  | "start"
  | "door"
  | "slam"
  | "climb"
  | "room"
  | "father"
  | "desk"
  | "portrait"
  | "watch"
  | "road"
  | "girl"
  | "puzzle"
  | "restored"
  | "twelve"
  | "choice"
  | "truth"
  | "midnight"
  | "reunion"
  | "morning"
  | "home"
  | "forget"
  | "reset"
  | "loop"
  | "chance"
  | "stop"
  | "secret"
  | "completion";
