import {
  KeybindingAction,
  keybindingLabels,
} from "@main/features/keybindings/keybindings";
import { AcceleratorKeys } from "./AcceleratorKeys";

type Props = {
  action: KeybindingAction;
  accelerator: string;
  recording: boolean;
  error: string | null;
  onClick: () => void;
};

export function KeybindingRow({
  action,
  accelerator,
  recording,
  error,
  onClick,
}: Props) {
  return (
    <li>
      <button
        onClick={onClick}
        className={`flex w-full items-center justify-between gap-4 rounded-md px-2 py-1.5 text-left transition ${
          recording
            ? "bg-amber-300/15 ring-1 ring-amber-300/40 ring-inset"
            : "hover:bg-white/5"
        }`}
      >
        <span className="text-[13px] font-semibold">
          {keybindingLabels[action]}
        </span>
        {recording ? (
          <span
            role="status"
            className={`text-xs ${error ? "text-red-300" : "text-amber-200"}`}
          >
            {error ?? "Press the new keys…"}
          </span>
        ) : (
          <span className="[&_kbd]:px-1.5 [&_kbd]:text-xs">
            <AcceleratorKeys accelerator={accelerator} />
          </span>
        )}
      </button>
    </li>
  );
}
