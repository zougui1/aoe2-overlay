import { BrowserWindow, Rectangle, screen } from "electron";
import { ICON_PATH, PRELOAD_PATH } from "../../env";
import { state } from "../../state";
import { loadPage, windows } from "../../windows";
import { setKeybindingsSuspended } from "../keybindings/shortcuts";
import { getOverlayRect } from "../overlay/placement";
import { setRepositioning } from "../overlay/repositioning";
import { applySettingsCover } from "../overlay/settingsCover";
import type { OverlayKey } from "../overlay/types";
import { areAllOff } from "./settingsStore";

const MAX_WIDTH = 1100;
const MAX_HEIGHT = 800;
const SCREEN_MARGIN = 24;

/** Centers the settings on the screen of the overlay they were opened from. */
function getSettingsBounds(overlay: OverlayKey): Rectangle {
  const { workArea } = screen.getDisplayMatching(getOverlayRect(overlay));
  const width = Math.min(MAX_WIDTH, workArea.width - 2 * SCREEN_MARGIN);
  const height = Math.min(MAX_HEIGHT, workArea.height - 2 * SCREEN_MARGIN);

  return {
    x: Math.round(workArea.x + (workArea.width - width) / 2),
    y: Math.round(workArea.y + (workArea.height - height) / 2),
    width,
    height,
  };
}

export function openSettings(overlay: OverlayKey) {
  if (!windows.picker) {
    return;
  }

  state.overlaysBeforeSettings = state.overlays;

  const window = new BrowserWindow({
    icon: ICON_PATH,
    webPreferences: {
      preload: PRELOAD_PATH,
    },
    parent: windows.picker,
    show: false,
    transparent: true,
    frame: false,
    hasShadow: false,
    resizable: false,
    ...getSettingsBounds(overlay),
  });

  windows.settings = window;

  window.on("close", (event) => {
    if (state.quitting || !areAllOff(state.overlays)) {
      return;
    }

    // Closing now would leave the app running with nothing on screen.
    event.preventDefault();
    window.webContents.send("warn-overlays-off");
    window.focus();
  });

  window.once("ready-to-show", () => {
    windows.settings?.show();
  });

  window.on("move", applySettingsCover);

  window.on("closed", () => {
    windows.settings = null;
    state.newBuildOrderRequest = null;
    setRepositioning(false);
    applySettingsCover();
    setKeybindingsSuspended(false);
  });

  loadPage(window, "settings");
}

export function toggleSettings(overlay: OverlayKey) {
  const { picker, settings } = windows;

  if (!picker) {
    return;
  }

  // The settings buttons never take the focus. If none of our windows has it, the
  // settings may be open behind the game, so bring them back instead of closing.
  if (!BrowserWindow.getFocusedWindow()) {
    picker.focus();

    if (settings) {
      settings.focus();
      return;
    }
  }

  if (settings) {
    settings.close();
  } else {
    openSettings(overlay);
  }
}
