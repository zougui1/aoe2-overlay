import { BrowserWindow, Rectangle } from "electron";
import { ICON_PATH, PRELOAD_PATH } from "../../env";
import { loadPage } from "../../windows";

/** Creates a window that stays above the game and never takes the keyboard. */
export function createOverlayWindow(
  hash: string,
  bounds: Rectangle,
  parent?: BrowserWindow,
): BrowserWindow {
  const window = new BrowserWindow({
    icon: ICON_PATH,
    webPreferences: {
      preload: PRELOAD_PATH,
    },
    parent,
    transparent: true,
    frame: false,
    hasShadow: false,
    resizable: false,
    // On Linux this also bypasses the window manager. alwaysOnTop isn't enough on
    // KDE, where a focused fullscreen window still goes above it.
    focusable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    ...bounds,
  });

  loadPage(window, hash);

  return window;
}
