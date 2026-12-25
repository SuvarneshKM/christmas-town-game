import type {
  Condition,
  Effect,
  EngineState,
  ProgressSnapshot,
  ResolvedChoice,
  StepResult,
  StoryManifest,
  StoryNode,
  ValidationResult,
} from "./types";

const MIN_DREAD = 0;
const MAX_DREAD = 100;
const MIN_TRUST = 0;
const MAX_TRUST = 100;
const MIN_BELL = 0;
const MAX_BELL = 13;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function appendUnique(list: string[], value: string): string[] {
  return list.includes(value) ? list : [...list, value];
}

export function getNode(manifest: StoryManifest, nodeId: string): StoryNode {
  const node = manifest.nodes[nodeId];
  if (!node) {
    throw new Error(`SceneForge: unknown node "${nodeId}"`);
  }
  return node;
}

export function getCurrentNode(
  manifest: StoryManifest,
  state: EngineState,
): StoryNode {
  return getNode(manifest, state.currentNodeId);
}

export function getTrust(state: EngineState, characterId: string): number {
  return state.trust?.[characterId] ?? 50;
}

export function evaluateCondition(
  state: EngineState,
  condition: Condition,
): boolean {
  switch (condition.type) {
    case "has_item":
      return state.inventory.includes(condition.itemId);
    case "has_evidence":
      return state.evidence.includes(condition.evidenceId);
    case "min_evidence_count":
      return state.evidence.length >= condition.value;
    case "flag_equals":
      return state.flags[condition.key] === condition.value;
    case "flag_exists":
      return Object.prototype.hasOwnProperty.call(state.flags, condition.key);
    case "dread_at_least":
      return state.dread >= condition.value;
    case "trust_at_least":
      return getTrust(state, condition.characterId) >= condition.value;
    case "bell_count_at_least":
      return (state.bellCount ?? 0) >= condition.value;
    case "bell_count_below":
      return (state.bellCount ?? 0) < condition.value;
    case "not":
      return !evaluateCondition(state, condition.condition);
    case "all":
      return condition.conditions.every((c) => evaluateCondition(state, c));
    case "any":
      return condition.conditions.some((c) => evaluateCondition(state, c));
  }
}

export function areConditionsMet(
  state: EngineState,
  conditions?: Condition[],
): boolean {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((condition) => evaluateCondition(state, condition));
}

export function applyEffects(
  state: EngineState,
  effects?: Effect[],
): EngineState {
  if (!effects || effects.length === 0) return state;

  const next: EngineState = {
    ...state,
    trust: { ...(state.trust ?? {}) },
    bellCount: state.bellCount ?? 0,
    flags: { ...state.flags },
    inventory: [...state.inventory],
    evidence: [...state.evidence],
  };

  for (const effect of effects) {
    switch (effect.type) {
      case "add_item":
        next.inventory = appendUnique(next.inventory, effect.itemId);
        break;
      case "remove_item":
        next.inventory = next.inventory.filter((id) => id !== effect.itemId);
        break;
      case "add_evidence":
        next.evidence = appendUnique(next.evidence, effect.evidenceId);
        break;
      case "set_flag":
        next.flags[effect.key] = effect.value;
        break;
      case "increment_flag": {
        const current = next.flags[effect.key];
        const base = typeof current === "number" ? current : 0;
        next.flags[effect.key] = base + (effect.by ?? 1);
        break;
      }
      case "adjust_dread":
        next.dread = clamp(next.dread + effect.delta, MIN_DREAD, MAX_DREAD);
        break;
      case "adjust_trust": {
        const current = getTrust(next, effect.characterId);
        next.trust[effect.characterId] = clamp(
          current + effect.delta,
          MIN_TRUST,
          MAX_TRUST,
        );
        break;
      }
      case "ring_bell":
        next.bellCount = clamp(
          next.bellCount + (effect.by ?? 1),
          MIN_BELL,
          MAX_BELL,
        );
        break;
      case "set_bell_count":
        next.bellCount = clamp(effect.value, MIN_BELL, MAX_BELL);
        break;
      case "set_ending":
        next.endingId = effect.endingId;
        break;
    }
  }

  return next;
}

