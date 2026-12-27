type Modifiers = {
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
};

/** Uses the same order as the accelerators recorded in the settings. */
export function joinKeys(modifiers: Modifiers, key: string): string {
  const keys = [
    modifiers.ctrl && "Ctrl",
    modifiers.alt && "Alt",
    modifiers.shift && "Shift",
    modifiers.meta && "Super",
    key,
  ];

  return keys.filter(Boolean).join("+");
}
