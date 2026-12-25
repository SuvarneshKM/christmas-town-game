import type { EngineState, SceneId } from "@/lib/sceneforge";

export interface SceneObjective {
  headline: string;
  hint?: string;
}

const NODE_OBJECTIVES: Record<string, SceneObjective> = {
  arrival_gate: {
    headline: "Enter Christmas Town",
    hint: "Inspect the car radio or iron gate",
  },
  arrival_plaque: {
    headline: "Take the key and enter",
  },
  arrival_mail_drop: {
    headline: "Take the lantern to the booth",
  },
  radio_entry: {
    headline: "Operate the 104.3 FM radio",
  },
  radio_tuned: {
    headline: "Leave the booth for the square",
  },
  radio_answered: {
    headline: "Head to the Town Square",
  },
  radio_darkness: {
    headline: "Go to the Town Square",
  },
  square_hub: {
    headline: "Investigate the square before bell 13",
    hint: "Click a lit building or the Clock Tower",
  },
  toy_shop_entry: {
    headline: "Speak with Clara in the Toy Shop",
  },
  toy_shop_truth: {
    headline: "Check the counter or return",
  },
  toy_shop_search: {
    headline: "Return to the Town Square",
  },
  toy_shop_receipt: {
    headline: "Return to the Town Square",
  },
  church_entry: {
    headline: "Confront Father Marcus or inspect the altar",
  },
  church_confession: {
    headline: "Return to the Town Square",
  },
  church_register: {
    headline: "Return to the Town Square",
  },
  post_office_entry: {
    headline: "Speak with Evelyn Hale",
  },
  post_office_pass: {
    headline: "Return to the Town Square",
  },
  post_office_letters: {
    headline: "Return to the Town Square",
  },
  santas_house_entry: {
    headline: "Speak with Arthur Hollis",
  },
  santas_house_confession: {
    headline: "Head to the Clock Tower",
  },
  clock_tower_entry: {
    headline: "Climb to the thirteenth bell",
  },
  clock_tower_final_choice: {
    headline: "Decide before midnight ends",
  },
};

const SCENE_FALLBACK_OBJECTIVES: Record<SceneId, string> = {
  arrival: "Enter Christmas Town",
  radio_transmission: "Operate the radio",
  town_square: "Investigate the square",
  toy_shop: "Search the Toy Shop",
  church: "Search the Church",
  post_office: "Search the Post Office",
  santas_house: "Confront Arthur",
  clock_tower: "Stop or accept bell 13",
};

export function getCurrentObjective(state: EngineState): SceneObjective {
  if (state.endingId) {
    return { headline: "Story complete" };
  }
  return (
    NODE_OBJECTIVES[state.currentNodeId] ?? {
      headline: SCENE_FALLBACK_OBJECTIVES[state.currentSceneId] ?? "Explore",
    }
  );
}
