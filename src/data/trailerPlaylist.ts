import type { ChapterTwoView } from "@/lib/audio/chapterTwoCues";
import type { ChapterThreeView } from "@/lib/audio/chapterThreeCues";
import type { ChapterFourView } from "@/lib/audio/chapterFourCues";
import type { ChapterFiveView } from "@/lib/audio/chapterFiveCues";
import type { ChapterSixView } from "@/lib/audio/chapterSixCues";
import type { ChapterSevenView } from "@/lib/audio/chapterSevenCues";

export type TrailerBeat =
  | { id: string; chapter: 2; title: string; subtitle: string; view: ChapterTwoView }
  | { id: string; chapter: 3; title: string; subtitle: string; view: ChapterThreeView }
  | { id: string; chapter: 4; title: string; subtitle: string; view: ChapterFourView }
  | { id: string; chapter: 5; title: string; subtitle: string; view: ChapterFiveView }
  | { id: string; chapter: 6; title: string; subtitle: string; view: ChapterSixView }
  | { id: string; chapter: 7; title: string; subtitle: string; view: ChapterSevenView };

/** Spoiler-free trailer recording playlist covering Chapters 2–7 (no endings revealed). */
export const TRAILER_PLAYLIST: readonly TrailerBeat[] = [
  {
    id: "ch2-square",
    chapter: 2,
    title: "The Town Square",
    subtitle: "Wide shot of the frozen square & 11:47 PM clock tower",
    view: "square",
  },
  {
    id: "ch2-woman",
    chapter: 2,
    title: "The Warning at the Shop",
    subtitle: "Mysterious woman reacts to the church bell",
    view: "woman",
  },
  {
    id: "ch3-workshop",
    chapter: 3,
    title: "The Toymaker's Workshop",
    subtitle: "Warm lantern glow, wood carving & distant music box",
    view: "working",
  },
  {
    id: "ch3-musicbox",
    chapter: 3,
    title: "The Self-Playing Music Box",
    subtitle: "Close the lid — the muffled melody resumes",
    view: "music_open",
  },
  {
    id: "ch4-lock",
    chapter: 4,
    title: "The Locked Mailbox (1147)",
    subtitle: "Four-digit mechanical combination lock",
    view: "mailbox_locked",
  },
  {
    id: "ch4-red-door",
    chapter: 4,
    title: "The Visitor at the Door",
    subtitle: "Three knocks and a figure in red through frosted glass",
    view: "red_figure",
  },
  {
    id: "ch5-bellkeeper",
    chapter: 5,
    title: "The Bellkeeper",
    subtitle: "Face-to-face inside the candlelit church",
    view: "bellkeeper_facing",
  },
  {
    id: "ch5-gears",
    chapter: 5,
    title: "The Belfry Gears",
    subtitle: "Aligning the three brass clockwork gears",
    view: "mechanism",
  },
  {
    id: "ch6-lights",
    chapter: 6,
    title: "The Abandoned Market",
    subtitle: "String lights flicker on down the empty aisle",
    view: "lights",
  },
  {
    id: "ch6-offer",
    chapter: 6,
    title: "The Forbidden Gift",
    subtitle: "The Man in Red offers the wrapped box",
    view: "offer",
  },
  {
    id: "ch6-blackout",
    chapter: 6,
    title: "Market Blackout",
    subtitle: "Lights cut out — follow the light or the footprints",
    view: "fork",
  },
  {
    id: "ch7-entrance",
    chapter: 7,
    title: "The Clock Tower (11:59 PM)",
    subtitle: "Approaching the final tower in the fog",
    view: "start",
  },
  {
    id: "ch7-puzzle",
    chapter: 7,
    title: "Restoring the Memories",
    subtitle: "Placing the letter, photograph & broken watch",
    view: "puzzle",
  },
] as const;
