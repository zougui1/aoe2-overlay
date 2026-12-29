import type { BuildOrderLayout } from "@main/features/overlay/types";
import { AcceleratorKeys } from "@/features/keybindings/components/AcceleratorKeys";
import { useKeybindings } from "@/features/keybindings/hooks/useKeybindings";
import { useBuildOrderRects } from "../../hooks/useBuildOrderRects";
import { useOverviewMode } from "../../hooks/useOverviewMode";
import { stages } from "../../data/stages";
import { getStageIcon, resourceIcons, taskIcons } from "../../lib/icons";
import { resources, Step, Task } from "../../types";
import { TaskList } from "./TaskList";

type Props = {
  title: string;
  steps: Step[];
  stepIndex: number;
  tasks: Task[];
  taskStarts: Map<number, number>;
  layout: BuildOrderLayout;
};

export function BuildOrderOverlay({
  title,
  steps,
  stepIndex,
  tasks,
  taskStarts,
  layout,
}: Props) {
  const step = steps[stepIndex];
  const stage = stages[step.stage];
  const overviewPinned = useOverviewMode() === "pinned";
  const { contentRef, stepsRef, buttonRef } = useBuildOrderRects();
  const progress = ((stepIndex + 1) / steps.length) * 100;

  const alignment = layout.vertical === "top" ? "items-start" : "items-end";
  const direction = layout.horizontal === "left" ? "flex-row-reverse" : "";

  return (
    <div ref={contentRef} className={`flex gap-2 ${alignment} ${direction}`}>
      {tasks.length > 0 && <TaskList tasks={tasks} taskStarts={taskStarts} />}

      <section
        ref={stepsRef}
        className="text-outline w-90 rounded-lg panel-background-fade px-2.5 pt-1.5 pb-2 ring-1 ring-content/10"
      >
        <header className="flex items-center gap-1.5 text-[11px] leading-5">
          <img
            src={getStageIcon(step.stage)}
            className={`icon size-4 ${stage.researching ? "animate-pulse" : ""}`}
          />
          <span className="font-bold tracking-wider text-accent uppercase">
            {stage.label}
          </span>
          <span className="truncate text-content/90">· {title}</span>
          {/* Only the look of it, OverviewButtonWindow goes on top for the clicks. */}
          <span
            ref={buttonRef}
            className={`ml-auto shrink-0 rounded px-1.5 text-[10px] leading-4 font-semibold ring-1 ring-inset ${overviewPinned ? "bg-accent/25 text-accent-soft ring-accent/50" : "bg-content/10 text-content/90 ring-content/20"}`}
          >
            Overview
          </span>
          <span className="shrink-0 font-semibold text-content tabular-nums">
            {stepIndex + 1}
            <span className="text-content/70">/{steps.length}</span>
          </span>
        </header>

        <div className="mt-0.5 h-0.5 overflow-hidden rounded-full bg-content/15">
          <div
            className="h-full bg-accent-strong transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* The key restarts the animation on every step. */}
        <CurrentStep key={stepIndex} step={step} />
        <ResourceTotals step={step} />
        <NextStep step={steps[stepIndex + 1]} />
      </section>
    </div>
  );
}

function CurrentStep({ step }: { step: Step }) {
  const icon = step.taskIcon
    ? taskIcons[step.taskIcon]
    : getStageIcon(step.stage);

  return (
    <div className="mt-1.5 flex animate-[step-in_200ms_ease-out] items-center gap-2">
      <div className="relative shrink-0">
        <img src={icon} className="icon size-9 object-contain" />
        {typeof step.vils === "number" && (
          <span className="absolute -right-1 -bottom-1 rounded bg-accent-strong px-1 text-[10px] leading-3.5 font-bold text-on-accent text-shadow-none">
            +{step.vils}
          </span>
        )}
      </div>

      <p className="min-w-0 flex-1 text-[15px] leading-tight font-semibold text-content">
        {step.note}
      </p>

      {step.vilPop !== undefined && (
        <div className="shrink-0 text-center leading-none">
          <div className="text-lg font-bold text-accent-soft tabular-nums">
            {step.vilPop}
          </div>
          <div className="text-[9px] font-semibold tracking-wider text-content/80 uppercase">
            pop
          </div>
        </div>
      )}
    </div>
  );
}

function ResourceTotals({ step }: { step: Step }) {
  const hasVillagers = resources.some((resource) => step.totals[resource] > 0);

  if (!hasVillagers) {
    return null;
  }

  return (
    <div className="mt-1.5 flex gap-3 pl-11">
      {resources.map((resource) => {
        const changed = step.changed.includes(resource);

        return (
          <span
            key={resource}
            className={`flex items-center gap-1 text-[13px] font-bold tabular-nums ${changed ? "text-accent-soft" : "text-content/80"}`}
          >
            <img src={resourceIcons[resource]} className="icon size-3.5" />
            {step.totals[resource]}
          </span>
        );
      })}
    </div>
  );
}

function NextStep({ step }: { step: Step | undefined }) {
  const keybindings = useKeybindings();

  return (
    <div className="mt-1.5 flex items-center gap-1.5 border-t border-content/10 pt-1 text-xs text-content/95">
      {step ? (
        <>
          <span className="text-[10px] font-bold tracking-wider text-content/75 uppercase">
            Next
          </span>
          {step.taskIcon && (
            <img
              src={taskIcons[step.taskIcon]}
              className="icon size-4 object-contain"
            />
          )}
          <span className="truncate">{step.note}</span>
        </>
      ) : (
        <>
          Build complete ·{" "}
          <AcceleratorKeys accelerator={keybindings.togglePicker} /> to pick
          another
        </>
      )}
    </div>
  );
}
