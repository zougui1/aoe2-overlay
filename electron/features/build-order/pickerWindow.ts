import { BrowserWindow } from "electron";
import { ICON_PATH, PRELOAD_PATH } from "../../env";
import { state } from "../../state";
import { isOpen, loadPage, windows } from "../../windows";
import { applyInteractivity } from "../overlay/interactivity";
import { getBuildOrderWindow } from "../overlay/overlayPositions";

/** Unlike the overlays, the picker can be focused to type in its search. */
export function createPickerWindow(): BrowserWindow {
  const { bounds, layout } = getBuildOrderWindow(
    state.overlayPositions.buildOrders,
  );

  state.buildOrderLayout = layout;

  const window = new BrowserWindow({
    icon: ICON_PATH,
    webPreferences: {
      preload: PRELOAD_PATH,
    },
    transparent: true,
    frame: false,
    hasShadow: false,
    ...bounds,
  });

  loadPage(window);

  // Closing the picker also closes the settings, which shouldn't warn about the
  // overlays being off in that case.
  window.on("close", () => {
    state.quitting = true;
  });

  return window;
}

/** Raises the picker while it's being repositioned, the settings would be in the way. */
export function applyPickerLevel() {
  const { picker, settings } = windows;

  if (!isOpen(picker)) {
    return;
  }

  const raised = state.repositioning && !state.pickerClickThrough;

  if (isOpen(settings)) {
    settings.setParentWindow(raised ? null : picker);
  }

  picker.setAlwaysOnTop(raised);
}

export function setPickerClickThrough(clickThrough: boolean) {
  state.pickerClickThrough = clickThrough;
  applyInteractivity();

  if (state.repositioning) {
    applyPickerLevel();
  }

  // The picker stays below the game until it's focused, but it shouldn't steal
  // the focus from the settings.
  if (!clickThrough && !windows.settings) {
    windows.picker?.focus();
  }
}
