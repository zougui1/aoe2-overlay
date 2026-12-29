import type { HotkeyBinding } from "@main/features/game-hotkeys/types";
import { Fragment } from "react";
import { Kbd } from "@/shared/components/Kbd";
import { getBindingLabels } from "../lib/keyLabels";

type Props = {
  /** Undefined when the hotkey isn't in the file. */
  bindings: HotkeyBinding[] | undefined;
};

export function HotkeyBindings({ bindings }: Props) {
  if (!bindings?.length) {
    return <span className="shrink-0 text-xs text-content/50">Not set</span>;
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap">
      {bindings.map((binding, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <span className="px-0.5 text-[10px] text-content/60">or</span>
          )}
          {getBindingLabels(binding).map((label) => (
            <Kbd key={label}>{label}</Kbd>
          ))}
        </Fragment>
      ))}
    </span>
  );
}
