import type { Point, Rectangle } from "electron";
import { Drag, state } from "../../state";
import { isOpen, windows } from "../../windows";
import { setOverviewBounds } from "../build-order/overview";
import { saveOverlayPositions } from "../settings/settingsStore";
import {
  getBuildOrderWindow,
  getDroppedBuildOrder,
  getDroppedHotkeys,
  getDroppedOverview,
} from "./overlayPositions";
import {
  applyPosition,
  getOverlayRect,
  sendOverlaysMoved,
  setBuildOrderBounds,
} from "./placement";
import type { DraggableKey, OverlayPosition } from "./types";

// The cursor position comes from the renderer's pointer events because
// screen.getCursorScreenPoint() sometimes lags behind.

function getDraggedRect({ start, cursor, rect }: Drag): Rectangle {
  return {
    ...rect,
    x: Math.round(rect.x + cursor.x - start.x),
    y: Math.round(rect.y + cursor.y - start.y),
  };
}

/** Null when it can't be dragged. */
function getStartRect(overlay: DraggableKey): Rectangle | null {
  switch (overlay) {
    case "hotkeys":
      return getOverlayRect("hotkeys");

    case "buildOrders":
      return state.buildOrderContent ? getOverlayRect("buildOrders") : null;

    case "overview":
      return state.overviewMode === "pinned" && isOpen(windows.overview)
        ? windows.overview.getBounds()
        : null;
  }
}

function getDroppedPosition(
  overlay: DraggableKey,
  dropped: Rectangle,
): OverlayPosition {
  switch (overlay) {
    case "hotkeys":
      return getDroppedHotkeys(dropped);

    case "buildOrders":
      return getDroppedBuildOrder(dropped, state.buildOrderLayout);

    case "overview":
      return getDroppedOverview(dropped);
  }
}

export function startDrag(overlay: DraggableKey, cursor: Point) {
  if (!state.repositioning) {
    return;
  }

  endDrag();

  const rect = getStartRect(overlay);

  if (!rect) {
    return;
  }

  state.drag = {
    overlay,
    start: cursor,
    cursor,
    rect,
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

  if (drag.overlay === "overview") {
    setOverviewBounds(dragged);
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

  const position = getDroppedPosition(overlay, dropped);

  state.overlayPositions = { ...state.overlayPositions, [overlay]: position };
  saveOverlayPositions(state.overlayPositions);
  applyPosition(overlay);
  sendOverlaysMoved();
}
