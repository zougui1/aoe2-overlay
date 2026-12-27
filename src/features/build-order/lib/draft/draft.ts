import type { Civ } from "../../data/civs";
import { stageKeys } from "../../data/stages";
import { taskInfos } from "../../data/taskInfos";
import { resources } from "../../types";
import type { Draft, DraftStep } from "./types";

export function createEmptyStep(): DraftStep {
  return {
    id: crypto.randomUUID(),
    vils: "",
    note: "",
    resources: { food: "", wood: "", gold: "", stone: "" },
    vilPop: "",
    background: false,
    duration: "",
    overdueNote: "",
    civs: [],
    maps: [],
  };
}

export function createEmptyDraft(): Draft {
  return {
    title: "",
    tags: [],
    civs: [],
    maps: [],
    syncCivs: true,
    rows: {
      dark: [],
      researchingFeudal: [],
      feudal: [],
      researchingCastle: [],
      castle: [],
      researchingImperial: [],
      imperial: [],
    },
  };
}

/** Empty steps are ignored when saving. */
export function isStepEmpty(step: DraftStep): boolean {
  return (
    !step.taskIcon &&
    !step.note.trim() &&
    !step.vils &&
    !step.vilPop &&
    !step.overdueNote.trim() &&
    resources.every((resource) => !step.resources[resource])
  );
}

export function isDraftEmpty(draft: Draft): boolean {
  return (
    !draft.title.trim() &&
    draft.tags.length === 0 &&
    draft.civs.length === 0 &&
    draft.maps.length === 0 &&
    stageKeys.every((stage) => draft.rows[stage].every(isStepEmpty))
  );
}

export function suggestNote(step: DraftStep): string {
  if (!step.taskIcon) {
    return "";
  }

  const { target, note } = taskInfos[step.taskIcon];
  const vils = Number(step.vils);

  if (vils > 0 && target) {
    return `Send ${vils} villager${vils > 1 ? "s" : ""} to ${target}`;
  }

  return note ?? "";
}

export function getNote(step: DraftStep): string {
  return step.note.trim() || suggestNote(step);
}

/** The civs of the draft that play a step. */
export function getStepCivs(draft: Draft, step: DraftStep): Civ[] {
  if (step.civs.length === 0) {
    return draft.civs;
  }

  return draft.civs.filter((civ) => step.civs.includes(civ));
}
