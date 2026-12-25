export interface VoiceScriptLine {
  id: string;
  chapter: 1 | 2;
  role: "radio" | "woman" | "player";
  label: string;
  direction: string;
  originalText: string;
  rewrittenText: string;
  defaultSpeaker: string;
  altSpeakers: string[];
  defaultPace: number;
  defaultPitch: number;
  defaultLoudness: number;
  targetPath: string; // relative to project root, always under public/audio/
  publicUrl: string;
}

export const VOICE_SCRIPTS: VoiceScriptLine[] = [
  // Chapter 1 — Radio Voice (desperate, frightened, urgent — kept clean on disk; radio filter applied at playback)
  {
    id: "ch1_radio_whisper",
    chapter: 1,
    role: "radio",
    label: "Ch 1 — Car Radio Warning",
    direction: "Desperate, frightened, breathless — like someone hiding and whispering into a dead mic.",
    originalText:
      "<whisper>Welcome to Christmas Town... Don't let the bell ring thirteen times.",
    rewrittenText:
      "<fear>Hey—hey, can you hear me? <gasp> Listen... you're at the gate, right? <whisper>Don't... don't let the bell hit thirteen. Please. Just don't.",
    defaultSpeaker: "varun_en_suspense",
    altSpeakers: ["rustom_en_suspense", "dev_en_recovery"],
    defaultPace: 0.92,
    defaultPitch: -0.04,
    defaultLoudness: 1.05,
    targetPath: "public/audio/first-whisper.wav",
    publicUrl: "/audio/first-whisper.wav",
  },

  // Chapter 2 — Player Narration (ordinary stranded person, NOT a narrator)
  {
    id: "ch2_player_n01_arrival",
    chapter: 2,
    role: "player",
    label: "Ch 2 — Arrival in Square",
    direction: "Cold, relieved, slightly out of breath after walking through snow.",
    originalText: "Finally... a town. Maybe someone here can help me.",
    rewrittenText:
      "<sigh>Thank god... okay, there's a town. Gotta be someone open—just need a phone or a tow.",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["rohan_en_recovery", "deven_en_conversation"],
    defaultPace: 0.98,
    defaultPitch: 0,
    defaultLoudness: 1.0,
    targetPath: "public/audio/dialogue/chapter-02/player-n01-arrival.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-n01-arrival.wav",
  },
  {
    id: "ch2_player_n02_empty",
    chapter: 2,
    role: "player",
    label: "Ch 2 — Empty Town Square",
    direction: "Confused, glancing around at glowing windows with zero movement.",
    originalText: "All these decorations... but where is everyone?",
    rewrittenText:
      "<confused>Wait... all the lights are on. Music's playing. <pause> Where the hell is everybody?",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["rohan_en_recovery", "deven_en_conversation"],
    defaultPace: 0.95,
    defaultPitch: 0.02,
    defaultLoudness: 0.98,
    targetPath: "public/audio/dialogue/chapter-02/player-n02-empty.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-n02-empty.wav",
  },
  {
    id: "ch2_player_n03_present",
    chapter: 2,
    role: "player",
    label: "Ch 2 — Mysterious Present",
    direction: "Sudden unease, disbelief, voice dropping slightly.",
    originalText: "Wait... that's my name. How is that possible?",
    rewrittenText:
      "<surprised>No way... wait, hold on. <pause> That's my name. Who—who put this here?",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["rohan_en_recovery", "dev_en_recovery"],
    defaultPace: 0.96,
    defaultPitch: 0.03,
    defaultLoudness: 1.0,
    targetPath: "public/audio/dialogue/chapter-02/player-n03-present.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-n03-present.wav",
  },
  {
    id: "ch2_player_n04_clock",
    chapter: 2,
    role: "player",
    label: "Ch 2 — Clock Stopped at 11:47",
    direction: "Disbelieving, quiet dread setting in.",
    originalText:
      "Eleven forty-seven? That's impossible. I've been walking for ages.",
    rewrittenText:
      "<confused>Eleven forty-seven? No, that's... that's when my car died. <whisper>I've been walking for at least twenty minutes.",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["rohan_en_recovery", "dev_en_recovery"],
    defaultPace: 0.93,
    defaultPitch: -0.02,
    defaultLoudness: 0.98,
    targetPath: "public/audio/dialogue/chapter-02/player-n04-clock.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-n04-clock.wav",
  },
  {
    id: "ch2_player_n05_hello",
    chapter: 2,
    role: "player",
    label: "Ch 2 — Calling Out at Toy Shop",
    direction: "Tentative, calling out into a warm empty storefront.",
    originalText: "Hello? Is anyone there?",
    rewrittenText: "Uh... hello? <pause> Anyone still open?",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["rohan_en_recovery", "deven_en_conversation"],
    defaultPace: 0.95,
    defaultPitch: 0.02,
    defaultLoudness: 1.05,
    targetPath: "public/audio/dialogue/chapter-02/player-n05-hello.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-n05-hello.wav",
  },
  {
    id: "ch2_player_n06_after_woman",
    chapter: 2,
    role: "player",
    label: "Ch 2 — After Woman Vanishes",
    direction: "Shaken, muttering to himself staring at the closed door.",
    originalText: "What did she mean by last time?",
    rewrittenText:
      "<fear>Wait—wait a second! <sigh> What the hell did she mean by 'last time'?",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["dev_en_recovery", "rohan_en_recovery"],
    defaultPace: 0.95,
    defaultPitch: 0.01,
    defaultLoudness: 0.98,
    targetPath: "public/audio/dialogue/chapter-02/player-n06-after-woman.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-n06-after-woman.wav",
  },

  // Chapter 2 — Woman Conversation (arc: cheerful -> confused -> uneasy -> secretive -> terrified)
  {
    id: "ch2_woman_01_greeting",
    chapter: 2,
    role: "woman",
    label: "Ch 2 — Woman 1 (Cheerful)",
    direction: "Bright, genuinely warm welcome — almost too relieved to see you.",
    originalText: "<happy>Merry Christmas! You're finally here.",
    rewrittenText:
      "<happy>Oh! Merry Christmas! <chuckle> You're finally here—come on up out of the cold!",
    defaultSpeaker: "ishita_en_stories",
    altSpeakers: ["aditi_en_stories", "simran_en_conversation"],
    defaultPace: 1.02,
    defaultPitch: 0.06,
    defaultLoudness: 1.04,
    targetPath: "public/audio/dialogue/chapter-02/woman-01-greeting.wav",
    publicUrl: "/audio/dialogue/chapter-02/woman-01-greeting.wav",
  },
  {
    id: "ch2_player_01_car",
    chapter: 2,
    role: "player",
    label: "Ch 2 — Player (Asks Mechanic)",
    direction: "Tired, polite, ordinary guy trying to get home.",
    originalText: "My car broke down. Is there a mechanic nearby?",
    rewrittenText:
      "Yeah, uh... sorry, my car died right outside the gate. You know if there's a mechanic open around here?",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["deven_en_conversation", "rohan_en_recovery"],
    defaultPace: 1.0,
    defaultPitch: 0,
    defaultLoudness: 1.0,
    targetPath: "public/audio/dialogue/chapter-02/player-01-car.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-01-car.wav",
  },
  {
    id: "ch2_woman_02_last_time",
    chapter: 2,
    role: "woman",
    label: "Ch 2 — Woman 2 (Confused)",
    direction: "Her smile fades halfway through; sudden eerie recognition.",
    originalText:
      "<confused>Your car? Oh... that's how it happened last time, too.",
    rewrittenText:
      "<confused>Your... your car? <pause> Oh. Oh no, that's... that's how it happened last time, too.",
    defaultSpeaker: "ishita_en_stories",
    altSpeakers: ["aditi_en_stories", "neha_en_latenight"],
    defaultPace: 0.9,
    defaultPitch: -0.02,
    defaultLoudness: 0.98,
    targetPath: "public/audio/dialogue/chapter-02/woman-02-last-time.wav",
    publicUrl: "/audio/dialogue/chapter-02/woman-02-last-time.wav",
  },
  {
    id: "ch2_player_02_last_time",
    chapter: 2,
    role: "player",
    label: "Ch 2 — Player (Last Time?)",
    direction: "Caught off guard, confused, edging into suspicion.",
    originalText: "<confused>Last time?",
    rewrittenText: "<confused>Wait... what? Last time?",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["rohan_en_recovery", "deven_en_conversation"],
    defaultPace: 0.96,
    defaultPitch: 0.04,
    defaultLoudness: 1.0,
    targetPath: "public/audio/dialogue/chapter-02/player-02-last-time.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-02-last-time.wav",
  },
  {
    id: "ch2_woman_03_remember",
    chapter: 2,
    role: "woman",
    label: "Ch 2 — Woman 3 (Uneasy)",
    direction: "Uneasy, almost pitying, glancing nervously over your shoulder.",
    originalText: "<fear>Oh... you don't remember, do you?",
    rewrittenText:
      "<sad>Oh... <pause> <fear>You don't remember any of it, do you?",
    defaultSpeaker: "ishita_en_stories",
    altSpeakers: ["neha_en_latenight", "ritu_en_latenight"],
    defaultPace: 0.87,
    defaultPitch: -0.04,
    defaultLoudness: 0.94,
    targetPath: "public/audio/dialogue/chapter-02/woman-03-remember.wav",
    publicUrl: "/audio/dialogue/chapter-02/woman-03-remember.wav",
  },
  {
    id: "ch2_player_03_what_was_that",
    chapter: 2,
    role: "player",
    label: "Ch 2 — Player (After Bell)",
    direction: "Startled by the sudden church bell cutting through the music.",
    originalText: "<fear>What was that?",
    rewrittenText: "<gasp>What the—what was that?",
    defaultSpeaker: "dev_en_conversational",
    altSpeakers: ["dev_en_recovery", "rohan_en_recovery"],
    defaultPace: 1.04,
    defaultPitch: 0.06,
    defaultLoudness: 1.08,
    targetPath: "public/audio/dialogue/chapter-02/player-03-what-was-that.wav",
    publicUrl: "/audio/dialogue/chapter-02/player-03-what-was-that.wav",
  },
  {
    id: "ch2_woman_04_go_inside",
    chapter: 2,
    role: "woman",
    label: "Ch 2 — Woman 4 (Secretive)",
    direction: "Hushed, secretive whisper leaning close to the doorway.",
    originalText: "<whisper>Go inside. The Toymaker can help you.",
    rewrittenText:
      "<whisper>Listen to me—get inside right now. The Toymaker... he's the only one who can help you.",
    defaultSpeaker: "ishita_en_stories",
    altSpeakers: ["neha_en_latenight", "aditi_en_stories"],
    defaultPace: 0.94,
    defaultPitch: -0.05,
    defaultLoudness: 0.95,
    targetPath: "public/audio/dialogue/chapter-02/woman-04-go-inside.wav",
    publicUrl: "/audio/dialogue/chapter-02/woman-04-go-inside.wav",
  },
  {
    id: "ch2_woman_05_bells",
    chapter: 2,
    role: "woman",
    label: "Ch 2 — Woman 5 (Terrified)",
    direction: "Terrified urgency right before she pulls the wooden door shut.",
    originalText: "<fear>You shouldn't be outside when the bells ring.",
    rewrittenText:
      "<fear>Don't—don't stand out here! You shouldn't be outside when the bells ring!",
    defaultSpeaker: "ishita_en_stories",
    altSpeakers: ["chandrika_en_stories", "aditi_en_stories"],
    defaultPace: 1.03,
    defaultPitch: 0.04,
    defaultLoudness: 1.08,
    targetPath: "public/audio/dialogue/chapter-02/woman-05-bells.wav",
    publicUrl: "/audio/dialogue/chapter-02/woman-05-bells.wav",
  },
];

export const ALLOWED_VOICE_TARGETS = new Set(
  VOICE_SCRIPTS.map((line) => line.targetPath),
);
