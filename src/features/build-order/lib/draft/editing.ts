import type { Civ } from "../../data/civs";
import type { GameMap } from "../../data/maps";
import { Stage, stageKeys } from "../../data/stages";
import { getRequiredResearches } from "../../data/townCenter";
import { createEmptyStep, getStepCivs } from "./draft";
import type { Draft, DraftStep } from "./types";

// Steps are edited either from the tab of a civ or for every civ at once, in
// which case the civ is undefined. A step is shared between civs until it's
// changed for only some of them, the others then keep a copy of the original.

type ShownStep = {
  step: DraftStep;
  /** Index in the stage, including the steps that aren't shown. */
  index: number;
};

/** The civ whose steps are copied when a civ is added. */
function getBaseCiv(civs: Civ[], civ: Civ): Civ | undefined {
  const earlierCivs = civs.slice(0, civs.indexOf(civ));

  if (earlierCivs.includes("generic")) {
    return "generic";
  }

  return earlierCivs.at(-1);
}

/** The civs based on this one, directly or not. */
export function getFollowers(civs: Civ[], civ: Civ): Civ[] {
  function isFollower(other: Civ): boolean {
    const base = getBaseCiv(civs, other);

    if (base === undefined) {
      return false;
    }

    return base === civ || isFollower(base);
  }

  return civs.filter(isFollower);
}

export function getShownSteps(
  draft: Draft,
  stage: Stage,
  civ?: Civ,
): ShownStep[] {
  const steps = draft.rows[stage].map((step, index) => ({ step, index }));

  if (!civ) {
    return steps;
  }

  return steps.filter(({ step }) => getStepCivs(draft, step).includes(civ));
}

/** Whether a change made to a step from the tab of a civ applies to another one. */
function isAffected(
  draft: Draft,
  step: DraftStep,
  editedCiv: Civ | undefined,
  civ: Civ,
): boolean {
  if (!editedCiv || civ === editedCiv) {
    return true;
  }

  if (!draft.syncCivs) {
    return false;
  }

  return (
    step.addedFrom === editedCiv ||
    getFollowers(draft.civs, editedCiv).includes(civ)
  );
}

/** Splits a step between the civs a change applies to and the other ones. */
function splitStep(
  draft: Draft,
  step: DraftStep,
  editedCiv?: Civ,
): { changed: DraftStep; kept: DraftStep[] } {
  const affectedCivs: Civ[] = [];
  const keptCivs: Civ[] = [];

  for (const civ of getStepCivs(draft, step)) {
    if (isAffected(draft, step, editedCiv, civ)) {
      affectedCivs.push(civ);
    } else {
      keptCivs.push(civ);
    }
  }

  if (keptCivs.length === 0) {
    return { changed: step, kept: [] };
  }

  return {
    // This one keeps the id, so the input being typed in doesn't lose the focus.
    changed: { ...step, civs: affectedCivs },
    kept: [{ ...step, id: crypto.randomUUID(), civs: keptCivs }],
  };
}

function withStage(draft: Draft, stage: Stage, steps: DraftStep[]): Draft {
  return {
    ...draft,
    rows: { ...draft.rows, [stage]: steps },
  };
}

export function editStep(
  draft: Draft,
  stage: Stage,
  index: number,
  changes: Partial<DraftStep>,
  civ?: Civ,
): Draft {
  const steps = draft.rows[stage];
  const { changed, kept } = splitStep(draft, steps[index], civ);
  const edited = { ...changed, ...changes };

  return withStage(draft, stage, steps.toSpliced(index, 1, ...kept, edited));
}

export function removeStep(
  draft: Draft,
  stage: Stage,
  index: number,
  civ?: Civ,
): Draft {
  const steps = draft.rows[stage];
  const { kept } = splitStep(draft, steps[index], civ);

  return withStage(draft, stage, steps.toSpliced(index, 1, ...kept));
}

/**
 * Adds the age researches needed to get to a stage, at the end of the stage
 * before each of them, for the civs that don't have them yet.
 */
function addMissingResearches(
  draft: Draft,
  stage: Stage,
  addedStep: DraftStep,
): Draft {
  const steps = stageKeys.flatMap((key) => draft.rows[key]);
  let newDraft = draft;

  for (const research of getRequiredResearches(stage)) {
    const researchSteps = steps.filter((step) => {
      return step.taskIcon === research.icon;
    });

    // Without any civ in the draft, a single step is enough.
    const missingCivs = getStepCivs(draft, addedStep).filter((civ) => {
      return !researchSteps.some((step) => {
        return getStepCivs(draft, step).includes(civ);
      });
    });
    const isMissing =
      draft.civs.length > 0
        ? missingCivs.length > 0
        : researchSteps.length === 0;

    if (!isMissing) {
      continue;
    }

    const previousStage = stageKeys[stageKeys.indexOf(research.stage) - 1];
    const isForEveryCiv = missingCivs.length === draft.civs.length;

    newDraft = withStage(newDraft, previousStage, [
      ...newDraft.rows[previousStage],
      {
        ...createEmptyStep(),
        taskIcon: research.icon,
        addedFrom: addedStep.addedFrom,
        civs: isForEveryCiv ? [] : missingCivs,
      },
    ]);
  }

  return newDraft;
}

