import { dialog, ipcMain } from "electron";
import { state } from "../../state";
import { windows } from "../../windows";
import { applySettingsCover } from "../overlay/settingsCover";
import {
  detectHotkeyFile,
  getGameHotkeys,
  getPickerPath,
  refreshGameHotkeys,
  setHotkeyFile,
  setSelectedHotkeys,
} from "./gameHotkeys";

type PickResult = {
  picked: boolean;
  error: string | null;
};

async function showHotkeyFileDialog(): Promise<string | undefined> {
  if (!windows.settings) {
    return undefined;
  }

  state.pickingHotkeyFile = true;

  try {
    const { filePaths } = await dialog.showOpenDialog(windows.settings, {
      title: "Pick your Age of Empires II hotkey file",
      defaultPath: getPickerPath(),
      filters: [
        {
          name: "Age of Empires II hotkeys (.hkp, .hki)",
          extensions: ["hkp", "hki"],
        },
        { name: "All files", extensions: ["*"] },
      ],
      properties: ["openFile"],
    });

    return filePaths[0];
  } finally {
    state.pickingHotkeyFile = false;
    applySettingsCover();
  }
}

async function pickHotkeyFile(): Promise<PickResult> {
  const file = await showHotkeyFileDialog();

  if (file === undefined) {
    return { picked: false, error: null };
  }

  return { picked: true, error: setHotkeyFile(file) };
}

export function registerGameHotkeyIpc() {
  ipcMain.handle("get-game-hotkeys", getGameHotkeys);
  ipcMain.handle("pick-hotkey-file", pickHotkeyFile);
  ipcMain.handle("detect-hotkey-file", detectHotkeyFile);
  ipcMain.on("refresh-game-hotkeys", refreshGameHotkeys);

  ipcMain.on("set-selected-hotkeys", (_event, selected: number[]) => {
    setSelectedHotkeys(selected);
  });
}
