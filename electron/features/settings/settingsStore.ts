import { app } from "electron";
import fs from "node:fs";
import path from "node:path";
import { Appearance, parseAppearance } from "../appearance/appearance";
import type { HotkeySettings } from "../game-hotkeys/types";
import {
  defaultKeybindings,
  keybindingActions,
  Keybindings,
} from "../keybindings/keybindings";
import type {
  OverlayPosition,
  OverlayPositions,
  Overlays,
  OverviewColumns,
} from "../overlay/types";

type Settings = {
  overlays: Overlays;
  overlayPositions: OverlayPositions;
  overview: { columns: OverviewColumns };
  appearance: Appearance;
  keybindings: Keybindings;
  gameHotkeys: HotkeySettings;
};

// The file may have been edited by hand, so nothing in it can be relied on.
type SavedSettings = { [Key in keyof Settings]?: Partial<Settings[Key]> };

function getSettingsPath(): string {
  return path.join(app.getPath("userData"), "settings.json");
}

function readSettings(): SavedSettings {
  try {
    return JSON.parse(fs.readFileSync(getSettingsPath(), "utf8")) ?? {};
  } catch {
    // Either nothing was saved yet or the file is corrupted.
    return {};
  }
}

function saveSettings(changes: Partial<Settings>) {
  const settingsPath = getSettingsPath();

  try {
    const settings = { ...readSettings(), ...changes };

    fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  } catch (error) {
    console.error("Could not save the settings", error);
  }
}

export function areAllOff(overlays: Overlays): boolean {
  return !overlays.buildOrders && !overlays.hotkeys;
}

/**
 * The settings are opened from the overlays, so starting without any of them
 * would leave the user stuck.
 */
function ensureOneOn(overlays: Overlays): Overlays {
  if (areAllOff(overlays)) {
    return { ...overlays, buildOrders: true };
  }

  return overlays;
}

export function loadOverlays(): Overlays {
  const saved = readSettings().overlays;

  return ensureOneOn({
    buildOrders: saved?.buildOrders !== false,
    hotkeys: saved?.hotkeys !== false,
  });
}

export function saveOverlays(overlays: Overlays) {
  saveSettings({ overlays: ensureOneOn(overlays) });
}

function parsePosition(
  saved: Partial<OverlayPosition> | null | undefined,
): OverlayPosition | null {
  const { x, y, anchor, horizontal } = saved ?? {};

  if (typeof x !== "number" || typeof y !== "number") {
    return null;
  }

  if (anchor !== "top" && anchor !== "center" && anchor !== "bottom") {
    return null;
  }

  if (horizontal !== "left" && horizontal !== "right") {
    return { x, y, anchor };
  }

  return { x, y, anchor, horizontal };
}

export function loadOverlayPositions(): OverlayPositions {
  const saved = readSettings().overlayPositions;

  return {
    buildOrders: parsePosition(saved?.buildOrders),
    hotkeys: parsePosition(saved?.hotkeys),
    overview: parsePosition(saved?.overview),
  };
}

export function saveOverlayPositions(overlayPositions: OverlayPositions) {
  saveSettings({ overlayPositions });
}

export function loadOverviewColumns(): OverviewColumns {
  return readSettings().overview?.columns === 1 ? 1 : 2;
}

export function saveOverviewColumns(columns: OverviewColumns) {
  saveSettings({ overview: { columns } });
}

export function loadAppearance(): Appearance {
  return parseAppearance(readSettings().appearance);
}

export function saveAppearance(appearance: Appearance) {
  saveSettings({ appearance });
}

export function loadKeybindings(): Keybindings {
  const saved = readSettings().keybindings;
  const keybindings = { ...defaultKeybindings };

  for (const action of keybindingActions) {
    const accelerator = saved?.[action];

    if (typeof accelerator === "string") {
      keybindings[action] = accelerator;
    }
  }

  return keybindings;
}

export function saveKeybindings(keybindings: Keybindings) {
  saveSettings({ keybindings });
}

export function loadHotkeySettings(): HotkeySettings {
  const saved = readSettings().gameHotkeys;
  const file = typeof saved?.file === "string" ? saved.file : null;
  const selected = Array.isArray(saved?.selected)
    ? saved.selected.filter(Number.isInteger)
    : [];

  return {
    file,
    selected: [...new Set(selected)],
  };
}

export function saveHotkeySettings(gameHotkeys: HotkeySettings) {
  saveSettings({ gameHotkeys });
}
