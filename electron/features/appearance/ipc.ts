import { ipcMain } from "electron";
import { state } from "../../state";
import { broadcast } from "../../windows";
import { saveAppearance } from "../settings/settingsStore";
import type { Appearance } from "./appearance";

export function registerAppearanceIpc() {
  ipcMain.handle("get-appearance", () => state.appearance);

  ipcMain.on("set-appearance", (_event, appearance: Appearance) => {
    state.appearance = appearance;
    saveAppearance(appearance);
    broadcast("appearance-changed", appearance);
  });
}
