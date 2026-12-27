// The renderer imports this file too, so it can't depend on electron.

export const dismissTaskActions = [
  "dismissTask1",
  "dismissTask2",
  "dismissTask3",
  "dismissTask4",
  "dismissTask5",
  "dismissTask6",
  "dismissTask7",
  "dismissTask8",
  "dismissTask9",
] as const;

export const keybindingActions = [
  "toggleHidden",
  "nextStep",
  "previousStep",
  "togglePicker",
  ...dismissTaskActions,
] as const;

export type KeybindingAction = (typeof keybindingActions)[number];

/** Electron accelerators, by action. */
export type Keybindings = Record<KeybindingAction, string>;

export const defaultKeybindings: Keybindings = {
  toggleHidden: "numdiv",
  nextStep: "numadd",
  previousStep: "numsub",
  togglePicker: "nummult",
  dismissTask1: "num1",
  dismissTask2: "num2",
  dismissTask3: "num3",
  dismissTask4: "num4",
  dismissTask5: "num5",
  dismissTask6: "num6",
  dismissTask7: "num7",
  dismissTask8: "num8",
  dismissTask9: "num9",
};

export const keybindingLabels: Record<KeybindingAction, string> = {
  toggleHidden: "Hide / show the overlays",
  nextStep: "Next step",
  previousStep: "Previous step",
  togglePicker: "Open / close the build order picker",
  dismissTask1: "Dismiss task 1",
  dismissTask2: "Dismiss task 2",
  dismissTask3: "Dismiss task 3",
  dismissTask4: "Dismiss task 4",
  dismissTask5: "Dismiss task 5",
  dismissTask6: "Dismiss task 6",
  dismissTask7: "Dismiss task 7",
  dismissTask8: "Dismiss task 8",
  dismissTask9: "Dismiss task 9",
};