export function createInitialState(
  manifest: StoryManifest,
  now = Date.now(),
): EngineState {
  const startNode = getNode(manifest, manifest.startNodeId);
  const initialTrust: Record<string, number> = {};
  if (manifest.characters) {
    for (const meta of Object.values(manifest.characters)) {
      initialTrust[meta.id] = clamp(meta.initialTrust, MIN_TRUST, MAX_TRUST);
    }
  }

  const baseState: EngineState = {
    storyId: manifest.id,
    storyVersion: manifest.version,
    currentNodeId: startNode.id,
    currentSceneId: startNode.sceneId,
    dread: 12,
    bellCount: 0,
    trust: initialTrust,
    flags: {},
    inventory: [],
    evidence: [],
    visitedNodeIds: [startNode.id],
    choiceHistory: [],
    endingId: startNode.isEnding ? (startNode.endingId ?? startNode.id) : null,
    startedAt: now,
    updatedAt: now,
  };

  return applyEffects(baseState, startNode.onEnterEffects);
}

export function getAvailableChoices(
  manifest: StoryManifest,
  state: EngineState,
): ResolvedChoice[] {
  const node = getCurrentNode(manifest, state);
  const resolved: ResolvedChoice[] = [];

  for (const choice of node.choices) {
    const available = areConditionsMet(state, choice.conditions);
    if (!available && choice.hideWhenUnavailable) {
      continue;
    }
    resolved.push({
      choice,
      available,
      lockedReason: available ? undefined : choice.lockedReason,
    });
  }

  return resolved;
}

export function applyChoice(
  manifest: StoryManifest,
  state: EngineState,
  choiceId: string,
  now = Date.now(),
): StepResult {
  const currentNode = getCurrentNode(manifest, state);
  if (currentNode.isEnding) {
    throw new Error(
      `SceneForge: cannot apply choice "${choiceId}" on ending node "${currentNode.id}"`,
    );
  }

  const choice = currentNode.choices.find((c) => c.id === choiceId);
  if (!choice) {
    throw new Error(
      `SceneForge: choice "${choiceId}" not found on node "${currentNode.id}"`,
    );
  }

  if (!areConditionsMet(state, choice.conditions)) {
    throw new Error(
      `SceneForge: choice "${choiceId}" is locked on node "${currentNode.id}"`,
    );
  }

  const targetNode = getNode(manifest, choice.nextNodeId);
  const transitionedScene = targetNode.sceneId !== currentNode.sceneId;

  const afterChoiceEffects = applyEffects(
    {
      ...state,
      choiceHistory: [
        ...state.choiceHistory,
        {
          nodeId: currentNode.id,
          sceneId: currentNode.sceneId,
          choiceId: choice.id,
          label: choice.label,
          timestamp: now,
        },
      ],
    },
    choice.effects,
  );

  const afterMove: EngineState = {
    ...afterChoiceEffects,
    currentNodeId: targetNode.id,
    currentSceneId: targetNode.sceneId,
    visitedNodeIds: appendUnique(
      afterChoiceEffects.visitedNodeIds,
      targetNode.id,
    ),
    endingId: targetNode.isEnding
      ? (targetNode.endingId ?? targetNode.id)
      : afterChoiceEffects.endingId,
    updatedAt: now,
  };

  const finalState = applyEffects(afterMove, targetNode.onEnterEffects);
  const effectsApplied = [
    ...(choice.effects ?? []),
    ...(targetNode.onEnterEffects ?? []),
  ];

  return {
    state: finalState,
    node: targetNode,
    effectsApplied,
    transitionedScene,
  };
}

function collectConditionItemRefs(
  condition: Condition,
  items: Set<string>,
  evidence: Set<string>,
): void {
  switch (condition.type) {
    case "has_item":
      items.add(condition.itemId);
      break;
    case "has_evidence":
      evidence.add(condition.evidenceId);
      break;
    case "not":
      collectConditionItemRefs(condition.condition, items, evidence);
      break;
    case "all":
    case "any":
      for (const child of condition.conditions) {
        collectConditionItemRefs(child, items, evidence);
      }
      break;
    default:
      break;
  }
}

