import type { Point, Rectangle } from "electron";
import { Drag, state } from "../../state";
import { windows } from "../../windows";
import { saveOverlayPositions } from "../settings/settingsStore";
import {
  getBuildOrderWindow,
  getDroppedBuildOrder,
  getDroppedHotkeys,
} from "./overlayPositions";
import {
  applyPosition,
  getOverlayRect,
  sendOverlaysMoved,
  setBuildOrderBounds,
} from "./placement";
import type { OverlayKey } from "./types";

// The cursor position comes from the renderer's pointer events because
// screen.getCursorScreenPoint() sometimes lags behind.

function getDraggedRect({ start, cursor, rect }: Drag): Rectangle {
  return {
    ...rect,
    x: Math.round(rect.x + cursor.x - start.x),
    y: Math.round(rect.y + cursor.y - start.y),
  };
}

export function startDrag(overlay: OverlayKey, cursor: Point) {
  if (!state.repositioning) {
    return;
  }

  if (overlay === "buildOrders" && !state.buildOrderContent) {
    return;
  }

  endDrag();

  state.drag = {
    overlay,
    start: cursor,
    cursor,
    rect: getOverlayRect(overlay),
  };
}

export function moveDrag(cursor: Point) {
  const { drag } = state;

  if (!drag) {
    return;
  }

  drag.cursor = cursor;

  const dragged = getDraggedRect(drag);

  if (drag.overlay === "hotkeys") {
    windows.hotkeys?.setBounds(dragged);
    return;
  }

  // Only the content is dragged, move the bigger windows by the same distance.
  const { bounds } = getBuildOrderWindow(state.overlayPositions.buildOrders);

  setBuildOrderBounds({
    ...bounds,
    x: bounds.x + dragged.x - drag.rect.x,
    y: bounds.y + dragged.y - drag.rect.y,
  });
}

export function endDrag() {
  const { drag } = state;

  if (!drag) {
    return;
  }

  const { overlay, rect } = drag;
  const dropped = getDraggedRect(drag);

  state.drag = null;

  // Clicking the picker took the focus from the settings.
  if (windows.picker?.isFocused()) {
    windows.settings?.focus();
  }

  if (dropped.x === rect.x && dropped.y === rect.y) {
    return;
  }

  const position =
    overlay === "hotkeys"
      ? getDroppedHotkeys(dropped)
      : getDroppedBuildOrder(dropped, state.buildOrderLayout);

  state.overlayPositions = { ...state.overlayPositions, [overlay]: position };
  saveOverlayPositions(state.overlayPositions);
  applyPosition(overlay);
  sendOverlaysMoved();
}
