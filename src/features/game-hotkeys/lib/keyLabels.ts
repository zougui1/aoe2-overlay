import type { HotkeyBinding } from "@main/features/game-hotkeys/types";

// The file doesn't say which keyboard layout is used, so the punctuation follows
// the US one.
const keyLabels: Record<number, string> = {
  8: "Backspace",
  9: "Tab",
  12: "Clear",
  13: "Enter",
  16: "Shift",
  17: "Ctrl",
  18: "Alt",
  19: "Pause",
  20: "Caps Lock",
  27: "Esc",
  32: "Space",
  33: "Page Up",
  34: "Page Down",
  35: "End",
  36: "Home",
  37: "←",
  38: "↑",
  39: "→",
  40: "↓",
  44: "Print Screen",
  45: "Insert",
  46: "Delete",
  91: "Left Super",
  92: "Right Super",
  93: "Menu",
  106: "Num *",
  107: "Num +",
  108: "Num ,",
  109: "Num −",
  110: "Num .",
  111: "Num /",
  144: "Num Lock",
  145: "Scroll Lock",
  160: "Left Shift",
  161: "Right Shift",
  162: "Left Ctrl",
  163: "Right Ctrl",
  164: "Left Alt",
  165: "Right Alt",
  166: "Browser Back",
  167: "Browser Forward",
  173: "Mute",
  174: "Volume Down",
  175: "Volume Up",
  176: "Next Track",
  177: "Previous Track",
  178: "Stop Media",
  179: "Play / Pause",
  186: ";",
  187: "=",
  188: ",",
  189: "-",
  190: ".",
  191: "/",
  192: "`",
  219: "[",
  220: "\\",
  221: "]",
  222: "'",
  226: "<",

  // Not virtual-key codes, these are specific to the game.
  251: "Mouse 5",
  252: "Mouse 4",
  253: "Middle Click",
  254: "Wheel ↓",
  255: "Wheel ↑",
};

function isBetween(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

function getKeyLabel(keyCode: number): string {
  const isDigit = isBetween(keyCode, 48, 57);
  const isLetter = isBetween(keyCode, 65, 90);

  if (isDigit || isLetter) {
    return String.fromCharCode(keyCode);
  }

  if (isBetween(keyCode, 96, 105)) {
    return `Num ${keyCode - 96}`;
  }

  if (isBetween(keyCode, 112, 135)) {
    return `F${keyCode - 111}`;
  }

  return keyLabels[keyCode] ?? `Key ${keyCode}`;
}

export function getBindingLabels(binding: HotkeyBinding): string[] {
  const labels: string[] = [];

  if (binding.ctrl) {
    labels.push("Ctrl");
  }

  if (binding.alt) {
    labels.push("Alt");
  }

  if (binding.shift) {
    labels.push("Shift");
  }

  labels.push(getKeyLabel(binding.keyCode));

  return labels;
}
