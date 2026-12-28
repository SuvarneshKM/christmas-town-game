import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import {
  CHAPTER_AMBIENCE_URLS,
  type AuditionLineEntry,
} from "@/data/voiceAuditionCatalog";
import { CHAPTER_TWO_ASSETS, CHAPTER_TWO_DIALOGUE_SUBTITLES } from "@/lib/audio/chapterTwoCues";
import { CHAPTER_THREE_ASSETS, CHAPTER_THREE_SUBTITLES } from "@/lib/audio/chapterThreeCues";
import { VoiceAuditionClient } from "@/components/VoiceAuditionClient";

export const metadata = {
  title: "Voice Audition Studio — Christmas Town",
};

interface ScriptItem {
  id: string;
  character: string;
  text: string;
  performance_direction?: string;
  target_file: string;
}

function loadJsonScript(
  filename: string,
  chapter: number,
  speakerMap: Record<string, string>,
): AuditionLineEntry[] {
  const fullPath = path.join(process.cwd(), "docs", "assets", filename);
  if (!existsSync(fullPath)) return [];
  try {
    const items = JSON.parse(readFileSync(fullPath, "utf8")) as ScriptItem[];
    return items.map((item) => {
      const normalizedChar =
        item.character === "previous-loop-player" ? "player" : item.character;
      const pubUrl = item.target_file.startsWith("/")
        ? item.target_file
        : `/${item.target_file}`;
      return {
        id: `ch${chapter}-${item.id}`,
        chapter,
        character: normalizedChar,
        currentSpeaker: speakerMap[normalizedChar] ?? "dev_en_conversational",
        text: item.text,
        direction: item.performance_direction ?? "",
        publicUrl: pubUrl,
        targetPath: `public${pubUrl}`,
        ambienceUrl: CHAPTER_AMBIENCE_URLS[chapter],
      };
    });
  } catch {
    return [];
  }
}

export default function VoiceAuditionPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const lines: AuditionLineEntry[] = [
    // Chapter 1
    {
      id: "ch1-first-whisper",
      chapter: 1,
      character: "radio",
      currentSpeaker: "varun_en_suspense",
      text: "If you can hear this... do not let the bell ring thirteen times.",
      direction: "Mysterious, desperate, intimate radio whisper.",
      publicUrl: "/audio/first-whisper.wav",
      targetPath: "public/audio/first-whisper.wav",
      ambienceUrl: CHAPTER_AMBIENCE_URLS[1],
    },
    // Chapter 2
    ...Object.entries(CHAPTER_TWO_ASSETS.dialogue).map(([key, url]) => {
      const sub = CHAPTER_TWO_DIALOGUE_SUBTITLES[key as keyof typeof CHAPTER_TWO_DIALOGUE_SUBTITLES];
      const isWoman = sub?.speaker?.toLowerCase().includes("woman");
      return {
        id: `ch2-${key}`,
        chapter: 2,
        character: isWoman ? "woman" : "player",
        currentSpeaker: isWoman ? "ishita_en_stories" : "dev_en_conversational",
        text: sub?.text ?? key,
        direction: isWoman
          ? "Shifts from cheerful to confused, uneasy, and terrified."
          : "Ordinary stranded driver reacting naturally.",
        publicUrl: url,
        targetPath: `public${url}`,
        ambienceUrl: CHAPTER_AMBIENCE_URLS[2],
      };
    }),
    // Chapter 3
    ...Object.entries(CHAPTER_THREE_ASSETS.dialogue).map(([key, url]) => {
      const sub = CHAPTER_THREE_SUBTITLES[key as keyof typeof CHAPTER_THREE_SUBTITLES];
      const isToymaker = sub?.speaker?.toLowerCase().includes("toymaker");
      return {
        id: `ch3-${key}`,
        chapter: 3,
        character: isToymaker ? "toymaker" : "player",
        currentSpeaker: isToymaker ? "shubh_en_narration_gentle" : "dev_en_conversational",
        text: sub?.text ?? key,
        direction: isToymaker
          ? "Elderly, suspicious, slow, and secretive."
          : "Quietly unsettled, questioning.",
        publicUrl: url,
        targetPath: `public${url}`,
        ambienceUrl: CHAPTER_AMBIENCE_URLS[3],
      };
    }),
    // Chapters 4–7 from supplied dialogue scripts
    ...loadJsonScript("chapter-04-dialogue-script.json", 4, {
      player: "dev_en_conversational",
    }),
    ...loadJsonScript("chapter-05-dialogue-script.json", 5, {
      player: "dev_en_conversational",
      bellkeeper: "girish_en_documentary",
    }),
    ...loadJsonScript("chapter-06-dialogue-script.json", 6, {
      player: "dev_en_conversational",
      "man-in-red": "sarang_en_narration",
    }),
    ...loadJsonScript("chapter-07-dialogue-script.json", 7, {
      player: "dev_en_conversational",
      clockmaker: "shubh_en_narration",
      "man-in-red": "sarang_en_narration",
      daughter: "neha_en_latenight",
      radio: "varun_en_suspense",
    }),
  ];

  return <VoiceAuditionClient lines={lines} />;
}
