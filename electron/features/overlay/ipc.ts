import { ipcMain, Point, Size } from "electron";
import { state } from "../../state";
import { windows } from "../../windows";
import { endDrag, moveDrag, startDrag } from "./drag";
import { setOverlays } from "./overlays";
import {
  areOverlaysMoved,
  resetPositions,
  setHotkeysHeight,
} from "./placement";
import { setBuildOrderContent, setRepositioning } from "./repositioning";
import type { DraggableKey, Overlays } from "./types";

export function registerOverlayIpc() {
  ipcMain.handle("get-hidden", () => state.hidden);
  ipcMain.handle("get-overlays", () => state.overlays);
  ipcMain.handle("get-repositioning", () => state.repositioning);
  ipcMain.handle("get-overlays-moved", areOverlaysMoved);

  ipcMain.on("set-overlays", (_event, overlays: Overlays) => {
    setOverlays(overlays);
  });

  ipcMain.on("cancel-overlay-changes", () => {
    setOverlays(state.overlaysBeforeSettings);
    windows.settings?.close();
  });

  ipcMain.on("set-repositioning", (_event, repositioning: boolean) => {
    setRepositioning(repositioning);
  });

  ipcMain.on("reset-overlay-positions", resetPositions);

  ipcMain.on("set-hotkeys-height", (_event, height: number) => {
    setHotkeysHeight(height);
  });

  ipcMain.on("set-build-order-content", (_event, content: Size) => {
    setBuildOrderContent(content);
  });

  ipcMain.on(
    "start-overlay-drag",
    (_event, overlay: DraggableKey, cursor: Point) => {
      startDrag(overlay, cursor);
    },
  );

  ipcMain.on("move-overlay-drag", (_event, cursor: Point) => {
    moveDrag(cursor);
  });

  ipcMain.on("end-overlay-drag", endDrag);
}
