import type { Civ } from "../../data/civs";
import { Stage, stages } from "../../data/stages";
import type { StepCounts } from "../../lib/draft/counts";
import {
  addStep,
  editStep,
  getShownSteps,
  moveStep,
  removeStep,
} from "../../lib/draft/editing";
import type { Draft } from "../../lib/draft/types";
import { getStageIcon } from "../../lib/icons";
import { BuildOrderStepCard } from "./BuildOrderStepCard";

type Props = {
  draft: Draft;
  stage: Stage;
  /** Only shows and edits the steps of this civ, or of all of them if undefined. */
  activeCiv: Civ | undefined;
  counts: Map<string, StepCounts>;
  /** Number of the first step. */
  firstNumber: number;
  newStepId: string | null;
  showErrors: boolean;
  onChange: (draft: Draft) => void;
  onStepAdded: (id: string) => void;
};

export function StageSteps({
  draft,
  stage,
  activeCiv,
  counts,
  firstNumber,
  newStepId,
  showErrors,
  onChange,
  onStepAdded,
}: Props) {
  const shownSteps = getShownSteps(draft, stage, activeCiv);

  const add = (after?: number) => {
    const added = addStep(draft, stage, after, activeCiv);

    onStepAdded(added.id);
    onChange(added.draft);
  };

  const getMoveHandler = (index: number, offset: 1 | -1) => {
    const moved = moveStep(draft, stage, index, offset, activeCiv);

    return moved ? () => onChange(moved) : undefined;
  };

  return (
    <section className="flex flex-col gap-1.5">
      <h4 className="flex items-center gap-1.5 text-[13px] font-semibold">
        <img src={getStageIcon(stage)} className="icon size-5" />
        {stages[stage].label}
      </h4>

      {shownSteps.length > 0 && (
        <ol className="flex flex-col gap-1.5">
          {shownSteps.map(({ step, index }, position) => (
            <BuildOrderStepCard
              key={step.id}
              step={step}
              number={firstNumber + position}
              counts={counts.get(step.id)!}
              civOptions={activeCiv ? [] : draft.civs}
              mapOptions={draft.maps}
              isNew={step.id === newStepId}
              showErrors={showErrors}
              onChange={(changes) => {
                onChange(editStep(draft, stage, index, changes, activeCiv));
              }}
              onRemove={() => {
                onChange(removeStep(draft, stage, index, activeCiv));
              }}
              onMoveUp={getMoveHandler(index, -1)}
              onMoveDown={getMoveHandler(index, 1)}
              onAddNext={() => add(index)}
            />
          ))}
        </ol>
      )}

      <button
        onClick={() => add()}
        aria-label={`Add a step to ${stages[stage].label}`}
        className="rounded-md border border-dashed border-white/20 py-1.5 text-xs text-white/70 hover:border-amber-300/40 hover:bg-amber-300/15 hover:text-white"
      >
        + Add step
      </button>
    </section>
  );
}
