import { app, BrowserWindow, screen } from "electron";
import { registerAppearanceIpc } from "./features/appearance/ipc";
import { registerBuildOrderIpc } from "./features/build-order/ipc";
import { createBuildOrderWindow } from "./features/build-order/buildOrderWindow";
import {
  closeOverviewWindows,
  createOverviewWindows,
} from "./features/build-order/overview";
import { createPickerWindow } from "./features/build-order/pickerWindow";
import {
  startGameHotkeys,
  stopGameHotkeys,
} from "./features/game-hotkeys/gameHotkeys";
import { createHotkeyWindow } from "./features/game-hotkeys/hotkeyWindow";
import { registerGameHotkeyIpc } from "./features/game-hotkeys/ipc";
import { registerKeybindingIpc } from "./features/keybindings/ipc";
import {
  startKeyListener,
  stopKeyListener,
} from "./features/keybindings/keyListener";
import { isKeybindingInput } from "./features/keybindings/shortcuts";
import { registerOverlayIpc } from "./features/overlay/ipc";
import { applyOverlays } from "./features/overlay/overlays";
import { applyPositions, getOverlayRect } from "./features/overlay/placement";
import { applySettingsCover } from "./features/overlay/settingsCover";
import { registerSettingsIpc } from "./features/settings/ipc";
import {
  loadAppearance,
  loadKeybindings,
  loadOverlayPositions,
  loadOverlays,
  loadOverviewColumns,
} from "./features/settings/settingsStore";
import { state } from "./state";
import { broadcast, isOpen, windows } from "./windows";

function resetState() {
  state.quitting = false;
  state.hidden = false;
  state.repositioning = false;
  state.buildOrderContent = null;
  state.drag = null;
  state.overlays = loadOverlays();
  state.overlayPositions = loadOverlayPositions();
  state.overviewColumns = loadOverviewColumns();
  state.appearance = loadAppearance();
  state.keybindings = loadKeybindings();
}

function createWindows() {
  resetState();
  startGameHotkeys((changes) => broadcast("game-hotkeys-changed", changes));

  const picker = createPickerWindow();
  windows.picker = picker;
  windows.buildOrder = createBuildOrderWindow();

  const hotkeys = createHotkeyWindow(getOverlayRect("hotkeys"));
  windows.hotkeys = hotkeys;

  // Created last to go above the other overlays when there's no room beside them.
  createOverviewWindows();

  // The overlays can't be focused or closed by the user, so they would keep the
  // app running if they weren't closed along with the picker.
  picker.on("closed", () => {
    windows.picker = null;
    windows.hotkeys = null;

    // The settings aren't a child of the picker while repositioning.
    if (isOpen(windows.settings)) {
      windows.settings.close();
    }

    if (isOpen(hotkeys.win)) {
      hotkeys.win.close();
    }

    closeOverviewWindows();

    if (isOpen(windows.buildOrder)) {
      windows.buildOrder.close();
    }

    windows.buildOrder = null;
    state.buildOrderView = null;
  });

  // On scaled screens, new windows are a few pixels too big until their bounds
  // are set again.
  applyPositions();
  applyOverlays();
}

registerAppearanceIpc();
registerBuildOrderIpc();
registerGameHotkeyIpc();
registerKeybindingIpc();
registerOverlayIpc();
registerSettingsIpc();

app.on("web-contents-created", (_event, contents) => {
  contents.on("before-input-event", (event, input) => {
    if (input.type === "keyDown" && isKeybindingInput(input)) {
      event.preventDefault();
    }
  });
});

app.on("browser-window-focus", applySettingsCover);

// Delayed because the focus may be moving to another one of our windows.
app.on("browser-window-blur", () => {
  setTimeout(applySettingsCover, 50);
});

app.on("before-quit", () => {
  state.quitting = true;
  stopGameHotkeys();
});

app.on("will-quit", stopKeyListener);

app.on("window-all-closed", () => {
  // macOS apps usually stay active until the user quits with Cmd + Q.
  if (process.platform !== "darwin") {
    app.quit();
    windows.picker = null;
  }
});

app.on("activate", () => {
  // Clicking the dock icon on macOS reopens the app.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindows();
  }
});

app.whenReady().then(async () => {
  await startKeyListener();
  createWindows();

  // Overlays fall back to their default position while their screen is unplugged.
  screen.on("display-added", applyPositions);
  screen.on("display-removed", applyPositions);
  screen.on("display-metrics-changed", applyPositions);
});
