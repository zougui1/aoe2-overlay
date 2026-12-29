import { globalShortcut, Rectangle } from "electron";
import { state } from "../../state";
import { broadcast, isOpen, windows } from "../../windows";
import { listenTo, stopListeningTo } from "../keybindings/keyListener";
import { applyInteractivity } from "../overlay/interactivity";
import {
  getBuildOrderWindow,
  getHotkeysRect,
  getOverviewBounds,
  intersects,
} from "../overlay/overlayPositions";
import { createOverlayWindow } from "../overlay/overlayWindow";
import { sendSettingsCover } from "../overlay/settingsCover";
import type { BuildOrderRects, OverviewLayout } from "../overlay/types";

const CLOSE_KEY = "Escape";

/** Used until the renderers have measured their content. */
const INITIAL_BOUNDS: Rectangle = { x: 0, y: 0, width: 64, height: 24 };

export function createOverviewWindows() {
  const overview = createOverlayWindow("overview", INITIAL_BOUNDS);

  overview.setIgnoreMouseEvents(true);
  windows.overview = overview;

  // On Linux a window is either fully clickable or not at all, so the button gets
  // its own window on top of the click-through build order.
  const button = createOverlayWindow(
    "overview-button",
    INITIAL_BOUNDS,
    windows.buildOrder ?? undefined,
  );

  button.setIgnoreMouseEvents(true);
  windows.overviewButton = button;

  const closeButton = createOverlayWindow(
    "overview-close",
    INITIAL_BOUNDS,
    overview,
  );

  closeButton.setIgnoreMouseEvents(true);
  windows.overviewClose = closeButton;
}

export function closeOverviewWindows() {
  setOverviewOpen(false);

  for (const window of [
    windows.overviewClose,
    windows.overview,
    windows.overviewButton,
  ]) {
    if (isOpen(window)) {
      window.close();
    }
  }

  windows.overview = null;
  windows.overviewButton = null;
  windows.overviewClose = null;
  state.buildOrderRects = null;
  state.overviewLayout = null;
}

/** The rects sent by the renderer are relative to the build order window. */
function toScreen(rect: Rectangle): Rectangle {
  const { bounds } = getBuildOrderWindow(state.overlayPositions.buildOrders);

  return {
    x: Math.round(bounds.x + rect.x),
    y: Math.round(bounds.y + rect.y),
    width: Math.ceil(rect.width),
    height: Math.ceil(rect.height),
  };
}

function placeButton() {
  const { buildOrderRects } = state;

  if (buildOrderRects && isOpen(windows.overviewButton)) {
    windows.overviewButton.setBounds(toScreen(buildOrderRects.button));
  }

  applyInteractivity();
}

function placeOverview() {
  const { buildOrderRects, overviewLayout, buildOrderLayout } = state;
  const { overview } = windows;

  if (!buildOrderRects || !overviewLayout || !isOpen(overview)) {
    return;
  }

  const bounds = getOverviewBounds(
    overviewLayout.size,
    toScreen(buildOrderRects.content),
    buildOrderLayout,
    state.overlays.hotkeys
      ? getHotkeysRect(state.overlayPositions.hotkeys, state.hotkeysHeight)
      : null,
  );

  overview.setBounds(bounds);
  sendSettingsCover(overview, bounds, state.settingsCover);

  if (isOpen(windows.overviewClose)) {
    const { closeButton } = overviewLayout;

    windows.overviewClose.setBounds({
      x: Math.round(bounds.x + closeButton.x),
      y: Math.round(bounds.y + closeButton.y),
      width: Math.ceil(closeButton.width),
      height: Math.ceil(closeButton.height),
    });
  }

  applyInteractivity();
}

export function applyOverviewPosition() {
  placeButton();
  placeOverview();
}

export function setBuildOrderRects(rects: BuildOrderRects | null) {
  state.buildOrderRects = rects;
  placeButton();

  if (!rects || !state.overviewOpen || !isOpen(windows.overview)) {
    return;
  }

  // The height of the build order changes with the steps. Don't make the overview
  // jump around for that unless they would overlap.
  if (intersects(windows.overview.getBounds(), toScreen(rects.content))) {
    placeOverview();
  }
}

export function setOverviewLayout(layout: OverviewLayout) {
  state.overviewLayout = layout;
  placeOverview();
}

export function setOverviewOpen(open: boolean) {
  if (open === state.overviewOpen) {
    return;
  }

  if (open && (!state.buildOrderRects || state.repositioning)) {
    return;
  }

  if (open) {
    placeOverview();
  }

  state.overviewOpen = open;
  applyOverviewKey();
  applyInteractivity();
  broadcast("overview-open-changed", open);
}

/**
 * Unlike the other keys, this one is kept from the game while the overview is
 * open, where it would open the menu.
 */
export function applyOverviewKey() {
  const active = state.overviewOpen && !state.keybindingsSuspended;

  if (!active) {
    globalShortcut.unregister(CLOSE_KEY);
    stopListeningTo(CLOSE_KEY);
    return;
  }

  const close = () => setOverviewOpen(false);

  // The shortcut may be taken, or not work while the game grabs the keyboard.
  // Closing twice does nothing, so listen to the key as well.
  listenTo(CLOSE_KEY, close);

  if (
    !globalShortcut.isRegistered(CLOSE_KEY) &&
    !globalShortcut.register(CLOSE_KEY, close)
  ) {
    console.error(`Could not register ${CLOSE_KEY} for the overview`);
  }
}