/** Without an index to add it after, the step goes at the end of the stage. */
export function addStep(
  draft: Draft,
  stage: Stage,
  after?: number,
  civ?: Civ,
): { draft: Draft; id: string } {
  const steps = draft.rows[stage];
  const step: DraftStep = {
    ...createEmptyStep(),
    addedFrom: civ,
    civs: civ && !draft.syncCivs ? [civ] : [],
  };

  // Insert it before the next step of the tab rather than right after the
  // previous one, which may be followed by the copies of other civs.
  const nextStep = getShownSteps(draft, stage, civ).find(({ index }) => {
    return after !== undefined && index > after;
  });
  const insertIndex = nextStep?.index ?? steps.length;

  const newDraft = withStage(
    draft,
    stage,
    steps.toSpliced(insertIndex, 0, step),
  );

  return {
    draft: addMissingResearches(newDraft, stage, step),
    id: step.id,
  };
}

function moveToNextStage(
  draft: Draft,
  stage: Stage,
  step: DraftStep,
  offset: 1 | -1,
): Draft | null {
  const nextStage = stageKeys[stageKeys.indexOf(stage) + offset];

  if (!nextStage) {
    return null;
  }

  const steps = draft.rows[nextStage];

  return withStage(
    draft,
    nextStage,
    offset === 1 ? [step, ...steps] : [...steps, step],
  );
}

/**
 * Moves a step up or down, to the neighbouring stage if it's at the edge of its
 * own. Returns null when it can't go any further.
 */
export function moveStep(
  draft: Draft,
  stage: Stage,
  index: number,
  offset: 1 | -1,
  civ?: Civ,
): Draft | null {
  const position = getShownSteps(draft, stage, civ).findIndex((shown) => {
    return shown.index === index;
  });

  const { changed, kept } = splitStep(draft, draft.rows[stage][index], civ);
  const draftWithoutStep = withStage(
    draft,
    stage,
    draft.rows[stage].toSpliced(index, 1, ...kept),
  );

  const remainingSteps = draftWithoutStep.rows[stage];
  const shownSteps = getShownSteps(draftWithoutStep, stage, civ);
  const passedStep = shownSteps[offset === 1 ? position : position - 1];

  if (!passedStep) {
    return moveToNextStage(draftWithoutStep, stage, changed, offset);
  }

  // Go all the way to the next shown step, to also pass the copies that other
  // civs have of the step.
  const insertIndex =
    offset === 1
      ? (shownSteps[position + 1]?.index ?? remainingSteps.length)
      : (shownSteps[position - 2]?.index ?? -1) + 1;

  return withStage(
    draftWithoutStep,
    stage,
    remainingSteps.toSpliced(insertIndex, 0, changed),
  );
}

/** Added civs get the steps of their base civ, steps without any civ left are removed. */
export function changeCivs(draft: Draft, civs: Civ[]): Draft {
  const keptCivs = draft.civs.filter((civ) => civs.includes(civ));
  const addedCivs = civs.filter((civ) => !keptCivs.includes(civ));

  function updateStep(step: DraftStep): DraftStep[] {
    // Already for every civ, including the added ones.
    if (step.civs.length === 0) {
      return [step];
    }

    const stepCivs = step.civs.filter((civ) => keptCivs.includes(civ));

    for (const civ of addedCivs) {
      const base = getBaseCiv([...keptCivs, ...addedCivs], civ);

      if (base && stepCivs.includes(base)) {
        stepCivs.push(civ);
      }
    }

    if (stepCivs.length === 0) {
      return [];
    }

    const isForEveryCiv = stepCivs.length === civs.length;

    return [{ ...step, civs: isForEveryCiv ? [] : stepCivs }];
  }

  const rows = { ...draft.rows };

  for (const stage of stageKeys) {
    rows[stage] = rows[stage].flatMap(updateStep);
  }

  return { ...draft, civs, rows };
}

export function changeMaps(draft: Draft, maps: GameMap[]): Draft {
  const rows = { ...draft.rows };

  // Steps can't stay restricted to a map that was removed.
  for (const stage of stageKeys) {
    rows[stage] = rows[stage].map((step) => ({
      ...step,
      maps:
        maps.length > 1 ? step.maps.filter((map) => maps.includes(map)) : [],
    }));
  }

  return { ...draft, maps, rows };
}
