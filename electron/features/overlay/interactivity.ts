import type { BrowserWindow } from "electron";
import { state } from "../../state";
import { broadcast, isOpen, windows } from "../../windows";
import { intersects } from "./overlayPositions";

function setButtonEnabled(window: BrowserWindow | null, enabled: boolean) {
  if (!isOpen(window)) {
    return;
  }

  // A covered button would take the clicks meant for the settings.
  const covered =
    state.settingsCover !== null &&
    intersects(window.getBounds(), state.settingsCover);

  window.setIgnoreMouseEvents(!enabled || covered);
}

/** Decides which windows take the clicks, the others let them through to the game. */
export function applyInteractivity() {
  const { overlays, hidden, repositioning, pickerClickThrough } = state;
  const {
    picker,
    buildOrder,
    overview,
    overviewButton,
    overviewClose,
    hotkeys,
  } = windows;

  if (isOpen(picker)) {
    picker.setIgnoreMouseEvents(pickerClickThrough);
  }

  hotkeys?.setButtonEnabled(overlays.hotkeys && !hidden && !repositioning);

  const overviewPinned = state.overviewMode === "pinned";
  const overviewClickable =
    state.buildOrderRects !== null && !hidden && !repositioning;

  setButtonEnabled(overviewButton, overviewClickable);
  setButtonEnabled(overviewClose, overviewClickable && overviewPinned);

  // The overlays only take clicks to be dragged.
  if (isOpen(buildOrder)) {
    // When the picker is shown, it's the one being dragged.
    const draggable =
      repositioning && overlays.buildOrders && pickerClickThrough;

    buildOrder.setIgnoreMouseEvents(!draggable);
  }

  if (isOpen(overview)) {
    const draggable =
      repositioning && overviewPinned && state.buildOrderRects !== null;

    overview.setIgnoreMouseEvents(!draggable);
  }

  if (hotkeys && isOpen(hotkeys.win)) {
    const draggable = repositioning && overlays.hotkeys;

    hotkeys.win.setIgnoreMouseEvents(!draggable);
  }
}

/**
 * The renderers hide their own content. Using window.hide() makes the KDE panel
 * pop in and out.
 */
export function setHidden(hidden: boolean) {
  state.hidden = hidden;
  applyInteractivity();
  broadcast("hidden-changed", hidden);
}
