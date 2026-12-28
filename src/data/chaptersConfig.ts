export interface ChapterMeta {
  number: number;
  nodeId: string;
  title: string;
  shortTitle: string;
  clockLabel: string;
  /** Target bell count upon entering this chapter (monotonic — never decrements on replay). */
  bellCount: number;
  initialObjective: string;
}

export const TOTAL_CHAPTERS = 7;

export const CHAPTERS: readonly ChapterMeta[] = [
  {
    number: 1,
    nodeId: "arrival_gate",
    title: "The Arrival",
    shortTitle: "Arrival",
    clockLabel: "11:47 PM",
    bellCount: 1,
    initialObjective: "Find out why your car stalled",
  },
  {
    number: 2,
    nodeId: "square_hub",
    title: "The Town Square",
    shortTitle: "Town Square",
    clockLabel: "11:47 PM",
    bellCount: 3,
    initialObjective: "Find someone who can help repair your car.",
  },
  {
    number: 3,
    nodeId: "toy_shop_entry",
    title: "The Toymaker's Workshop",
    shortTitle: "Toymaker",
    clockLabel: "11:51 PM",
    bellCount: 5,
    initialObjective: "Speak with the Toymaker",
  },
  {
    number: 4,
    nodeId: "post_office_entry",
    title: "The Forgotten Letter",
    shortTitle: "Post Office",
    clockLabel: "11:53 PM",
    bellCount: 7,
    initialObjective: "Enter the Post Office",
  },
  {
    number: 5,
    nodeId: "church_entry",
    title: "The Bellkeeper",
    shortTitle: "Bellkeeper",
    clockLabel: "11:56 PM",
    bellCount: 9,
    initialObjective: "Enter the church",
  },
  {
    number: 6,
    nodeId: "santas_house_entry",
    title: "The Man in Red",
    shortTitle: "Man in Red",
    clockLabel: "11:58 PM",
    bellCount: 11,
    initialObjective: "Explore the abandoned market",
  },
  {
    number: 7,
    nodeId: "clock_tower_entry",
    title: "The Thirteenth Bell",
    shortTitle: "Clock Tower",
    clockLabel: "11:59 PM",
    bellCount: 12,
    initialObjective: "Find the Clockmaker",
  },
] as const;

export const CHAPTER_BY_NODE_ID: Record<string, ChapterMeta> = Object.fromEntries(
  CHAPTERS.map((ch) => [ch.nodeId, ch]),
);

export function getChapterForNode(nodeId: string): ChapterMeta | null {
  return CHAPTER_BY_NODE_ID[nodeId] ?? null;
}

export function getChapterByNumber(num: number): ChapterMeta | null {
  return CHAPTERS.find((ch) => ch.number === num) ?? null;
}
