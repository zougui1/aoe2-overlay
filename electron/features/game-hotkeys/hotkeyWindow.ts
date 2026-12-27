import type { BrowserWindow, Rectangle } from "electron";
import { isOpen } from "../../windows";
import { createOverlayWindow } from "../overlay/overlayWindow";
import { sendSettingsCover } from "../overlay/settingsCover";

export type HotkeyWindow = {
  win: BrowserWindow;
  setButtonEnabled: (enabled: boolean) => void;
  setBounds: (bounds: Rectangle) => void;
  setCover: (cover: Rectangle | null) => void;
};

const LIST_MARGIN = 8; // p-2
const BUTTON_SIZE = 24;

function getButtonBounds({ x, y, width }: Rectangle): Rectangle {
  return {
    x: x + width - LIST_MARGIN - BUTTON_SIZE - 4,
    y: y + LIST_MARGIN + 3,
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
  };
}

function intersects(a: Rectangle, b: Rectangle): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * On Linux a window is either fully clickable or not at all, so the settings
 * button gets its own window on top of the click-through list.
 */
export function createHotkeyWindow(initialBounds: Rectangle): HotkeyWindow {
  const win = createOverlayWindow("hotkeys", initialBounds);

  win.setIgnoreMouseEvents(true);

  const buttonWin = createOverlayWindow(
    "hotkeys-settings",
    getButtonBounds(initialBounds),
    win,
  );

  win.on("closed", () => {
    if (isOpen(buttonWin)) {
      buttonWin.close();
    }
  });

  let bounds = initialBounds;
  let cover: Rectangle | null = null;
  let buttonEnabled = false;

  function areWindowsOpen(): boolean {
    return isOpen(win) && isOpen(buttonWin);
  }

  function applyCover() {
    const buttonBounds = getButtonBounds(bounds);

    sendSettingsCover(win, bounds, cover);
    sendSettingsCover(buttonWin, buttonBounds, cover);

    // A covered button would take the clicks meant for the settings.
    const covered = cover !== null && intersects(buttonBounds, cover);

    buttonWin.setIgnoreMouseEvents(!buttonEnabled || covered);
  }

  return {
    win,

    setButtonEnabled(enabled) {
      if (!areWindowsOpen()) {
        return;
      }

      buttonEnabled = enabled;
      applyCover();
    },

    setBounds(newBounds) {
      if (!areWindowsOpen()) {
        return;
      }

      bounds = newBounds;
      win.setBounds(bounds);
      buttonWin.setBounds(getButtonBounds(bounds));

      if (cover) {
        applyCover();
      }
    },

    setCover(newCover) {
      if (!areWindowsOpen()) {
        return;
      }

      cover = newCover;
      applyCover();
    },
  };
}
