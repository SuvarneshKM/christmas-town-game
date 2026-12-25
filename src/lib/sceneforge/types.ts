export type SceneId =
  | "arrival"
  | "radio_transmission"
  | "town_square"
  | "toy_shop"
  | "church"
  | "post_office"
  | "santas_house"
  | "clock_tower";

export type SpeakerId =
  | "narrator"
  | "protagonist"
  | "whisper"
  | "radio_voice"
  | "caretaker"
  | "clara"
  | "father_marcus"
  | "mrs_hale"
  | "nick";

export type CharacterId = "clara" | "father_marcus" | "mrs_hale" | "nick";

export type AtmosphereId =
  | "foggy_gate"
  | "radio_cabin"
  | "frozen_square"
  | "belfry_shadow"
  | "toy_shop"
  | "church_nave"
  | "post_office"
  | "santas_parlor";

export type FlagValue = boolean | number | string;

export interface SpeakerMeta {
  id: SpeakerId;
  name: string;
  role: string;
  accentColor: string;
  italic?: boolean;
  defaultVoice?: string;
}

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  role: string;
  location: SceneId;
  accentColor: string;
  initialTrust: number;
  summary: string;
}

export interface SceneMeta {
  id: SceneId;
  order: number;
  title: string;
  location: string;
  clockLabel: string;
  defaultAtmosphere: AtmosphereId;
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  kind: "item" | "evidence";
  foundIn: SceneId;
  symbol:
    | "key"
    | "lantern"
    | "radio"
    | "file"
    | "camera"
    | "badge"
    | "note"
    | "tape"
    | "bell"
    | "letter"
    | "gear";
  hidden?: boolean;
}

export interface AudioCue {
  src?: string;
  fallbackLabel?: string;
  volume?: number;
  sfx?: "bell" | "static" | "wind" | "footsteps" | "chime";
  sarvamText?: string;
  sarvamSpeaker?: string;
  emotionHint?: string;
}

export interface DialogueLine {
  id: string;
  speaker: SpeakerId;
  text: string;
  stageDirection?: string;
  audio?: AudioCue;
}

export type Condition =
  | { type: "has_item"; itemId: string }
  | { type: "has_evidence"; evidenceId: string }
  | { type: "min_evidence_count"; value: number }
  | { type: "flag_equals"; key: string; value: FlagValue }
  | { type: "flag_exists"; key: string }
  | { type: "dread_at_least"; value: number }
  | { type: "trust_at_least"; characterId: CharacterId; value: number }
  | { type: "bell_count_at_least"; value: number }
  | { type: "bell_count_below"; value: number }
  | { type: "not"; condition: Condition }
  | { type: "all"; conditions: Condition[] }
  | { type: "any"; conditions: Condition[] };

export type Effect =
  | { type: "add_item"; itemId: string }
  | { type: "remove_item"; itemId: string }
  | { type: "add_evidence"; evidenceId: string }
  | { type: "set_flag"; key: string; value: FlagValue }
  | { type: "increment_flag"; key: string; by?: number }
  | { type: "adjust_dread"; delta: number }
  | { type: "adjust_trust"; characterId: CharacterId; delta: number }
  | { type: "ring_bell"; by?: number }
  | { type: "set_bell_count"; value: number }
  | { type: "set_ending"; endingId: string };

export type ChoiceTone = "cautious" | "bold" | "curious" | "dread";

export interface Choice {
  id: string;
  label: string;
  sublabel?: string;
  nextNodeId: string;
  conditions?: Condition[];
  hideWhenUnavailable?: boolean;
  lockedReason?: string;
  effects?: Effect[];
  tone?: ChoiceTone;
}

export interface StoryNode {
  id: string;
  sceneId: SceneId;
  title: string;
  atmosphere: AtmosphereId;
  ambient?: {
    label: string;
    tone: "wind" | "static" | "bell_drone";
  };
  lines: DialogueLine[];
  choices: Choice[];
  onEnterEffects?: Effect[];
  isEnding?: boolean;
  endingId?: "escape" | "eternal_christmas" | "the_truth" | string;
  endingTitle?: string;
  endingTagline?: string;
  endingSummary?: string;
}

export interface StoryManifest {
  id: string;
  title: string;
  tagline?: string;
  subtitle: string;
  version: string;
  startNodeId: string;
  scenes: Record<SceneId, SceneMeta>;
  speakers: Record<SpeakerId, SpeakerMeta>;
  characters?: Record<CharacterId, CharacterMeta>;
  items: Record<string, InventoryItem>;
  nodes: Record<string, StoryNode>;
}

export interface ChoiceRecord {
  nodeId: string;
  sceneId: SceneId;
  choiceId: string;
  label: string;
  timestamp: number;
}

export interface EngineState {
  storyId: string;
  storyVersion: string;
  currentNodeId: string;
  currentSceneId: SceneId;
  dread: number;
  bellCount: number;
  trust: Record<string, number>;
  flags: Record<string, FlagValue>;
  inventory: string[];
  evidence: string[];
  visitedNodeIds: string[];
  choiceHistory: ChoiceRecord[];
  endingId: string | null;
  startedAt: number;
  updatedAt: number;
}

export interface ResolvedChoice {
  choice: Choice;
  available: boolean;
  lockedReason?: string;
}

export interface StepResult {
  state: EngineState;
  node: StoryNode;
  effectsApplied: Effect[];
  transitionedScene: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ProgressSnapshot {
  visitedCount: number;
  totalNodes: number;
  percent: number;
  sceneOrder: number;
  totalScenes: number;
}
