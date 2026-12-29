export const CHAPTER_THREE_ASSETS = {
  scenes: {
    interior: "/scenes/chapter-03/toy-shop-interior.webp",
    toymakerWorking: "/scenes/chapter-03/toymaker-working.webp",
    miniatureTown: "/scenes/chapter-03/miniature-town.webp",
    figurineShelf: "/scenes/chapter-03/figurine-shelf.webp",
    musicBoxOpen: "/scenes/chapter-03/music-box-open.webp",
    musicBoxClosed: "/scenes/chapter-03/music-box-closed.webp",
    playerFigurine: "/scenes/chapter-03/player-figurine.webp",
    toymakerFacing: "/scenes/chapter-03/toymaker-facing.webp",
    figurineDrawer: "/scenes/chapter-03/figurine-drawer.webp",
    postOfficeKey: "/scenes/chapter-03/post-office-key.webp",
  },
  audio: {
    workshopAmbience: "/audio/ambience/workshop-ambience.mp3",
    musicBox: "/audio/ambience/music-box.mp3",
    outsideWind: "/audio/ambience/outside-wind.mp3",
    woodCarving: "/audio/sfx/wood-carving.mp3",
    woodenFloorCreak: "/audio/sfx/wooden-floor-creak.mp3",
    woodenFootsteps: "/audio/sfx/wooden-footsteps-short.wav",
    musicBoxClose: "/audio/sfx/music-box-close.mp3",
    drawerOpen: "/audio/sfx/drawer-open.mp3",
    figurineMovement: "/audio/sfx/figurine-movement.mp3",
    carvingToolDown: "/audio/sfx/carving-tool-down.mp3",
    keyOnTable: "/audio/sfx/key-on-table.mp3",
    keyPickup: "/audio/sfx/key-pickup.mp3",
    woodenDoorOpen: "/audio/sfx/wooden-door-open.mp3",
    woodenDoorClose: "/audio/sfx/wooden-door-close.mp3",
    shopDoorChime: "/audio/sfx/shop-door-chime.mp3",
    churchBell: "/audio/sfx/church-bell.mp3",
  },
  dialogue: {
    playerHello: "/audio/dialogue/chapter-03/player-01-hello.wav",
    toymakerDoor: "/audio/dialogue/chapter-03/toymaker-01-door.wav",
    playerWoman: "/audio/dialogue/chapter-03/player-02-woman.wav",
    toymakerDidShe: "/audio/dialogue/chapter-03/toymaker-02-did-she.wav",
    playerCar: "/audio/dialogue/chapter-03/player-03-car.wav",
    playerGirl: "/audio/dialogue/chapter-03/player-04-girl.wav",
    playerBox: "/audio/dialogue/chapter-03/player-05-box.wav",
    playerMe: "/audio/dialogue/chapter-03/player-06-me.wav",
    toymakerEasier: "/audio/dialogue/chapter-03/toymaker-03-easier.wav",
    playerWhat: "/audio/dialogue/chapter-03/player-07-what.wav",
    toymakerFace: "/audio/dialogue/chapter-03/toymaker-04-face.wav",
    playerMet: "/audio/dialogue/chapter-03/player-08-met.wav",
    toymakerMoreTimes: "/audio/dialogue/chapter-03/toymaker-05-more-times.wav",
    toymakerAlwaysCome: "/audio/dialogue/chapter-03/toymaker-06-always-come.wav",
    playerPlace: "/audio/dialogue/chapter-03/player-09-place.wav",
    toymakerNoEnd: "/audio/dialogue/chapter-03/toymaker-07-no-end.wav",
    toymakerPostOffice: "/audio/dialogue/chapter-03/toymaker-08-post-office.wav",
    playerWhatIsIt: "/audio/dialogue/chapter-03/player-10-what-is-it.wav",
    toymakerLeftBehind: "/audio/dialogue/chapter-03/toymaker-09-left-behind.wav",
    toymakerNeedToGo: "/audio/dialogue/chapter-03/toymaker-10-need-to-go.wav",
    playerCarWait: "/audio/dialogue/chapter-03/player-11-car-wait.wav",
    toymakerForgetCar: "/audio/dialogue/chapter-03/toymaker-11-forget-car.wav",
    toymakerManInRed: "/audio/dialogue/chapter-03/toymaker-12-man-in-red.wav",
    toymakerRemember: "/audio/dialogue/chapter-03/toymaker-13-remember.wav",
    toymakerScareStop: "/audio/dialogue/chapter-03/toymaker-scare-stop.wav",
    playerScareStanding: "/audio/dialogue/chapter-03/player-scare-standing.wav",
  },
} as const;

