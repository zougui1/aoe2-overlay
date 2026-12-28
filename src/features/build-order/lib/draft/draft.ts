import type { Civ } from "../../data/civs";
import { stageKeys } from "../../data/stages";
import { taskInfos } from "../../data/taskInfos";
import { getAgeResearch } from "../../data/townCenter";
import { resources } from "../../types";
import type { Counts } from "./counts";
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

function formatTime(gameSeconds: number): string {
  const rounded = Math.round(gameSeconds);
  const seconds = String(rounded % 60).padStart(2, "0");

  return `${Math.floor(rounded / 60)}:${seconds}`;
}

/** With the counts of the step, the age researches also get their landing time. */
export function suggestNote(step: DraftStep, counts?: Counts): string {
  if (!step.taskIcon) {
    return "";
  }

  const { target, note, unit } = taskInfos[step.taskIcon];
  const vils = Number(step.vils);

  if (vils > 0 && target) {
    return `Send ${vils} villager${vils > 1 ? "s" : ""} to ${target}`;
  }

  if (vils > 0 && unit) {
    return `Make ${vils} ${vils > 1 ? unit.many : unit.one}`;
  }

  if (counts && getAgeResearch(step.taskIcon)) {
    return `${note} (perfect landing time: ${formatTime(counts.townCenterTime)})`;
  }

  return note ?? "";
}

export function getNote(step: DraftStep, counts?: Counts): string {
  return step.note.trim() || suggestNote(step, counts);
}

/** The civs of the draft that play a step. */
export function getStepCivs(draft: Draft, step: DraftStep): Civ[] {
  if (step.civs.length === 0) {
    return draft.civs;
  }

  return draft.civs.filter((civ) => step.civs.includes(civ));
}
