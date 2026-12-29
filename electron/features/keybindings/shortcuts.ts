import { getAccelerator } from "@/features/keybindings/lib/accelerators";
import { globalShortcut, Input } from "electron";
import { state } from "../../state";
import { broadcast, windows } from "../../windows";
import { applyOverviewKey } from "../build-order/overview";
import { setHidden } from "../overlay/interactivity";
import { saveKeybindings } from "../settings/settingsStore";
import {
  dismissTaskActions,
  KeybindingAction,
  keybindingActions,
  keybindingLabels,
  Keybindings,
} from "./keybindings";
import { isListening, listenTo, stopListeningTo } from "./keyListener";

const registeredAccelerators = new Map<KeybindingAction, string>();

function getTaskIndex(action: KeybindingAction): number {
  return dismissTaskActions.findIndex((taskAction) => taskAction === action);
}

/** Keys that would do nothing right now are left to the game. */
function isActive(action: KeybindingAction): boolean {
  if (state.keybindingsSuspended || state.repositioning) {
    return false;
  }

  if (state.hidden && action !== "toggleHidden") {
    return false;
  }

  switch (action) {
    case "toggleHidden":
      return state.overlays.buildOrders || state.overlays.hotkeys;

    case "nextStep":
    case "previousStep":
    case "togglePicker":
      return state.overlays.buildOrders;

    default:
      return getTaskIndex(action) < state.taskCount;
  }
}

function runAction(action: KeybindingAction) {
  const picker = windows.picker?.webContents;

  switch (action) {
    case "toggleHidden":
      setHidden(!state.hidden);
      applyKeybindings();
      break;

    case "nextStep":
      picker?.send("next-step");
      break;

    case "previousStep":
      picker?.send("previous-step");
      break;

    case "togglePicker":
      picker?.send("toggle-picker");
      break;

    default:
      picker?.send("dismiss-task", getTaskIndex(action));
  }
}

/** globalShortcut keeps the keys from the game, so it's only a fallback. */
function register(accelerator: string, callback: () => void): boolean {
  if (isListening()) {
    listenTo(accelerator, callback);
    return true;
  }

  try {
    return globalShortcut.register(accelerator, callback);
  } catch {
    // Invalid accelerators throw.
    return false;
  }
}

function unregister(accelerator: string) {
  if (isListening()) {
    stopListeningTo(accelerator);
  } else {
    globalShortcut.unregister(accelerator);
  }
}

/**
 * Whether the keys pressed in one of our windows trigger an action. They
 * shouldn't also be typed there, unlike in the game.
 */
export function isKeybindingInput(input: Input): boolean {
  const result = getAccelerator({
    code: input.code,
    key: input.key,
    ctrlKey: input.control,
    altKey: input.alt,
    shiftKey: input.shift,
    metaKey: input.meta,
  });

  if (!result || "error" in result) {
    return false;
  }

  return [...registeredAccelerators.values()].includes(result.accelerator);
}

export function applyKeybindings() {
  // Free the old keys first, they may have been reassigned to another action.
  for (const [action, accelerator] of registeredAccelerators) {
    const unchanged = state.keybindings[action] === accelerator;

    if (isActive(action) && unchanged) {
      continue;
    }

    unregister(accelerator);
    registeredAccelerators.delete(action);
  }

  for (const action of keybindingActions) {
    if (!isActive(action) || registeredAccelerators.has(action)) {
      continue;
    }

    const accelerator = state.keybindings[action];

    if (register(accelerator, () => runAction(action))) {
      registeredAccelerators.set(action, accelerator);
    } else {
      console.error(`Could not register ${accelerator} for ${action}`);
    }
  }
}

export function changeKeybindings(keybindings: Keybindings) {
  state.keybindings = keybindings;
  saveKeybindings(keybindings);
  applyKeybindings();
  broadcast("keybindings-changed", keybindings);
}

/** Returns an error message, or null on success. */
export function setKeybinding(
  action: KeybindingAction,
  accelerator: string,
): string | null {
  if (state.keybindings[action] === accelerator) {
    return null;
  }

  const usedBy = keybindingActions.find((other) => {
    return state.keybindings[other] === accelerator;
  });

  if (usedBy) {
    return `Already used by "${keybindingLabels[usedBy]}"`;
  }

  // The action may be inactive at the moment, so try the accelerator now rather
  // than failing once it's needed.
  if (!register(accelerator, () => {})) {
    return "Already used by another app";
  }

  unregister(accelerator);
  changeKeybindings({ ...state.keybindings, [action]: accelerator });

  return null;
}

export function setKeybindingsSuspended(suspended: boolean) {
  state.keybindingsSuspended = suspended;
  applyKeybindings();
  applyOverviewKey();
}

export function setTaskCount(count: number) {
  state.taskCount = count;
  applyKeybindings();
}
