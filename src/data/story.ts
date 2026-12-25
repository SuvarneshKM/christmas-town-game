import type { StoryManifest } from "@/lib/sceneforge";
import { CHARACTERS, ITEMS, SCENES, SPEAKERS } from "./chapters/shared";
import { PROLOGUE_NODES } from "./chapters/prologue";
import { TOWN_SQUARE_NODES } from "./chapters/townSquare";
import { TOY_SHOP_NODES } from "./chapters/toyShop";
import { CHURCH_NODES } from "./chapters/church";
import { POST_OFFICE_NODES } from "./chapters/postOffice";
import { SANTAS_HOUSE_NODES } from "./chapters/santasHouse";
import { CLOCK_TOWER_NODES } from "./chapters/clockTower";

export const STORY_MANIFEST: StoryManifest = {
  id: "christmas-town-thirteenth-bell",
  title: "Christmas Town: The Thirteenth Bell",
  tagline: "Everyone celebrates. Nobody leaves.",
  subtitle: "A Psychological Winter Horror Story",
  version: "3.0.0",
  startNodeId: "arrival_gate",
  scenes: SCENES,
  speakers: SPEAKERS,
  characters: CHARACTERS,
  items: ITEMS,
  nodes: {
    ...PROLOGUE_NODES,
    ...TOWN_SQUARE_NODES,
    ...TOY_SHOP_NODES,
    ...CHURCH_NODES,
    ...POST_OFFICE_NODES,
    ...SANTAS_HOUSE_NODES,
    ...CLOCK_TOWER_NODES,
  },
};
