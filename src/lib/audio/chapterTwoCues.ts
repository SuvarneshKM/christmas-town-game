export const CHAPTER_TWO_ASSETS = {
  scenes: {
    townSquareWide: "/scenes/chapter-02/town-square-wide.webp",
    christmasTree: "/scenes/chapter-02/christmas-tree.webp",
    mysteriousPresent: "/scenes/chapter-02/mysterious-present.webp",
    clock1147: "/scenes/chapter-02/clock-11-47.webp",
    toyShopExterior: "/scenes/chapter-02/toy-shop-exterior.webp",
    toyShopWoman: "/scenes/chapter-02/toy-shop-woman.webp",
  },
  audio: {
    townAmbience: "/audio/ambience/town-ambience.mp3",
    christmasMusic: "/audio/ambience/christmas-music.mp3",
    clockTicking: "/audio/ambience/clock-ticking.mp3",
    snowFootsteps: "/audio/sfx/snow-footsteps.wav",
    walkToTree: "/audio/sfx/walk-to-tree.mp3",
    walkToClock: "/audio/sfx/walk-to-clock.mp3",
    walkReturn: "/audio/sfx/walk-return.mp3",
    walkToShop: "/audio/sfx/walk-to-shop.mp3",
    presentInspect: "/audio/sfx/present-inspect.mp3",
    ravenCall: "/audio/sfx/raven-call.mp3",
    churchBell: "/audio/sfx/church-bell.mp3",
    woodenDoorClose: "/audio/sfx/wooden-door-close.mp3",
    woodenDoorOpen: "/audio/sfx/wooden-door-open.mp3",
    shopDoorChime: "/audio/sfx/shop-door-chime.mp3",
  },
  dialogue: {
    // Player narration (6)
    playerArrival: "/audio/dialogue/chapter-02/player-n01-arrival.wav",
    playerEmpty: "/audio/dialogue/chapter-02/player-n02-empty.wav",
    playerPresent: "/audio/dialogue/chapter-02/player-n03-present.wav",
    playerClock: "/audio/dialogue/chapter-02/player-n04-clock.wav",
    playerHello: "/audio/dialogue/chapter-02/player-n05-hello.wav",
    playerAfterWoman: "/audio/dialogue/chapter-02/player-n06-after-woman.wav",

    // Woman conversation (8)
    womanGreeting: "/audio/dialogue/chapter-02/woman-01-greeting.wav",
    playerCar: "/audio/dialogue/chapter-02/player-01-car.wav",
    womanLastTime: "/audio/dialogue/chapter-02/woman-02-last-time.wav",
    playerLastTime: "/audio/dialogue/chapter-02/player-02-last-time.wav",
    womanRemember: "/audio/dialogue/chapter-02/woman-03-remember.wav",
    playerWhatWasThat: "/audio/dialogue/chapter-02/player-03-what-was-that.wav",
    womanGoInside: "/audio/dialogue/chapter-02/woman-04-go-inside.wav",
    womanBells: "/audio/dialogue/chapter-02/woman-05-bells.wav",
  },
} as const;

export const CHAPTER_TWO_DIALOGUE_SUBTITLES = {
  playerArrival: {
    speaker: "You",
    accent: "#e2e8f0",
    text: "Finally... a town. Maybe someone here can help me.",
    src: CHAPTER_TWO_ASSETS.dialogue.playerArrival,
  },
  playerEmpty: {
    speaker: "You",
    accent: "#e2e8f0",
    text: "All these decorations... but where is everyone?",
    src: CHAPTER_TWO_ASSETS.dialogue.playerEmpty,
  },
  playerPresent: {
    speaker: "You",
    accent: "#fbbf24",
    text: "Ethan? That's my name... How does someone here know my name?",
    src: CHAPTER_TWO_ASSETS.dialogue.playerPresent,
  },
  playerClock: {
    speaker: "You",
    accent: "#cbd5e1",
    text: "Eleven forty-seven? That's impossible. I've been walking for ages.",
    src: CHAPTER_TWO_ASSETS.dialogue.playerClock,
  },
  playerHello: {
    speaker: "You",
    accent: "#e2e8f0",
    text: "Hello? Is anyone there?",
    src: CHAPTER_TWO_ASSETS.dialogue.playerHello,
  },
  playerAfterWoman: {
    speaker: "You",
    accent: "#cbd5e1",
    text: "What did she mean by last time?",
    src: CHAPTER_TWO_ASSETS.dialogue.playerAfterWoman,
  },
  womanGreeting: {
    speaker: "Woman",
    accent: "#fbbf24",
    text: "Merry Christmas! You're finally here.",
    src: CHAPTER_TWO_ASSETS.dialogue.womanGreeting,
  },
  playerCar: {
    speaker: "You",
    accent: "#e2e8f0",
    text: "My car broke down. Is there a mechanic nearby?",
    src: CHAPTER_TWO_ASSETS.dialogue.playerCar,
  },
  womanLastTime: {
    speaker: "Woman",
    accent: "#fbbf24",
    text: "Your car? Oh... that's how it happened last time, too.",
    src: CHAPTER_TWO_ASSETS.dialogue.womanLastTime,
  },
  playerLastTime: {
    speaker: "You",
    accent: "#e2e8f0",
    text: "Last time?",
    src: CHAPTER_TWO_ASSETS.dialogue.playerLastTime,
  },
  womanRemember: {
    speaker: "Woman",
    accent: "#f87171",
    text: "Oh... you don't remember, do you?",
    src: CHAPTER_TWO_ASSETS.dialogue.womanRemember,
  },
  playerWhatWasThat: {
    speaker: "You",
    accent: "#e2e8f0",
    text: "What was that?",
    src: CHAPTER_TWO_ASSETS.dialogue.playerWhatWasThat,
  },
  womanGoInside: {
    speaker: "Woman",
    accent: "#fca5a5",
    text: "Go inside. The Toymaker can help you.",
    src: CHAPTER_TWO_ASSETS.dialogue.womanGoInside,
  },
  womanBells: {
    speaker: "Woman",
    accent: "#f87171",
    text: "You shouldn't be outside when the bells ring.",
    src: CHAPTER_TWO_ASSETS.dialogue.womanBells,
  },
} as const;

