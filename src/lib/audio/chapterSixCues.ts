export const CHAPTER_SIX_ASSETS = {
  scenes: {
    entrance: "/scenes/chapter-06/market-entrance.webp",
    lightsOn: "/scenes/chapter-06/market-lights-on.webp",
    redManDistant: "/scenes/chapter-06/red-man-distant.webp",
    redManFacing: "/scenes/chapter-06/red-man-facing.webp",
    giftOffered: "/scenes/chapter-06/gift-offered.webp",
    giftOpened: "/scenes/chapter-06/gift-opened.webp",
    blackout: "/scenes/chapter-06/market-blackout.webp",
    falsePath: "/scenes/chapter-06/false-path.webp",
    footprints: "/scenes/chapter-06/snow-footprints.webp",
    clockTower: "/scenes/chapter-06/clock-tower-reveal.webp",
    falseMemoryCar: "/scenes/chapter-01/car-driving.webp",
  },
  audio: {
    marketAmbience: "/audio/ambience/market-ambience.mp3",
    electricLightFlicker: "/audio/sfx/electric-light-flicker.mp3",
    lightsPowerOff: "/audio/sfx/lights-power-off.mp3",
    distantFootsteps: "/audio/sfx/distant-footsteps.mp3",
    snowRunning: "/audio/sfx/snow-running.mp3",
    giftPlace: "/audio/sfx/gift-place.mp3",
    giftUnwrap: "/audio/sfx/gift-unwrap.mp3",
    memoryDistortion: "/audio/sfx/memory-distortion.mp3",
    woodStallCreak: "/audio/sfx/wood-stall-creak.mp3",
    distantClockBell: "/audio/sfx/distant-clock-bell.mp3",
  },
  dialogue: {
    arrival: "/audio/dialogue/en-IN/chapter-06/arrival.wav",
    steps: "/audio/dialogue/en-IN/chapter-06/steps.wav",
    welcome: "/audio/dialogue/en-IN/chapter-06/welcome.wav",
    question: "/audio/dialogue/en-IN/chapter-06/question.wav",
    wish: "/audio/dialogue/en-IN/chapter-06/wish.wav",
    offer: "/audio/dialogue/en-IN/chapter-06/offer.wav",
    warning: "/audio/dialogue/en-IN/chapter-06/warning.wav",
    accept: "/audio/dialogue/en-IN/chapter-06/accept.wav",
    memory: "/audio/dialogue/en-IN/chapter-06/memory.wav",
    refuse: "/audio/dialogue/en-IN/chapter-06/refuse.wav",
    response: "/audio/dialogue/en-IN/chapter-06/response.wav",
    lie: "/audio/dialogue/en-IN/chapter-06/lie.wav",
    photo: "/audio/dialogue/en-IN/chapter-06/photo.wav",
    letter: "/audio/dialogue/en-IN/chapter-06/letter.wav",
    doubt: "/audio/dialogue/en-IN/chapter-06/doubt.wav",
    answer: "/audio/dialogue/en-IN/chapter-06/answer.wav",
    call: "/audio/dialogue/en-IN/chapter-06/call.wav",
    back: "/audio/dialogue/en-IN/chapter-06/back.wav",
    prints: "/audio/dialogue/en-IN/chapter-06/prints.wav",
    tower: "/audio/dialogue/en-IN/chapter-06/tower.wav",
    end: "/audio/dialogue/en-IN/chapter-06/end.wav",
  },
} as const;

export const CHAPTER_SIX_DIALOGUE_TEXT: Record<
  keyof typeof CHAPTER_SIX_ASSETS.dialogue,
  { speaker: "You" | "Man in Red"; text: string; accent: string }
