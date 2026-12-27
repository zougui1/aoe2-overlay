import { useCallback, useEffect, useMemo, useState } from "react";
import type { Step, Task } from "../types";

type BackgroundTasks = {
  tasks: Task[];
  /** Timestamp of when each task came up, by task id. */
  taskStarts: Map<number, number>;
  dismissTask: (id: number) => void;
  resetTasks: () => void;
};

/** Keeps track of the background tasks of the steps reached so far. */
export function useBackgroundTasks(
  steps: Step[],
  stepIndex: number,
): BackgroundTasks {
  const [dismissed, setDismissed] = useState(new Set<number>());
  const [taskStarts, setTaskStarts] = useState(new Map<number, number>());

  const tasks = useMemo(() => {
    return steps
      .slice(0, stepIndex + 1)
      .flatMap((step) => step.tasks)
      .filter((task) => !dismissed.has(task.id));
  }, [steps, stepIndex, dismissed]);

  // Tasks keep their start time when going back to a previous step, so a misclick
  // doesn't restart them.
  useEffect(() => {
    const newTasks = tasks.filter((task) => !taskStarts.has(task.id));

    if (newTasks.length === 0) {
      return;
    }

    // The current time can't be read during render, so it has to be done here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTaskStarts((current) => {
      const next = new Map(current);

      for (const task of newTasks) {
        next.set(task.id, Date.now());
      }

      return next;
    });
  }, [tasks, taskStarts]);

  const dismissTask = useCallback((id: number) => {
    setDismissed((current) => new Set(current).add(id));
  }, []);

  const resetTasks = useCallback(() => {
    setDismissed(new Set());
    setTaskStarts(new Map());
  }, []);

  return { tasks, taskStarts, dismissTask, resetTasks };
}
