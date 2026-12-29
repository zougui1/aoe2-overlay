import type { Rectangle } from "electron";
import { state } from "../../state";
import { broadcast, isOpen, windows } from "../../windows";
import { applyInteractivity } from "../overlay/interactivity";
import {
  getBuildOrderWindow,
  getHotkeysRect,
  getOverviewBounds,
  getPinnedOverviewBounds,
  intersects,
} from "../overlay/overlayPositions";
import { createOverlayWindow } from "../overlay/overlayWindow";
import { sendSettingsCover } from "../overlay/settingsCover";
import type {
  BuildOrderRects,
  OverviewColumns,
  OverviewLayout,
  OverviewMode,
} from "../overlay/types";
import { saveOverviewColumns } from "../settings/settingsStore";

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
  closeOverview();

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

/** Null until everything has been measured. */
function getBounds(): Rectangle | null {
  const { buildOrderRects, overviewLayout, overlayPositions } = state;

  if (!buildOrderRects || !overviewLayout) {
    return null;
  }

  const pinnedBounds =
    state.overviewMode === "pinned" && overlayPositions.overview
      ? getPinnedOverviewBounds(overlayPositions.overview, overviewLayout.size)
      : null;

  if (pinnedBounds) {
    return pinnedBounds;
  }

  return getOverviewBounds(
    overviewLayout.size,
    toScreen(buildOrderRects.content),
    state.buildOrderLayout,
    state.overlays.hotkeys
      ? getHotkeysRect(overlayPositions.hotkeys, state.hotkeysHeight)
      : null,
  );
}

export function setOverviewBounds(bounds: Rectangle) {
  const { overview, overviewClose } = windows;

  if (!isOpen(overview)) {
    return;
  }

  overview.setBounds(bounds);
  sendSettingsCover(overview, bounds, state.settingsCover);

  if (state.overviewLayout && isOpen(overviewClose)) {
    const { closeButton } = state.overviewLayout;

    overviewClose.setBounds({
      x: Math.round(bounds.x + closeButton.x),
      y: Math.round(bounds.y + closeButton.y),
      width: Math.ceil(closeButton.width),
      height: Math.ceil(closeButton.height),
    });
  }
}

export function placeOverview() {
  // It follows the cursor until it's dropped.
  if (state.drag?.overlay === "overview") {
    return;
  }

  const bounds = getBounds();

  if (bounds) {
    setOverviewBounds(bounds);
    applyInteractivity();
  }
}

export function applyOverviewPosition() {
  placeButton();
  placeOverview();
}

export function setBuildOrderRects(rects: BuildOrderRects | null) {
  state.buildOrderRects = rects;
  placeButton();

  if (!rects || state.overviewMode === "closed" || !isOpen(windows.overview)) {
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

function setOverviewMode(mode: OverviewMode) {
  if (mode === state.overviewMode) {
    return;
  }

  state.overviewMode = mode;

  // The pinned overview may have its own position.
  if (mode !== "closed") {
    placeOverview();
  }

  applyInteractivity();
  broadcast("overview-mode-changed", mode);
}

export function closeOverview() {
  setOverviewMode("closed");
}

/** Does nothing while the overview is pinned. */
export function setOverviewHovered(hovered: boolean) {
  if (!hovered) {
    if (state.overviewMode === "hovered") {
      closeOverview();
    }

    return;
  }

  const available = state.buildOrderRects !== null && !state.repositioning;

  if (available && state.overviewMode === "closed") {
    setOverviewMode("hovered");
  }
}

export function toggleOverviewPinned() {
  if (state.overviewMode === "pinned") {
    closeOverview();
  } else if (state.buildOrderRects && !state.repositioning) {
    setOverviewMode("pinned");
  }
}

export function setOverviewColumns(columns: OverviewColumns) {
  state.overviewColumns = columns;
  saveOverviewColumns(columns);
  broadcast("overview-columns-changed", columns);
}
