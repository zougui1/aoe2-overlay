import { dismissTaskActions } from "@main/features/keybindings/keybindings";
import { AcceleratorKeys } from "@/features/keybindings/components/AcceleratorKeys";
import { useKeybindings } from "@/features/keybindings/hooks/useKeybindings";
import { useNow } from "../../hooks/useNow";
import { taskIcons } from "../../lib/icons";
import type { Task } from "../../types";

type Props = {
  tasks: Task[];
  taskStarts: Map<number, number>;
};

/** Game seconds per real second, at the default speed. */
const GAME_SPEED = 1.7;

export function TaskList({ tasks, taskStarts }: Props) {
  const keybindings = useKeybindings();
  const hasTimer = tasks.some((task) => task.duration !== undefined);
  const now = useNow(hasTimer);

  return (
    <ol className="text-outline flex w-60 flex-col gap-1 rounded-lg panel-background-fade px-2 py-1.5 ring-1 ring-content/10">
      {tasks.map((task, index) => (
        <TaskItem
          key={task.id}
          task={task}
          elapsed={now - (taskStarts.get(task.id) ?? now)}
          // Only the first tasks have a key to dismiss them.
          accelerator={
            index < dismissTaskActions.length
              ? keybindings[dismissTaskActions[index]]
              : undefined
          }
        />
      ))}
    </ol>
  );
}

type TaskItemProps = {
  task: Task;
  /** In milliseconds. */
  elapsed: number;
  accelerator: string | undefined;
};

function TaskItem({ task, elapsed, accelerator }: TaskItemProps) {
  const total =
    task.duration !== undefined
      ? (task.duration / GAME_SPEED) * 1000
      : undefined;
  const overdue = total !== undefined && elapsed >= total;
  const note = overdue ? (task.overdueNote ?? task.note) : task.note;

  return (
    <li
      className={`-mx-1 animate-[step-in_200ms_ease-out] rounded px-1 text-[13px] leading-tight text-content transition-colors ${overdue ? "text-outline bg-red-600/50 py-0.5 ring-1 ring-red-400 [--color-content:#fff] [--color-surface:#000]" : ""}`}
    >
      <div className="flex items-center gap-1.5">
        {accelerator !== undefined ? (
          <AcceleratorKeys accelerator={accelerator} compact />
        ) : (
          <span className="w-4 shrink-0" />
        )}
        {task.taskIcon && (
          <img
            src={taskIcons[task.taskIcon]}
            className="icon size-[18px] shrink-0 object-contain"
          />
        )}
        <span
          className={`min-w-0 flex-1 ${overdue ? "font-bold text-red-100" : ""}`}
        >
          {note}
        </span>
        {overdue && (
          <span className="flex size-4 shrink-0 animate-pulse items-center justify-center rounded-full bg-red-500 text-[11px] font-black text-shadow-none">
            !
          </span>
        )}
      </div>

      {total !== undefined && !overdue && (
        <TaskTimer total={total} remaining={total - elapsed} />
      )}
    </li>
  );
}

function TaskTimer({ total, remaining }: { total: number; remaining: number }) {
  return (
    <div className="mt-0.5 ml-5.5 flex items-center gap-1.5">
      <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-content/15">
        <div
          className="h-full bg-accent-strong"
          style={{ width: `${(remaining / total) * 100}%` }}
        />
      </div>
      <span className="text-[10px] font-semibold text-content/80 tabular-nums">
        {Math.ceil(remaining / 1000)}s
      </span>
    </div>
  );
}
