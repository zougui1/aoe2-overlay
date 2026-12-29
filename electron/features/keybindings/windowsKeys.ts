import { createRequire } from "node:module";
import type { UiohookKeyboardEvent } from "uiohook-napi";
import { joinKeys } from "./joinKeys";

type Uiohook = typeof import("uiohook-napi");

const require = createRequire(import.meta.url);

/** Names of the keys in Electron's accelerators, by keycode. */
function getKeyNames({ UiohookKey }: Uiohook): Map<number, string> {
  const names = new Map<number, string>([
    [UiohookKey.NumpadAdd, "numadd"],
    [UiohookKey.NumpadSubtract, "numsub"],
    [UiohookKey.NumpadMultiply, "nummult"],
    [UiohookKey.NumpadDivide, "numdiv"],
    [UiohookKey.NumpadDecimal, "numdec"],
    [UiohookKey.Space, "Space"],
    [UiohookKey.Tab, "Tab"],
    [UiohookKey.Backspace, "Backspace"],
    [UiohookKey.Enter, "Return"],
    [UiohookKey.Escape, "Escape"],
    [UiohookKey.ArrowUp, "Up"],
    [UiohookKey.ArrowDown, "Down"],
    [UiohookKey.ArrowLeft, "Left"],
    [UiohookKey.ArrowRight, "Right"],
    [UiohookKey.Insert, "Insert"],
    [UiohookKey.Delete, "Delete"],
    [UiohookKey.Home, "Home"],
    [UiohookKey.End, "End"],
    [UiohookKey.PageUp, "PageUp"],
    [UiohookKey.PageDown, "PageDown"],
  ]);

  for (const [name, keycode] of Object.entries(UiohookKey)) {
    if (/^([A-Z]|\d|F\d+)$/.test(name)) {
      names.set(keycode, name);
    } else if (/^Numpad\d$/.test(name)) {
      names.set(keycode, `num${name.slice(-1)}`);
    }
  }

  return names;
}

/** Calls onKey with the accelerator of the pressed keys. */
export function listenToWindowsKeys(onKey: (accelerator: string) => void) {
  // Only loaded on Windows, a missing library would crash the app elsewhere.
  const uiohook: Uiohook = require("uiohook-napi");
  const { uIOhook } = uiohook;
  const keyNames = getKeyNames(uiohook);
  let heldKeycode: number | null = null;

  uIOhook.on("keydown", (event: UiohookKeyboardEvent) => {
    // Windows repeats the event for as long as the key is held.
    if (event.keycode === heldKeycode) {
      return;
    }

    heldKeycode = event.keycode;

    const key = keyNames.get(event.keycode);

    if (key) {
      const { ctrlKey, altKey, shiftKey, metaKey } = event;

      onKey(
        joinKeys(
          { ctrl: ctrlKey, alt: altKey, shift: shiftKey, meta: metaKey },
          key,
        ),
      );
    }
  });

  uIOhook.on("keyup", () => {
    heldKeycode = null;
  });

  uIOhook.start();

  return () => uIOhook.stop();
}
