import { ipcMain } from "electron";
import { state } from "../../state";
import { defaultKeybindings, KeybindingAction } from "./keybindings";
import {
  changeKeybindings,
  setKeybinding,
  setKeybindingsSuspended,
  setTaskCount,
} from "./shortcuts";

export function registerKeybindingIpc() {
  ipcMain.handle("get-keybindings", () => state.keybindings);

  ipcMain.handle(
    "set-keybinding",
    (_event, action: KeybindingAction, accelerator: string) => {
      return setKeybinding(action, accelerator);
    },
  );

  ipcMain.on("reset-keybindings", () => {
    changeKeybindings(defaultKeybindings);
  });

  ipcMain.on("set-keybindings-suspended", (_event, suspended: boolean) => {
    setKeybindingsSuspended(suspended);
  });

  ipcMain.on("set-task-count", (_event, count: number) => {
    setTaskCount(count);
  });
}
