import { stageKeys } from "../../data/stages";
import { BuildOrder, resources, TableRow } from "../../types";
import { getCounts, StepCounts } from "./counts";
import {
  createEmptyDraft,
  createEmptyStep,
  getStepCivs,
  suggestNote,
} from "./draft";
import type { Draft, DraftStep } from "./types";

/** Build orders written by hand can have values like "-", which are left out. */
function toInputValue(value: number | string | undefined): string {
  const text = String(value ?? "").trim();

  return /^\d+$/.test(text) ? text : "";
}

function toStep(row: TableRow): DraftStep {
  const vils = toInputValue(row.vils);

  const step: DraftStep = {
    ...createEmptyStep(),
    taskIcon: row.taskIcon,
    vils: Number(vils) > 0 ? vils : "",
    background: row.background ?? false,
    duration: toInputValue(row.duration),
    overdueNote: row.overdueNote ?? "",
    civs: row.when?.civ ?? [],
    maps: row.when?.map ?? [],
  };

  const note = row.note ?? "";

  if (note.trim() !== suggestNote(step)) {
    step.note = note;
  }

  return step;
}

/** Fills in the counts of a step that differ from the ones the form works out. */
function fillCounts(
  step: DraftStep,
  row: TableRow,
  counts: StepCounts,
  hasVariants: boolean,
) {
  const { totals, vilPop, previous } = counts;

  for (const resource of resources) {
    const savedTotal = toInputValue(row.resources?.[resource]);
    const previousTotal = previous.totals[resource];
    const total = savedTotal ? Number(savedTotal) : previousTotal;

    // It doesn't change anything here, but it may for another civ or map.
    const isExplicit =
      hasVariants && savedTotal !== "" && total === previousTotal;

    if (total !== totals[resource] || isExplicit) {
      step.resources[resource] = String(total);
    }
  }

  const savedPop = toInputValue(row.vilPop);

  if (!step.background && savedPop && Number(savedPop) !== vilPop) {
    step.vilPop = savedPop;
  }
}

function hasSameContent(a: DraftStep, b: DraftStep): boolean {
  const getContent = (step: DraftStep) => {
    return JSON.stringify({ ...step, id: "", civs: [] });
  };

  return getContent(a) === getContent(b);
}

/** Merges back the steps that toBuildOrder split because of their counts. */
function mergeSplitSteps(draft: Draft, steps: DraftStep[]): DraftStep[] {
  const merged: DraftStep[] = [];

  for (const step of steps) {
    const civs = getStepCivs(draft, step);

    // Merging past another step of these civs would change their order.
    const lastSharedIndex = merged.findLastIndex((other) => {
      return getStepCivs(draft, other).some((civ) => civs.includes(civ));
    });

    const index = merged.findIndex((other, otherIndex) => {
      return otherIndex > lastSharedIndex && hasSameContent(other, step);
    });

    if (index === -1) {
      merged.push(step);
      continue;
    }

    const allCivs = [...getStepCivs(draft, merged[index]), ...civs];
    const isForEveryCiv = allCivs.length === draft.civs.length;

    merged[index] = {
      ...merged[index],
      civs: isForEveryCiv
        ? []
        : draft.civs.filter((civ) => allCivs.includes(civ)),
    };
  }

  return merged;
}

/**
 * Reverse of toBuildOrder. Values the form can work out are left empty so they
 * keep following the changes made to the other steps.
 */
export function toDraft(buildOrder: BuildOrder): Draft {
  const { civs = [], maps = [], tags = [], syncCivs = true } = buildOrder;
  const isGeneric = civs.every((civ) => civ === "generic");

  const draft: Draft = {
    ...createEmptyDraft(),
    title: buildOrder.title,
    tags,
    civs: isGeneric ? [] : civs,
    maps,
    syncCivs,
  };

  for (const stage of stageKeys) {
    draft.rows[stage] = (buildOrder.rows[stage] ?? []).map(toStep);
  }

  const hasVariants = stageKeys.some((stage) => {
    return draft.rows[stage].some((step) => {
      return step.civs.length > 0 || step.maps.length > 0;
    });
  });

  // Has to follow the order they're played in, each count depends on the previous
  // ones and has to be worked out again after every step.
  for (const stage of stageKeys) {
    const rows = buildOrder.rows[stage] ?? [];

    draft.rows[stage].forEach((step, index) => {
      const counts = getCounts(draft).get(step.id)!;

      fillCounts(step, rows[index], counts, hasVariants);

      // The landing time depends on the counts that were just filled in.
      const filledCounts = getCounts(draft).get(step.id)!;

      if (step.note.trim() === suggestNote(step, filledCounts)) {
        step.note = "";
      }
    });
  }

  if (draft.civs.length > 1) {
    for (const stage of stageKeys) {
      draft.rows[stage] = mergeSplitSteps(draft, draft.rows[stage]);
    }
  }

  return draft;
}
