import { BrowserWindow, Rectangle } from "electron";
import { state } from "../../state";
import { isOpen, windows } from "../../windows";
import { applyInteractivity } from "./interactivity";
import { getBuildOrderWindow } from "./overlayPositions";

/** Sends the covered area to an overlay, relative to its window. */
export function sendSettingsCover(
  window: BrowserWindow,
  bounds: Rectangle,
  cover: Rectangle | null,
) {
  const relativeCover = cover && {
    ...cover,
    x: cover.x - bounds.x,
    y: cover.y - bounds.y,
  };

  window.webContents.send("settings-cover-changed", relativeCover);
}

function getSettingsCover(): Rectangle | null {
  const { settings } = windows;

  if (!isOpen(settings) || !settings.isVisible()) {
    return null;
  }

  // An overlay hidden behind the settings couldn't be dragged.
  if (state.repositioning) {
    return null;
  }

  // Without focus the settings are probably behind the game, which would show
  // through the overlays. The file dialog doesn't count as one of our windows.
  if (!state.pickingHotkeyFile && !BrowserWindow.getFocusedWindow()) {
    return null;
  }

  return settings.getBounds();
}

/**
 * The overlays bypass the window manager, so the settings can't go above them.
 * They fade out the area that overlaps the settings instead.
 */
export function applySettingsCover() {
  const cover = getSettingsCover();

  state.settingsCover = cover;
  applyInteractivity();
  windows.hotkeys?.setCover(cover);

  if (isOpen(windows.overview)) {
    sendSettingsCover(windows.overview, windows.overview.getBounds(), cover);
  }

  // No need to do it for the picker, the settings are its child.
  if (isOpen(windows.buildOrder)) {
    const { bounds } = getBuildOrderWindow(state.overlayPositions.buildOrders);

    sendSettingsCover(windows.buildOrder, bounds, cover);
  }
}
