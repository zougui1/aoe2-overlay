import type { OverviewColumns } from "@main/features/overlay/types";
import { Fragment, Ref } from "react";
import { CloseIcon } from "@/shared/components/CloseIcon";
import { Stage, stages } from "../../data/stages";
import { getStageIcon, resourceIcons, taskIcons } from "../../lib/icons";
import type { Step, Task } from "../../types";

type Props = {
  title: string;
  steps: Step[];
  stepIndex: number;
  columns: OverviewColumns;
  /** The preview shown on hover can't be closed. */
  closable: boolean;
  closeRef: Ref<HTMLSpanElement>;
};

/** Width of each column, by number of columns. */
const COLUMN_WIDTHS: Record<OverviewColumns, number> = { 1: 375, 2: 300 };
const COLUMN_GAP = 16;

export function BuildOrderOverview({
  title,
  steps,
  stepIndex,
  columns,
  closable,
  closeRef,
}: Props) {
  const width = columns * COLUMN_WIDTHS[columns] + (columns - 1) * COLUMN_GAP;

  return (
    <section className="text-outline rounded-lg panel-background px-2.5 pt-1.5 pb-2 ring-1 ring-content/10">
      <header
        className="flex items-center gap-2 border-b border-content/10 pb-1 text-[11px] leading-5"
        style={{ width }}
      >
        <h1 className="truncate font-semibold text-content">{title}</h1>
        {/* Only the look of it, OverviewButtonWindow goes on top for the clicks. */}
        <span
          ref={closeRef}
          className={`ml-auto shrink-0 rounded p-1 text-content/80 ${closable ? "" : "invisible"}`}
        >
          <CloseIcon className="icon size-3.5" strokeWidth={2.5} />
        </span>
      </header>

      <div className="mt-1" style={{ width, columns, columnGap: COLUMN_GAP }}>
        {steps.map((step, index) => (
          <Fragment key={index}>
            {step.stage !== steps[index - 1]?.stage && (
              <StageHeading stage={step.stage} showPopIcon={index === 0} />
            )}
            <StepRow
              step={step}
              current={index === stepIndex}
              done={index < stepIndex}
            />
          </Fragment>
        ))}
      </div>
    </section>
  );
}

type StageHeadingProps = {
  stage: Stage;
  /** Tells what the numbers on the right of the steps are. */
  showPopIcon: boolean;
};

function StageHeading({ stage, showPopIcon }: StageHeadingProps) {
  return (
    <h2 className="flex break-inside-avoid break-after-avoid items-center gap-1.5 pt-1 pb-0.5 text-[10px] font-bold tracking-wider text-accent uppercase">
      <img src={getStageIcon(stage)} className="icon size-3.5" />
      {stages[stage].label}
      {showPopIcon && (
        <img
          src={taskIcons.VILLAGER}
          alt="Villager population"
          className="icon mr-1 ml-auto size-4 object-contain"
        />
      )}
    </h2>
  );
}

type StepRowProps = {
  step: Step;
  current: boolean;
  done: boolean;
};

function StepRow({ step, current, done }: StepRowProps) {
  const icon = step.taskIcon
    ? taskIcons[step.taskIcon]
    : getStageIcon(step.stage);

  return (
    <div
      className={`break-inside-avoid rounded px-1 py-0.5 text-xs leading-4 ${current ? "bg-accent/25 ring-1 ring-accent/60 ring-inset" : ""} ${done ? "opacity-55" : ""}`}
    >
      <div className="flex items-start gap-1.5">
        <img src={icon} className="icon size-4 shrink-0 object-contain" />
        <span className="w-5 shrink-0 font-bold text-accent tabular-nums">
          {typeof step.vils === "number" && `+${step.vils}`}
        </span>
        <span className="min-w-0 flex-1 text-content">{step.note}</span>

        {/* Only what changes, every total on every row would be hard to read. */}
        {step.changed.map((resource) => (
          <span
            key={resource}
            className="flex shrink-0 items-center gap-0.5 font-semibold text-content/90 tabular-nums"
          >
            <img src={resourceIcons[resource]} className="icon size-3" />
            {step.totals[resource]}
          </span>
        ))}

        <span className="w-5 shrink-0 text-right font-bold text-accent-soft tabular-nums">
          {step.vilPop}
        </span>
      </div>

      {step.tasks.map((task) => (
        <TaskRow key={task.id} task={task} />
      ))}
    </div>
  );
}

function TaskRow({ task }: { task: Task }) {
  return (
    <div className="ml-5.5 flex items-start gap-1.5 text-[11px] leading-4 text-content/75">
      {task.taskIcon ? (
        <img
          src={taskIcons[task.taskIcon]}
          className="icon size-3.5 shrink-0 object-contain"
        />
      ) : (
        <span className="w-3.5 shrink-0 text-center">•</span>
      )}
      <span className="min-w-0 flex-1">{task.note}</span>
    </div>
  );
}
