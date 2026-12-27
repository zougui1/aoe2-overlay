type PressedKey = {
  /** Name of the key in Electron's accelerators. */
  name: string;
  /** Whether the key is used to type or to navigate. */
  typing: boolean;
};

type KeyInput = Pick<
  KeyboardEvent,
  "code" | "key" | "ctrlKey" | "altKey" | "shiftKey" | "metaKey"
>;

type AcceleratorResult = { accelerator: string } | { error: string };

// The keys of the objects below are KeyboardEvent.code values.

const numpadKeys: Record<string, string> = {
  NumpadAdd: "numadd",
  NumpadSubtract: "numsub",
  NumpadMultiply: "nummult",
  NumpadDivide: "numdiv",
  NumpadDecimal: "numdec",
};

const typingKeys: Record<string, string> = {
  Space: "Space",
  Tab: "Tab",
  Backspace: "Backspace",
  Enter: "Return",
  ArrowUp: "Up",
  ArrowDown: "Down",
  ArrowLeft: "Left",
  ArrowRight: "Right",
};

const standaloneKeys = [
  "Insert",
  "Delete",
  "Home",
  "End",
  "PageUp",
  "PageDown",
];

const modifierKeys = ["Control", "Alt", "AltGraph", "Shift", "Meta"];

const keyLabels: Record<string, string> = {
  numadd: "Num +",
  numsub: "Num −",
  nummult: "Num *",
  numdiv: "Num /",
  numdec: "Num .",
  Return: "Enter",
  Up: "↑",
  Down: "↓",
  Left: "←",
  Right: "→",
  PageUp: "Page Up",
  PageDown: "Page Down",
};

function getPressedKey({ code, key }: KeyInput): PressedKey | null {
  if (numpadKeys[code]) {
    return { name: numpadKeys[code], typing: false };
  }

  if (/^Numpad\d$/.test(code)) {
    return { name: `num${code.slice(-1)}`, typing: false };
  }

  const isFunctionKey = /^F([1-9]|1\d|2[0-4])$/.test(code);

  if (isFunctionKey || standaloneKeys.includes(code)) {
    return { name: code, typing: false };
  }

  if (typingKeys[code]) {
    return { name: typingKeys[code], typing: true };
  }

  // Digits go by position because some layouts need Shift to type them. Letters
  // go by character because accelerators follow the keyboard layout.
  if (/^Digit\d$/.test(code)) {
    return { name: code.slice(-1), typing: true };
  }

  if (/^[a-z]$/i.test(key)) {
    return { name: key.toUpperCase(), typing: true };
  }

  return null;
}

/** Returns null while only modifiers are pressed. */
export function getAccelerator(event: KeyInput): AcceleratorResult | null {
  if (modifierKeys.includes(event.key)) {
    return null;
  }

  const pressedKey = getPressedKey(event);

  if (!pressedKey) {
    return { error: "This key isn't supported" };
  }

  const hasModifier = event.ctrlKey || event.altKey || event.metaKey;

  // Shortcuts are global, binding "A" alone would make it impossible to type.
  if (pressedKey.typing && !hasModifier) {
    return { error: "This key needs Ctrl, Alt or Super" };
  }

  // Keep the order fixed, accelerators are compared as strings.
  const keys = [
    event.ctrlKey && "Ctrl",
    event.altKey && "Alt",
    event.shiftKey && "Shift",
    event.metaKey && "Super",
    pressedKey.name,
  ];

  return { accelerator: keys.filter(Boolean).join("+") };
}

export function getKeyLabels(accelerator: string): string[] {
  return accelerator.split("+").map((key) => {
    return keyLabels[key] ?? key.replace(/^num(\d)$/, "Num $1");
  });
}