export const CHAPTER_TWO_AUDIO_LIST: {
  id: string;
  label: string;
  category: "Ambience" | "SFX" | "Narration" | "Dialogue";
  src: string;
}[] = [
  { id: "townAmbience", label: "Town Ambience", category: "Ambience", src: CHAPTER_TWO_ASSETS.audio.townAmbience },
  { id: "christmasMusic", label: "Christmas Music (Distant)", category: "Ambience", src: CHAPTER_TWO_ASSETS.audio.christmasMusic },
  { id: "clockTicking", label: "Clock Ticking", category: "Ambience", src: CHAPTER_TWO_ASSETS.audio.clockTicking },
  { id: "presentInspect", label: "Present Rustling", category: "SFX", src: CHAPTER_TWO_ASSETS.audio.presentInspect },
  { id: "ravenCall", label: "Raven Call", category: "SFX", src: CHAPTER_TWO_ASSETS.audio.ravenCall },
  { id: "woodenDoorClose", label: "Wooden Door Close", category: "SFX", src: CHAPTER_TWO_ASSETS.audio.woodenDoorClose },
  { id: "woodenDoorOpen", label: "Wooden Door Open", category: "SFX", src: CHAPTER_TWO_ASSETS.audio.woodenDoorOpen },
  { id: "shopDoorChime", label: "Shop Door Chime", category: "SFX", src: CHAPTER_TWO_ASSETS.audio.shopDoorChime },
  { id: "ch2Nar1", label: "Narration 1 — Finally a Town", category: "Narration", src: CHAPTER_TWO_ASSETS.dialogue.playerArrival },
  { id: "ch2Nar2", label: "Narration 2 — Where Is Everyone?", category: "Narration", src: CHAPTER_TWO_ASSETS.dialogue.playerEmpty },
  { id: "ch2Nar3", label: "Narration 3 — That's My Name", category: "Narration", src: CHAPTER_TWO_ASSETS.dialogue.playerPresent },
  { id: "ch2Nar4", label: "Narration 4 — Eleven Forty-Seven", category: "Narration", src: CHAPTER_TWO_ASSETS.dialogue.playerClock },
  { id: "ch2Nar5", label: "Narration 5 — Hello?", category: "Narration", src: CHAPTER_TWO_ASSETS.dialogue.playerHello },
  { id: "ch2Nar6", label: "Narration 6 — Last Time?", category: "Narration", src: CHAPTER_TWO_ASSETS.dialogue.playerAfterWoman },
  { id: "ch2Woman1", label: "Woman 1 — Greeting", category: "Dialogue", src: CHAPTER_TWO_ASSETS.dialogue.womanGreeting },
  { id: "ch2Player1", label: "Player 1 — Car Broke Down", category: "Dialogue", src: CHAPTER_TWO_ASSETS.dialogue.playerCar },
  { id: "ch2Woman2", label: "Woman 2 — Last Time", category: "Dialogue", src: CHAPTER_TWO_ASSETS.dialogue.womanLastTime },
  { id: "ch2Player2", label: "Player 2 — Last Time?", category: "Dialogue", src: CHAPTER_TWO_ASSETS.dialogue.playerLastTime },
  { id: "ch2Woman3", label: "Woman 3 — Don't Remember", category: "Dialogue", src: CHAPTER_TWO_ASSETS.dialogue.womanRemember },
  { id: "ch2Player3", label: "Player 3 — What Was That?", category: "Dialogue", src: CHAPTER_TWO_ASSETS.dialogue.playerWhatWasThat },
  { id: "ch2Woman4", label: "Woman 4 — Go Inside", category: "Dialogue", src: CHAPTER_TWO_ASSETS.dialogue.womanGoInside },
  { id: "ch2Woman5", label: "Woman 5 — Bells Ring", category: "Dialogue", src: CHAPTER_TWO_ASSETS.dialogue.womanBells },
];

export type ChapterTwoView =
  | "square"
  | "tree"
  | "present"
  | "clock"
  | "toy_shop"
  | "woman"
  | "chapter_3_title";
