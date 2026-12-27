import { stageKeys } from "../../data/stages";
import type { BuildOrder } from "../../types";
import { getSteps } from "../steps";
import { getNote, isStepEmpty } from "./draft";
import { toBuildOrder } from "./toBuildOrder";
import type { Draft, DraftStep } from "./types";

// The functions below return the error to show, or null when there's none.

export function isStepInvalid(step: DraftStep): boolean {
  return !isStepEmpty(step) && !getNote(step);
}

function normalizeTitle(title: string): string {
  return title.trim().toLowerCase();
}

/** Build orders are identified by their title. */
export function getDuplicateError(
  draft: Draft,
  existing: BuildOrder[],
): string | null {
  const duplicate = existing.find((buildOrder) => {
    return normalizeTitle(buildOrder.title) === normalizeTitle(draft.title);
  });

  if (!duplicate) {
    return null;
  }

  return `There's already a build order named "${duplicate.title}"`;
}

export function getTitleError(
  draft: Draft,
  existing: BuildOrder[],
): string | null {
  if (!draft.title.trim()) {
    return "Give the build order a name";
  }

  return getDuplicateError(draft, existing);
}

/** Every variant needs at least one step, the overlay always has to show one. */
function getPlayableError(draft: Draft): string | null {
  const buildOrder = toBuildOrder(draft);
  const civs = draft.civs.length > 0 ? draft.civs : [undefined];
  const maps = draft.maps.length > 0 ? draft.maps : [undefined];

  const isPlayable = civs.every((civ) => {
    return maps.every((map) => getSteps(buildOrder, { civ, map }).length > 0);
  });

  if (isPlayable) {
    return null;
  }

  if (civs.length > 1 || maps.length > 1) {
    return "Every civilization and map needs at least one step that isn't a background task";
  }

  return "Add at least one step that isn't a background task";
}

export function getDraftError(
  draft: Draft,
  existing: BuildOrder[],
): string | null {
  const titleError = getTitleError(draft, existing);

  if (titleError) {
    return titleError;
  }

  const hasInvalidStep = stageKeys.some((stage) => {
    return draft.rows[stage].some(isStepInvalid);
  });

  if (hasInvalidStep) {
    return "Some steps have no instruction";
  }

  return getPlayableError(draft);
}