export function validateManifest(manifest: StoryManifest): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!manifest.nodes[manifest.startNodeId]) {
    errors.push(`Start node "${manifest.startNodeId}" does not exist.`);
  }

  const reachable = new Set<string>();
  const queue: string[] = manifest.nodes[manifest.startNodeId]
    ? [manifest.startNodeId]
    : [];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (reachable.has(currentId)) continue;
    reachable.add(currentId);
    const node = manifest.nodes[currentId];
    if (!node) continue;
    for (const choice of node.choices) {
      if (manifest.nodes[choice.nextNodeId] && !reachable.has(choice.nextNodeId)) {
        queue.push(choice.nextNodeId);
      }
    }
  }

  const endingNodes: string[] = [];

  for (const node of Object.values(manifest.nodes)) {
    if (!manifest.scenes[node.sceneId]) {
      errors.push(`Node "${node.id}" references unknown scene "${node.sceneId}".`);
    }

    for (const line of node.lines) {
      if (!manifest.speakers[line.speaker]) {
        errors.push(
          `Line "${line.id}" in node "${node.id}" references unknown speaker "${line.speaker}".`,
        );
      }
    }

    if (node.isEnding) {
      endingNodes.push(node.id);
    } else if (node.choices.length === 0) {
      warnings.push(`Non-ending node "${node.id}" has no outgoing choices.`);
    }

    const allEffects = [...(node.onEnterEffects ?? [])];
    for (const choice of node.choices) {
      if (!manifest.nodes[choice.nextNodeId]) {
        errors.push(
          `Choice "${choice.id}" in node "${node.id}" targets missing node "${choice.nextNodeId}".`,
        );
      }

      if (choice.conditions) {
        const itemRefs = new Set<string>();
        const evRefs = new Set<string>();
        for (const cond of choice.conditions) {
          collectConditionItemRefs(cond, itemRefs, evRefs);
        }
        for (const itemId of itemRefs) {
          if (!manifest.items[itemId]) {
            errors.push(
              `Choice "${choice.id}" checks unknown item "${itemId}".`,
            );
          }
        }
        for (const evId of evRefs) {
          if (!manifest.items[evId]) {
            errors.push(
              `Choice "${choice.id}" checks unknown evidence "${evId}".`,
            );
          }
        }
      }

      if (choice.effects) {
        allEffects.push(...choice.effects);
      }
    }

    for (const effect of allEffects) {
      if (
        (effect.type === "add_item" || effect.type === "remove_item") &&
        !manifest.items[effect.itemId]
      ) {
        errors.push(
          `Node "${node.id}" effect references unknown item "${effect.itemId}".`,
        );
      }
      if (
        effect.type === "add_evidence" &&
        !manifest.items[effect.evidenceId]
      ) {
        errors.push(
          `Node "${node.id}" effect references unknown evidence "${effect.evidenceId}".`,
        );
      }
    }

    if (!reachable.has(node.id)) {
      warnings.push(`Node "${node.id}" is unreachable from "${manifest.startNodeId}".`);
    }
  }

  if (endingNodes.length === 0) {
    warnings.push("Manifest contains no ending nodes.");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function getProgress(
  manifest: StoryManifest,
  state: EngineState,
): ProgressSnapshot {
  const totalNodes = Object.keys(manifest.nodes).length;
  const scene = manifest.scenes[state.currentSceneId];
  const totalScenes = Object.keys(manifest.scenes).length;
  const visitedCount = state.visitedNodeIds.length;
  const percent =
    totalNodes === 0 ? 0 : Math.min(100, Math.round((visitedCount / totalNodes) * 100));

  return {
    visitedCount,
    totalNodes,
    percent,
    sceneOrder: scene?.order ?? 1,
    totalScenes,
  };
}
