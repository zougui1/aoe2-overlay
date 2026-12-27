import { stageKeys } from "../data/stages";
import {
  BuildOrder,
  Resource,
  resources,
  Step,
  TableRow,
  Task,
  Variant,
} from "../types";
import { getDefaultVariant } from "./variants";

function isPlayed({ when }: TableRow, { civ, map }: Variant): boolean {
  if (when?.civ && (!civ || !when.civ.includes(civ))) {
    return false;
  }

  if (when?.map && (!map || !when.map.includes(map))) {
    return false;
  }

  return true;
}

function updateTotals(totals: Record<Resource, number>, row: TableRow) {
  for (const resource of resources) {
    const value = row.resources?.[resource];

    if (value !== undefined && !Number.isNaN(Number(value))) {
      totals[resource] = Number(value);
    }
  }
}

/**
 * Flattens the stages of a build order into the steps played with a variant.
 * Background rows become tasks of the step that follows them.
 */
export function getSteps(
  buildOrder: BuildOrder,
  variant: Variant = getDefaultVariant(buildOrder),
): Step[] {
  const steps: Step[] = [];
  const totals: Record<Resource, number> = {
    food: 0,
    wood: 0,
    gold: 0,
    stone: 0,
  };
  let previousTotals = { ...totals };
  let tasks: Task[] = [];
  let nextTaskId = 0;

  for (const stage of stageKeys) {
    const rows = buildOrder.rows[stage] ?? [];

    for (const row of rows) {
      if (!isPlayed(row, variant)) {
        continue;
      }

      updateTotals(totals, row);

      if (row.background) {
        tasks.push({ ...row, id: nextTaskId });
        nextTaskId += 1;
        continue;
      }

      const changed = resources.filter((resource) => {
        return totals[resource] !== previousTotals[resource];
      });

      steps.push({ ...row, stage, tasks, totals: { ...totals }, changed });
      previousTotals = { ...totals };
      tasks = [];
    }
  }

  // There's no step after the last tasks, so attach them to the final one.
  steps.at(-1)?.tasks.push(...tasks);

  return steps;
}
