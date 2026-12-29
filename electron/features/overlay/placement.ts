import type { Rectangle } from "electron";
import { state } from "../../state";
import { broadcast, isOpen, windows } from "../../windows";
import { applyOverviewPosition, placeOverview } from "../build-order/overview";
import { saveOverlayPositions } from "../settings/settingsStore";
import {
  getBuildOrderContent,
  getBuildOrderWindow,
  getHotkeysRect,
  isDefaultPosition,
} from "./overlayPositions";
import { applySettingsCover } from "./settingsCover";
import type { DraggableKey, OverlayKey } from "./types";

/** Where an overlay is on screen. */
export function getOverlayRect(overlay: OverlayKey): Rectangle {
  const { overlayPositions, hotkeysHeight, buildOrderContent } = state;

  if (overlay === "hotkeys") {
    return getHotkeysRect(overlayPositions.hotkeys, hotkeysHeight);
  }

  if (buildOrderContent) {
    return getBuildOrderContent(
      overlayPositions.buildOrders,
      buildOrderContent,
    );
  }

  return getBuildOrderWindow(overlayPositions.buildOrders).bounds;
}

export function setBuildOrderBounds(bounds: Rectangle) {
  for (const window of [windows.picker, windows.buildOrder]) {
    if (isOpen(window)) {
      window.setBounds(bounds);
    }
  }
}

/**
 * Crops the build order windows to their content while repositioning, so their
 * empty part doesn't cover the settings. Resizing them would make them blink.
 */
export function applyShape() {
  const { bounds } = getBuildOrderWindow(state.overlayPositions.buildOrders);

  // An empty list is supposed to reset the shape, but on Linux it hides the
  // whole window. Use the full bounds instead.
  const content = state.repositioning ? getOverlayRect("buildOrders") : bounds;
  const shape = {
    ...content,
    x: content.x - bounds.x,
    y: content.y - bounds.y,
  };

  for (const window of [windows.picker, windows.buildOrder]) {
    if (isOpen(window)) {
      window.setShape([shape]);
    }
  }
}

function applyBuildOrderPosition() {
  const { bounds, layout } = getBuildOrderWindow(
    state.overlayPositions.buildOrders,
  );

  setBuildOrderBounds(bounds);
  applyShape();
  applySettingsCover();

  const previous = state.buildOrderLayout;
  const layoutChanged =
    layout.horizontal !== previous.horizontal ||
    layout.vertical !== previous.vertical;

  if (layoutChanged) {
    state.buildOrderLayout = layout;
    broadcast("build-order-layout-changed", layout);
  }

  applyOverviewPosition();
}

export function applyPosition(overlay: DraggableKey) {
  // It follows the cursor until it's dropped.
  if (state.drag?.overlay === overlay) {
    return;
  }

  if (overlay === "hotkeys") {
    windows.hotkeys?.setBounds(getOverlayRect("hotkeys"));
  } else if (overlay === "overview") {
    placeOverview();
  } else {
    applyBuildOrderPosition();
  }
}

export function areOverlaysMoved(): boolean {
  const { buildOrders, hotkeys, overview } = state.overlayPositions;

  return (
    !isDefaultPosition("buildOrders", buildOrders) ||
    !isDefaultPosition("hotkeys", hotkeys) ||
    overview !== null
  );
}

export function sendOverlaysMoved() {
  windows.settings?.webContents.send(
    "overlays-moved-changed",
    areOverlaysMoved(),
  );
}

export function applyPositions() {
  applyPosition("buildOrders");
  applyPosition("hotkeys");

  // The default positions depend on the screens, so this may have changed too.
  sendOverlaysMoved();
}

export function resetPositions() {
  state.drag = null;
  state.overlayPositions = {
    buildOrders: null,
    hotkeys: null,
    overview: null,
  };
  saveOverlayPositions(state.overlayPositions);
  applyPositions();
}

export function setHotkeysHeight(height: number) {
  state.hotkeysHeight = height;
  applyPosition("hotkeys");
}
