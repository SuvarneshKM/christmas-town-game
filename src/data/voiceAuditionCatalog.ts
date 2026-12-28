export interface AuditionLineEntry {
  id: string;
  chapter: number;
  character: string;
  currentSpeaker: string;
  text: string;
  direction: string;
  publicUrl: string;
  targetPath: string;
  ambienceUrl: string;
}

export const VERIFIED_AUDITION_SPEAKERS = [
  { id: "dev_en_conversational", label: "Dev — Conversational (Player)" },
  { id: "varun_en_suspense", label: "Varun — Suspense (Radio)" },
  { id: "rustom_en_suspense", label: "Rustom — Suspense (Alt Male)" },
  { id: "ishita_en_stories", label: "Ishita — Stories (Woman)" },
  { id: "chandrika_en_stories", label: "Chandrika — Stories (Alt Female)" },
  { id: "neha_en_latenight", label: "Neha — Late Night (Daughter)" },
  { id: "shubh_en_narration_gentle", label: "Shubh Gentle — Narration (Toymaker)" },
  { id: "shubh_en_narration", label: "Shubh — Narration (Clockmaker)" },
  { id: "girish_en_documentary", label: "Girish — Documentary (Bellkeeper)" },
  { id: "sarang_en_narration", label: "Sarang — Narration (Man in Red)" },
  { id: "deven_en_conversation", label: "Deven — Conversation (Alt Male)" },
] as const;

export const CHARACTER_DIRECTIONS: Record<string, string> = {
  player: "Natural, conversational, increasingly frightened, then emotionally overwhelmed.",
  radio: "Mysterious, unsettling, and intimate.",
  woman: "Warm and cheerful at first, then confused, uneasy, secretive, and terrified.",
  toymaker: "Elderly, suspicious, slow, and secretive.",
  bellkeeper: "Experienced, authoritative, genuinely frightened when danger approaches.",
  "man-in-red": "Calm, charming, manipulative, and quietly terrifying.",
  clockmaker: "Grieving father, emotionally exhausted and vulnerable.",
  daughter: "Gentle, innocent, distant, and reassuring.",
};

export const SUPPORTED_EXPRESSION_TAGS = [
  "<happy>",
  "<sad>",
  "<angry>",
  "<fear>",
  "<whisper>",
  "<confused>",
  "<surprised>",
  "<sigh>",
  "<gasp>",
  "<laughter>",
  "<chuckle>",
  "<pause>",
] as const;

export const CHAPTER_AMBIENCE_URLS: Record<number, string> = {
  1: "/audio/ambience/radio-static.mp3",
  2: "/audio/ambience/town-ambience.mp3",
  3: "/audio/ambience/workshop-ambience.mp3",
  4: "/audio/ambience/post-office-ambience.mp3",
  5: "/audio/ambience/church-ambience.mp3",
  6: "/audio/ambience/market-ambience.mp3",
  7: "/audio/ambience/tower-ambience.mp3",
};
