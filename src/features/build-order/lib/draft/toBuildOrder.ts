import type { Civ } from "../../data/civs";
import { stageKeys } from "../../data/stages";
import { BuildOrder, resources, TableRow } from "../../types";
import { getCounts, StepCounts } from "./counts";
import { getNote, getStepCivs, isStepEmpty } from "./draft";
import type { Draft, DraftStep } from "./types";

type RowVariant = {
  row: TableRow;
  civs: Civ[];
};

function toRow(step: DraftStep, counts: StepCounts): TableRow {
  const { totals, vilPop, previous } = counts;
  const row: TableRow = { note: getNote(step, counts) };

  if (step.taskIcon) {
    row.taskIcon = step.taskIcon;
  }

  if (Number(step.vils) > 0) {
    row.vils = Number(step.vils);
  }

  const changedResources = resources.filter((resource) => {
    return (
      step.resources[resource] || totals[resource] !== previous.totals[resource]
    );
  });

  if (changedResources.length > 0) {
    row.resources = Object.fromEntries(
      changedResources.map((resource) => [resource, totals[resource]]),
    );
  }

  if (step.background) {
    row.background = true;

    if (Number(step.duration) > 0) {
      row.duration = Number(step.duration);

      if (step.overdueNote.trim()) {
        row.overdueNote = step.overdueNote.trim();
      }
    }
  } else if (vilPop > 0) {
    row.vilPop = vilPop;
  }

  if (step.civs.length > 0 || step.maps.length > 0) {
    row.when = {
      ...(step.civs.length > 0 && { civ: step.civs }),
      ...(step.maps.length > 0 && { map: step.maps }),
    };
  }

  return row;
}

export function toBuildOrder(draft: Draft): BuildOrder {
  const defaultCounts = getCounts(draft);
  const countsByCiv = new Map(
    draft.civs.map((civ) => [civ, getCounts(draft, civ)]),
  );

  /** A step becomes several rows when its civs don't have the same counts. */
  function toRows(step: DraftStep): TableRow[] {
    const variants = new Map<string, RowVariant>();

    for (const civ of getStepCivs(draft, step)) {
      const counts = countsByCiv.get(civ) ?? defaultCounts;
      const row = toRow(step, counts.get(step.id)!);
      const key = JSON.stringify(row);
      const variant = variants.get(key);

      if (variant) {
        variant.civs.push(civ);
      } else {
        variants.set(key, { row, civs: [civ] });
      }
    }

    if (variants.size <= 1) {
      return [toRow(step, defaultCounts.get(step.id)!)];
    }

    return Array.from(variants.values(), ({ row, civs }) => {
      return { ...row, when: { ...row.when, civ: civs } };
    });
  }

  const buildOrder: BuildOrder = {
    title: draft.title.trim(),
    rows: {},
  };

  if (draft.tags.length > 0) {
    buildOrder.tags = draft.tags;
  }

  buildOrder.civs = draft.civs.length > 0 ? draft.civs : ["generic"];

  if (draft.maps.length > 0) {
    buildOrder.maps = draft.maps;
  }

  if (draft.civs.length > 1 && !draft.syncCivs) {
    buildOrder.syncCivs = false;
  }

  for (const stage of stageKeys) {
    const steps = draft.rows[stage].filter((step) => !isStepEmpty(step));

    if (steps.length > 0) {
      buildOrder.rows[stage] = steps.flatMap(toRows);
    }
  }

  return buildOrder;
}