> = {
  arrival: { speaker: "You", text: "The market was dark a second ago.", accent: "#e2e8f0" },
  steps: { speaker: "You", text: "Those steps stopped when I did.", accent: "#e2e8f0" },
  welcome: { speaker: "Man in Red", text: "You’ve been looking for me.", accent: "#fca5a5" },
  question: { speaker: "You", text: "You granted the clockmaker’s wish?", accent: "#e2e8f0" },
  wish: { speaker: "Man in Red", text: "I gave a grieving father exactly what he asked for.", accent: "#fca5a5" },
  offer: { speaker: "Man in Red", text: "Open it. Everything you’ve forgotten is inside.", accent: "#fca5a5" },
  warning: { speaker: "You", text: "Don’t accept anything he offers you.", accent: "#e2e8f0" },
  accept: { speaker: "You", text: "My car key? I left it in the ignition.", accent: "#e2e8f0" },
  memory: { speaker: "You", text: "I remember driving home. I remember… driving past this stall.", accent: "#e2e8f0" },
  refuse: { speaker: "You", text: "Keep it.", accent: "#e2e8f0" },
  response: { speaker: "Man in Red", text: "That’s a first.", accent: "#fca5a5" },
  lie: { speaker: "Man in Red", text: "His daughter came home that night. She’s upstairs with him now.", accent: "#fca5a5" },
  photo: { speaker: "You", text: "Then why did the Bellkeeper say she never came home?", accent: "#e2e8f0" },
  letter: { speaker: "You", text: "I wrote myself a letter. She disappeared in the storm.", accent: "#e2e8f0" },
  doubt: { speaker: "You", text: "If she’s home, why is it still Christmas Eve?", accent: "#e2e8f0" },
  answer: { speaker: "Man in Red", text: "You really think this is your first Christmas here?", accent: "#fca5a5" },
  call: { speaker: "Man in Red", text: "This way. Follow the light.", accent: "#fca5a5" },
  back: { speaker: "Man in Red", text: "Back so soon?", accent: "#fca5a5" },
  prints: { speaker: "You", text: "These are my boots. I’ve found the way out before.", accent: "#e2e8f0" },
  tower: { speaker: "Man in Red", text: "Go on, then. Ask him what happened.", accent: "#fca5a5" },
  end: { speaker: "You", text: "I need to reach the clockmaker.", accent: "#e2e8f0" },
};

export const CHAPTER_SIX_AUDIO_LIST: {
  id: string;
  label: string;
  category: "Ambience" | "SFX" | "Dialogue";
  src: string;
}[] = [
  { id: "marketAmbience", label: "Market Ambience (Loop)", category: "Ambience", src: CHAPTER_SIX_ASSETS.audio.marketAmbience },
  { id: "electricLightFlicker", label: "Electric Light Flicker", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.electricLightFlicker },
  { id: "lightsPowerOff", label: "Lights Power Off", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.lightsPowerOff },
  { id: "distantFootsteps", label: "Distant Footsteps", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.distantFootsteps },
  { id: "snowRunning", label: "Snow Running", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.snowRunning },
  { id: "giftPlace", label: "Gift Placed", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.giftPlace },
  { id: "giftUnwrap", label: "Gift Unwrap", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.giftUnwrap },
  { id: "memoryDistortion", label: "Memory Distortion", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.memoryDistortion },
  { id: "woodStallCreak", label: "Wood Stall Creak", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.woodStallCreak },
  { id: "distantClockBell", label: "Distant Clock Bell", category: "SFX", src: CHAPTER_SIX_ASSETS.audio.distantClockBell },
  { id: "ch6Welcome", label: "Man in Red — Welcome", category: "Dialogue", src: CHAPTER_SIX_ASSETS.dialogue.welcome },
  { id: "ch6Response", label: "Man in Red — That's a first", category: "Dialogue", src: CHAPTER_SIX_ASSETS.dialogue.response },
  { id: "ch6Answer", label: "Man in Red — Cold Drop", category: "Dialogue", src: CHAPTER_SIX_ASSETS.dialogue.answer },
  { id: "ch6Back", label: "Man in Red — Back so soon?", category: "Dialogue", src: CHAPTER_SIX_ASSETS.dialogue.back },
  { id: "ch6Tower", label: "Man in Red — Final Line", category: "Dialogue", src: CHAPTER_SIX_ASSETS.dialogue.tower },
  { id: "ch6End", label: "Player — Clockmaker", category: "Dialogue", src: CHAPTER_SIX_ASSETS.dialogue.end },
];

export type ChapterSixView =
  | "arrival"
  | "lights"
  | "steps"
  | "talk"
  | "offer"
  | "open"
  | "memory"
  | "refuse"
  | "claim"
  | "photo"
  | "letter"
  | "doubt"
  | "fork"
  | "trap"
  | "prints"
  | "run"
  | "tower"
  | "chapter_7_title";
