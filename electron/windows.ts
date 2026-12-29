import { BrowserWindow } from "electron";
import path from "node:path";
import { RENDERER_DIST, VITE_DEV_SERVER_URL } from "./env";
import type { HotkeyWindow } from "./features/game-hotkeys/hotkeyWindow";

type Windows = {
  picker: BrowserWindow | null;
  buildOrder: BrowserWindow | null;
  overview: BrowserWindow | null;
  overviewButton: BrowserWindow | null;
  overviewClose: BrowserWindow | null;
  hotkeys: HotkeyWindow | null;
  settings: BrowserWindow | null;
};

export const windows: Windows = {
  picker: null,
  buildOrder: null,
  overview: null,
  overviewButton: null,
  overviewClose: null,
  hotkeys: null,
  settings: null,
};

export function isOpen(window: BrowserWindow | null): window is BrowserWindow {
  return window !== null && !window.isDestroyed();
}

/** All the windows load the same page, which picks its content from the hash. */
export function loadPage(window: BrowserWindow, hash?: string) {
  if (VITE_DEV_SERVER_URL) {
    const url = hash ? `${VITE_DEV_SERVER_URL}#${hash}` : VITE_DEV_SERVER_URL;
    window.loadURL(url);
    return;
  }

  const page = path.join(RENDERER_DIST, "index.html");
  window.loadFile(page, hash ? { hash } : undefined);
}

export function broadcast(channel: string, ...args: unknown[]) {
  for (const window of BrowserWindow.getAllWindows()) {
    window.webContents.send(channel, ...args);
  }
}
