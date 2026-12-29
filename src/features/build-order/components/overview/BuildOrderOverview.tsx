import { Fragment, Ref } from "react";
import { CloseIcon } from "@/shared/components/CloseIcon";
import { Kbd } from "@/shared/components/Kbd";
import { Stage, stages } from "../../data/stages";
import { getStageIcon, resourceIcons, taskIcons } from "../../lib/icons";
import type { Step, Task } from "../../types";

type Props = {
  title: string;
  steps: Step[];
  stepIndex: number;
  closeRef: Ref<HTMLSpanElement>;
};

const COLUMN_WIDTH = 300;
const COLUMN_GAP = 16;
const ROWS_PER_COLUMN = 14;
const MAX_COLUMNS = 4;

function getColumnCount(steps: Step[]): number {
  const taskCount = steps.reduce((count, { tasks }) => count + tasks.length, 0);
  const columns = Math.ceil((steps.length + taskCount) / ROWS_PER_COLUMN);

  return Math.max(1, Math.min(MAX_COLUMNS, columns));
}

export function BuildOrderOverview({
  title,
  steps,
  stepIndex,
  closeRef,
}: Props) {
  const columns = getColumnCount(steps);
  const width = columns * COLUMN_WIDTH + (columns - 1) * COLUMN_GAP;

  return (
    <section className="text-outline rounded-lg bg-black/80 px-2.5 pt-1.5 pb-2 ring-1 ring-white/10">
      <header
        className="flex items-center gap-2 border-b border-white/10 pb-1 text-[11px] leading-5"
        style={{ width }}
      >
        <h1 className="truncate font-semibold text-white">{title}</h1>
        <span className="ml-auto flex shrink-0 items-center gap-1 text-white/75">
          <Kbd>Esc</Kbd> to close
        </span>
        {/* Only the look of it, OverviewButtonWindow goes on top for the clicks. */}
        <span ref={closeRef} className="shrink-0 rounded p-1 text-white/80">
          <CloseIcon className="icon size-3.5" strokeWidth={2.5} />
        </span>
      </header>

      <div className="mt-1" style={{ width, columns, columnGap: COLUMN_GAP }}>
        {steps.map((step, index) => (
          <Fragment key={index}>
            {step.stage !== steps[index - 1]?.stage && (
              <StageHeading stage={step.stage} />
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

function StageHeading({ stage }: { stage: Stage }) {
  return (
    <h2 className="flex break-inside-avoid break-after-avoid items-center gap-1.5 pt-1 pb-0.5 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
      <img src={getStageIcon(stage)} className="icon size-3.5" />
      {stages[stage].label}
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
      className={`break-inside-avoid rounded px-1 py-0.5 text-xs leading-4 ${current ? "bg-amber-300/25 ring-1 ring-amber-300/60 ring-inset" : ""} ${done ? "opacity-55" : ""}`}
    >
      <div className="flex items-start gap-1.5">
        <img src={icon} className="icon size-4 shrink-0 object-contain" />
        <span className="w-5 shrink-0 font-bold text-amber-300 tabular-nums">
          {typeof step.vils === "number" && `+${step.vils}`}
        </span>
        <span className="min-w-0 flex-1 text-white">{step.note}</span>

        {/* Only what changes, every total on every row would be hard to read. */}
        {step.changed.map((resource) => (
          <span
            key={resource}
            className="flex shrink-0 items-center gap-0.5 font-semibold text-white/90 tabular-nums"
          >
            <img src={resourceIcons[resource]} className="icon size-3" />
            {step.totals[resource]}
          </span>
        ))}

        <span className="w-5 shrink-0 text-right font-bold text-amber-200 tabular-nums">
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
    <div className="ml-5.5 flex items-start gap-1.5 text-[11px] leading-4 text-white/75">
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
