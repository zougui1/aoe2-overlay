import { listenToWindowsKeys } from "./windowsKeys";
import { listenToX11Keys } from "./x11Keys";

// globalShortcut takes the keys for itself, the game would never receive them.
// This listens to the keyboard instead, which leaves the keys to the game.

const callbacks = new Map<string, () => void>();
let stop: (() => void) | null = null;

function handleKey(accelerator: string) {
  callbacks.get(accelerator)?.();
}

export async function startKeyListener() {
  try {
    if (process.platform === "linux") {
      stop = await listenToX11Keys(handleKey);
    } else if (process.platform === "win32") {
      stop = listenToWindowsKeys(handleKey);
    }

    // macOS would ask for the permission to monitor the keyboard.
  } catch (error) {
    console.error("Could not listen to the keyboard", error);
  }
}

export function stopKeyListener() {
  stop?.();
  stop = null;
}

export function isListening(): boolean {
  return stop !== null;
}

export function listenTo(accelerator: string, callback: () => void) {
  callbacks.set(accelerator, callback);
}

export function stopListeningTo(accelerator: string) {
  callbacks.delete(accelerator);
}
