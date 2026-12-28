import { KeyboardEvent, ReactNode, useRef, useState } from "react";
import { Civ, civs } from "../../data/civs";
import { GameMap, getMapLabel } from "../../data/maps";
import { countsVillagers, taskInfos } from "../../data/taskInfos";
import type { StepCounts } from "../../lib/draft/counts";
import { suggestNote } from "../../lib/draft/draft";
import type { DraftStep } from "../../lib/draft/types";
import { isStepInvalid } from "../../lib/draft/validation";
import { resourceIcons, taskIcons } from "../../lib/icons";
import { resources, TaskIcon } from "../../types";
import { NumberInput } from "./NumberInput";
import { TaskIconPicker } from "./TaskIconPicker";
import { VariantFilter } from "./VariantFilter";

type Props = {
  step: DraftStep;
  /** Position in the whole build order, starting from 1. */
  number: number;
  counts: StepCounts;
  /** The civs and maps the step can be restricted to. */
  civOptions: Civ[];
  mapOptions: GameMap[];
  /** Opens the icon picker right away. */
  isNew: boolean;
  showErrors: boolean;
  onChange: (changed: Partial<DraftStep>) => void;
  onRemove: () => void;
  /** Undefined when the step can't be moved further. */
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onAddNext: () => void;
};

const inputStyle =
  "rounded-md bg-black/40 px-2 py-1 text-[13px] ring-1 ring-white/15 outline-none placeholder:text-white/45 focus:ring-amber-300/50 aria-invalid:ring-red-400";

export function BuildOrderStepCard({
  step,
  number,
  counts,
  civOptions,
  mapOptions,
  isNew,
  showErrors,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
  onAddNext,
}: Props) {
  const [pickingIcon, setPickingIcon] = useState(isNew);
  const iconRef = useRef<HTMLButtonElement>(null);
  const vilsRef = useRef<HTMLInputElement>(null);

  const pickIcon = (taskIcon: TaskIcon | undefined) => {
    onChange({ taskIcon });
    setPickingIcon(false);
    vilsRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Lets the user chain steps without the mouse.
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      onAddNext();
    }
  };

  const iconLabel = step.taskIcon ? taskInfos[step.taskIcon].label : "none";

  return (
    <li
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-2 rounded-md bg-white/5 p-2 ring-1 ring-white/10"
    >
      <div className="flex items-center gap-2">
        <span className="w-5 shrink-0 text-right text-xs text-white/60 tabular-nums">
          {number}
        </span>
        <button
          ref={iconRef}
          onClick={() => setPickingIcon(!pickingIcon)}
          aria-haspopup="dialog"
          aria-expanded={pickingIcon}
          aria-label={`Icon: ${iconLabel}`}
          title="Change the icon"
          className={`flex size-8 shrink-0 items-center justify-center rounded-md ring-1 hover:bg-white/10 ${pickingIcon ? "ring-amber-300/50" : "ring-white/15"}`}
        >
          {step.taskIcon ? (
            <img
              src={taskIcons[step.taskIcon]}
              className="icon size-6 object-contain"
            />
          ) : (
            <span className="text-white/60">?</span>
          )}
        </button>
        <NumberInput
          ref={vilsRef}
          label={countsVillagers(step.taskIcon) ? "New villagers" : "New units"}
          prefix="+"
          placeholder="0"
          value={step.vils}
          onChange={(vils) => onChange({ vils })}
        />
        <input
          value={step.note}
          onChange={(event) => onChange({ note: event.target.value })}
          aria-label="Instruction"
          aria-invalid={showErrors && isStepInvalid(step)}
          placeholder={suggestNote(step, counts) || "What to do…"}
          className={`${inputStyle} min-w-0 flex-1`}
        />
        <div className="flex shrink-0">
          <IconButton label="Move up" onClick={onMoveUp}>
            <path d="M6 15l6-6 6 6" />
          </IconButton>
          <IconButton label="Move down" onClick={onMoveDown}>
            <path d="M6 9l6 6 6-6" />
          </IconButton>
          <IconButton label="Remove step" onClick={onRemove}>
            <path d="M6 6l12 12M18 6L6 18" />
          </IconButton>
        </div>
      </div>

      {pickingIcon && (
        <TaskIconPicker
          anchorRef={iconRef}
          selected={step.taskIcon}
          onPick={pickIcon}
          onClose={() => setPickingIcon(false)}
        />
      )}

      <div className="ml-7 flex flex-wrap items-center gap-2">
        {resources.map((resource) => (
          <NumberInput
            key={resource}
            label={`Total villagers on ${resource}`}
            icon={resourceIcons[resource]}
            placeholder={String(counts.totals[resource])}
            value={step.resources[resource]}
            onChange={(value) =>
              onChange({ resources: { ...step.resources, [resource]: value } })
            }
          />
        ))}
        {!step.background && (
          <NumberInput
            label="Total villagers"
            prefix="Pop"
            placeholder={String(counts.vilPop)}
            value={step.vilPop}
            onChange={(vilPop) => onChange({ vilPop })}
          />
        )}
        <label
          title="Goes in the task list next to the steps, without blocking them"
          className="ml-auto flex cursor-pointer items-center gap-1.5 text-xs text-white/80"
        >
          <input
            type="checkbox"
            checked={step.background}
            onChange={(event) => onChange({ background: event.target.checked })}
            className="accent-amber-400"
          />
          Background task
        </label>
      </div>

      {step.background && (
        <div className="ml-7 flex items-center gap-2 text-xs text-white/70">
          <span className="shrink-0">Overdue after</span>
          <NumberInput
            label="Game seconds before it's overdue"
            placeholder="–"
            value={step.duration}
            onChange={(duration) => onChange({ duration })}
          />
          <span className="shrink-0">game seconds</span>
          {Number(step.duration) > 0 && (
            <input
              value={step.overdueNote}
              onChange={(event) =>
                onChange({ overdueNote: event.target.value })
              }
              aria-label="Instruction once overdue"
              placeholder="Then show… (optional)"
              className={`${inputStyle} min-w-0 flex-1 text-white`}
            />
          )}
        </div>
      )}

      {civOptions.length > 1 && (
        <VariantFilter
          label="Civilizations"
          getName={(civ) => civs[civ]}
          options={civOptions}
          selected={step.civs}
          onChange={(civs) => onChange({ civs })}
        />
      )}
      {mapOptions.length > 1 && (
        <VariantFilter
          label="Maps"
          getName={getMapLabel}
          options={mapOptions}
          selected={step.maps}
          onChange={(maps) => onChange({ maps })}
        />
      )}
    </li>
  );
}

type IconButtonProps = {
  label: string;
  onClick?: () => void;
  children: ReactNode;
};

function IconButton({ label, onClick, children }: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      aria-label={label}
      title={label}
      className="rounded p-1 text-white/70 enabled:hover:bg-white/10 enabled:hover:text-white disabled:opacity-30"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        className="size-4"
      >
        {children}
      </svg>
    </button>
  );
}
