import { app, ipcMain } from "electron";
import { windows } from "../../windows";
import type { OverlayKey } from "../overlay/types";
import { toggleSettings } from "./settingsWindow";

export function registerSettingsIpc() {
  ipcMain.on("toggle-settings", (_event, overlay: OverlayKey) => {
    toggleSettings(overlay);
  });

  ipcMain.on("close-settings", () => {
    windows.settings?.close();
  });

  ipcMain.on("quit-app", () => {
    app.quit();
  });
}
