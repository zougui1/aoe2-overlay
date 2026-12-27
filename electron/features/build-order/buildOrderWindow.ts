import type { BrowserWindow } from "electron";
import { state } from "../../state";
import { getBuildOrderWindow } from "../overlay/overlayPositions";
import { createOverlayWindow } from "../overlay/overlayWindow";

export function createBuildOrderWindow(): BrowserWindow {
  const { bounds } = getBuildOrderWindow(state.overlayPositions.buildOrders);
  const window = createOverlayWindow("build-order", bounds);

  window.setIgnoreMouseEvents(true);

  return window;
}
