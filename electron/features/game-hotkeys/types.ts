export type HotkeyBinding = {
  /** Windows virtual-key code, plus a few codes the game adds for the mouse. */
  keyCode: number;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
};

export type GameHotkey = {
  /** Id of the hotkey's name in the strings of the game. */
  id: number;
  /** Some hotkeys can have several bindings. Empty when it's not set. */
  bindings: HotkeyBinding[];
};

export type HotkeySettings = {
  file: string | null;
  /** Ids of the hotkeys shown in the overlay, in display order. */
  selected: number[];
};

export type GameHotkeys = HotkeySettings & {
  hotkeys: GameHotkey[];
  readAt: number | null;
  error: string | null;
  /** Set when only half of the profile could be found. */
  missingFile: string | null;
};
