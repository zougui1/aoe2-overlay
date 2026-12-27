import type { Civ } from "../../data/civs";
import type { GameMap } from "../../data/maps";
import { stageKeys } from "../../data/stages";
import { taskInfos } from "../../data/taskInfos";
import { Resource, resources } from "../../types";
import type { Draft, DraftStep } from "./types";

type Counts = {
  totals: Record<Resource, number>;
  vilPop: number;
};

export type StepCounts = Counts & {
  previous: Counts;
};

const initialCounts: Counts = {
  totals: { food: 0, wood: 0, gold: 0, stone: 0 },
  vilPop: 0,
};

/** Counts after a step: the typed ones, or the previous ones plus the new villagers. */
function addStepCounts({ totals, vilPop }: Counts, step: DraftStep): Counts {
  const vils = Number(step.vils);
  const gathered = step.taskIcon && taskInfos[step.taskIcon].resource;
  const newTotals = { ...totals };

  for (const resource of resources) {
    if (step.resources[resource]) {
      newTotals[resource] = Number(step.resources[resource]);
    } else if (resource === gathered) {
      newTotals[resource] += vils;
    }
  }

  return {
    totals: newTotals,
    vilPop: step.vilPop ? Number(step.vilPop) : vilPop + vils,
  };
}

function isPlayedWith(step: DraftStep, civ: Civ, map: GameMap): boolean {
  return (
    (step.civs.length === 0 || step.civs.includes(civ)) &&
    (step.maps.length === 0 || step.maps.includes(map))
  );
}

/**
 * Villager counts at each step, by step id. The same step can have different
 * counts depending on the civ, which defaults to the first one that plays it.
 */
export function getCounts(
  draft: Draft,
  playedCiv?: Civ,
): Map<string, StepCounts> {
  const steps = stageKeys.flatMap((stage) => draft.rows[stage]);
  const countsById = new Map<string, StepCounts>();

  steps.forEach((step, index) => {
    const civ = playedCiv ?? step.civs[0] ?? draft.civs[0];
    const map = step.maps[0] ?? draft.maps[0];

    const previous = steps
      .slice(0, index)
      .filter((other) => isPlayedWith(other, civ, map))
      .reduce(addStepCounts, initialCounts);

    countsById.set(step.id, { ...addStepCounts(previous, step), previous });
  });

  return countsById;
}
