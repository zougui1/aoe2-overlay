import { createRequire } from "node:module";
import type { X11Display, XInput } from "x11";
import { joinKeys } from "./joinKeys";

type X11 = typeof import("x11");

const require = createRequire(import.meta.url);

// Keysyms: https://www.x.org/releases/current/doc/xproto/x11protocol.html#keysym_encoding
const keyNames = new Map<number, string>([
  [0x0020, "Space"],
  [0xff08, "Backspace"],
  [0xff09, "Tab"],
  [0xff0d, "Return"],
  [0xff1b, "Escape"],
  [0xff50, "Home"],
  [0xff51, "Left"],
  [0xff52, "Up"],
  [0xff53, "Right"],
  [0xff54, "Down"],
  [0xff55, "PageUp"],
  [0xff56, "PageDown"],
  [0xff57, "End"],
  [0xff63, "Insert"],
  [0xffff, "Delete"],
  // The numpad without Num Lock, which is the first keysym of its keys.
  [0xff95, "num7"],
  [0xff96, "num4"],
  [0xff97, "num8"],
  [0xff98, "num6"],
  [0xff99, "num2"],
  [0xff9a, "num9"],
  [0xff9b, "num3"],
  [0xff9c, "num1"],
  [0xff9d, "num5"],
  [0xff9e, "num0"],
  [0xff9f, "numdec"],
  [0xffaa, "nummult"],
  [0xffab, "numadd"],
  [0xffad, "numsub"],
  [0xffae, "numdec"],
  [0xffaf, "numdiv"],
]);

for (let digit = 0; digit <= 9; digit++) {
  keyNames.set(0xffb0 + digit, `num${digit}`);
}

for (let number = 1; number <= 24; number++) {
  keyNames.set(0xffbe + number - 1, `F${number}`);
}

const FIRST_DIGIT_KEYCODE = 10;
const digitKeys = "1234567890";

const masks = { shift: 1, ctrl: 4, alt: 8, meta: 64 };

function getKeyName(
  keycode: number,
  keysyms: number[],
  layout: number,
): string | undefined {
  // Digits go by position because some layouts need Shift to type them.
  const digit = digitKeys[keycode - FIRST_DIGIT_KEYCODE];

  if (digit) {
    return digit;
  }

  // Every layout has two keysyms: without and with Shift.
  const keysym = keysyms[layout * 2] || keysyms[0];
  const isLetter = keysym >= 0x61 && keysym <= 0x7a;

  return isLetter
    ? String.fromCharCode(keysym).toUpperCase()
    : keyNames.get(keysym);
}

function connect(): Promise<X11Display> {
  const { createClient }: X11 = require("x11");

  return new Promise((resolve, reject) => {
    const client = createClient(
      { shm: false, disableBigRequests: true },
      (error, display) => (error ? reject(error) : resolve(display)),
    );

    client.on("error", (error) => {
      console.error("X11 error while listening to the keyboard", error);
    });
  });
}

function getXInput({ client }: X11Display): Promise<XInput> {
  return new Promise((resolve, reject) => {
    client.require("xinput", (error, xinput) => {
      if (error) {
        reject(error);
      } else {
        resolve(xinput);
      }
    });
  });
}

function getKeymap(display: X11Display): Promise<number[][]> {
  const { client, min_keycode, max_keycode } = display;

  return new Promise((resolve, reject) => {
    client.GetKeyboardMapping(
      min_keycode,
      max_keycode - min_keycode + 1,
      (error, keymap) => (error ? reject(error) : resolve(keymap)),
    );
  });
}

/** Calls onKey with the accelerator of the pressed keys. */
export async function listenToX11Keys(onKey: (accelerator: string) => void) {
  const display = await connect();
  const { client } = display;
  const { root } = display.screen[0];

  try {
    const xinput = await getXInput(display);
    let keymap = await getKeymap(display);

    client.on("event", async ({ name, detail: keycode }) => {
      if (name === "MappingNotify") {
        keymap = await getKeymap(display).catch(() => keymap);
        return;
      }

      if (name !== "XIRawKeyPress") {
        return;
      }

      // Raw events don't include the modifiers or the layout.
      client.QueryPointer(root, (error, pointer) => {
        const keysyms = keymap[keycode - display.min_keycode];

        if (error || !keysyms) {
          return;
        }

        const { keyMask } = pointer;
        const key = getKeyName(keycode, keysyms, (keyMask >> 13) & 3);

        if (!key) {
          return;
        }

        const modifiers = {
          ctrl: (keyMask & masks.ctrl) !== 0,
          alt: (keyMask & masks.alt) !== 0,
          shift: (keyMask & masks.shift) !== 0,
          meta: (keyMask & masks.meta) !== 0,
        };

        onKey(joinKeys(modifiers, key));
      });
    });

    xinput.XISelectEvents(root, {
      deviceId: xinput.AllMasterDevices,
      mask: ["RawKeyPress"],
    });
  } catch (error) {
    client.terminate();
    throw error;
  }

  return () => client.terminate();
}