export const CHAPTER_THREE_SUBTITLES = {
  playerHello: { speaker: "You", accent: "#e2e8f0", text: "Hello? Anyone here?", src: CHAPTER_THREE_ASSETS.dialogue.playerHello },
  toymakerDoor: { speaker: "Toymaker", accent: "#fbbf24", text: "Close the door. The cold gets into the wood.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerDoor },
  playerWoman: { speaker: "You", accent: "#e2e8f0", text: "A woman outside told me you could help.", src: CHAPTER_THREE_ASSETS.dialogue.playerWoman },
  toymakerDidShe: { speaker: "Toymaker", accent: "#fbbf24", text: "Did she now?", src: CHAPTER_THREE_ASSETS.dialogue.toymakerDidShe },
  playerCar: { speaker: "You", accent: "#cbd5e1", text: "That's... my car.", src: CHAPTER_THREE_ASSETS.dialogue.playerCar },
  playerGirl: { speaker: "You", accent: "#cbd5e1", text: "That little girl... I've seen her before.", src: CHAPTER_THREE_ASSETS.dialogue.playerGirl },
  playerBox: { speaker: "You", accent: "#f87171", text: "No... I just closed it.", src: CHAPTER_THREE_ASSETS.dialogue.playerBox },
  playerMe: { speaker: "You", accent: "#e2e8f0", text: "Is that supposed to be me?", src: CHAPTER_THREE_ASSETS.dialogue.playerMe },
  toymakerEasier: { speaker: "Toymaker", accent: "#fbbf24", text: "It was easier this time.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerEasier },
  playerWhat: { speaker: "You", accent: "#e2e8f0", text: "What?", src: CHAPTER_THREE_ASSETS.dialogue.playerWhat },
  toymakerFace: { speaker: "Toymaker", accent: "#fbbf24", text: "Your face. I remembered it.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerFace },
  playerMet: { speaker: "You", accent: "#e2e8f0", text: "Have we met before?", src: CHAPTER_THREE_ASSETS.dialogue.playerMet },
  toymakerMoreTimes: { speaker: "Toymaker", accent: "#fbbf24", text: "More times than you'd believe.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerMoreTimes },
  toymakerAlwaysCome: { speaker: "Toymaker", accent: "#fbbf24", text: "You always come looking for help.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerAlwaysCome },
  playerPlace: { speaker: "You", accent: "#f87171", text: "What is this place?", src: CHAPTER_THREE_ASSETS.dialogue.playerPlace },
  toymakerNoEnd: { speaker: "Toymaker", accent: "#fca5a5", text: "A place that doesn't know how to end.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerNoEnd },
  toymakerPostOffice: { speaker: "Toymaker", accent: "#fbbf24", text: "The post office. There's something waiting for you.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerPostOffice },
  playerWhatIsIt: { speaker: "You", accent: "#e2e8f0", text: "What is it?", src: CHAPTER_THREE_ASSETS.dialogue.playerWhatIsIt },
  toymakerLeftBehind: { speaker: "Toymaker", accent: "#fbbf24", text: "Something you left behind.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerLeftBehind },
  toymakerNeedToGo: { speaker: "Toymaker", accent: "#fca5a5", text: "You need to go.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerNeedToGo },
  playerCarWait: { speaker: "You", accent: "#e2e8f0", text: "Wait. What about my car?", src: CHAPTER_THREE_ASSETS.dialogue.playerCarWait },
  toymakerForgetCar: { speaker: "Toymaker", accent: "#f87171", text: "Forget the car.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerForgetCar },
  toymakerManInRed: { speaker: "Toymaker", accent: "#f87171", text: "And whatever he promises you... don't trust the man in red.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerManInRed },
  toymakerRemember: { speaker: "Toymaker", accent: "#fca5a5", text: "Remember your name.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerRemember },
  toymakerScareStop: { speaker: "Toymaker", accent: "#fbbf24", text: "I didn't tell you to stop it.", src: CHAPTER_THREE_ASSETS.dialogue.toymakerScareStop },
  playerScareStanding: { speaker: "Ethan", accent: "#e2e8f0", text: "How long have you been standing there?", src: CHAPTER_THREE_ASSETS.dialogue.playerScareStanding },
} as const;

export const CHAPTER_THREE_AUDIO_LIST: {
  id: string;
  label: string;
  category: "Ambience" | "SFX" | "Dialogue";
  src: string;
}[] = [
  { id: "workshopAmbience", label: "Workshop Ambience", category: "Ambience", src: CHAPTER_THREE_ASSETS.audio.workshopAmbience },
  { id: "musicBox", label: "Music Box Melody", category: "Ambience", src: CHAPTER_THREE_ASSETS.audio.musicBox },
  { id: "woodCarving", label: "Wood Carving Loop", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.woodCarving },
  { id: "woodenFootsteps", label: "Wooden Footsteps", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.woodenFootsteps },
  { id: "woodenFloorCreak", label: "Wooden Floor Creak", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.woodenFloorCreak },
  { id: "figurineMovement", label: "Figurine Movement", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.figurineMovement },
  { id: "musicBoxClose", label: "Music Box Close", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.musicBoxClose },
  { id: "carvingToolDown", label: "Carving Tool Down", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.carvingToolDown },
  { id: "drawerOpen", label: "Drawer Open", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.drawerOpen },
  { id: "keyOnTable", label: "Key On Table", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.keyOnTable },
  { id: "keyPickup", label: "Key Pickup", category: "SFX", src: CHAPTER_THREE_ASSETS.audio.keyPickup },
  { id: "ch3ToymakerWarn", label: "Toymaker — Don't Trust Red", category: "Dialogue", src: CHAPTER_THREE_ASSETS.dialogue.toymakerManInRed },
  { id: "ch3ToymakerEnd", label: "Toymaker — Doesn't Know How To End", category: "Dialogue", src: CHAPTER_THREE_ASSETS.dialogue.toymakerNoEnd },
];

export type ChapterThreeView =
  | "interior"
  | "working"
  | "miniature"
  | "shelf"
  | "music_open"
  | "music_closed"
  | "player_figurine"
  | "toymaker_facing"
  | "drawer"
  | "key_table"
  | "chapter_4_title";
