import { Display, Rectangle, screen, Size } from "electron";
import type { BuildOrderLayout, OverlayKey, OverlayPosition } from "./types";

type HorizontalSide = BuildOrderLayout["horizontal"];

// These have to match the Tailwind classes used by the overlays.
const WINDOW_MARGIN = 8; // p-2
const STEPS_WIDTH = 360; // w-90
const TASKS_WIDTH = 240 + 8; // w-60 and gap-2

const OVERLAY_WIDTHS: Record<OverlayKey, number> = {
  buildOrders: STEPS_WIDTH + 2 * WINDOW_MARGIN,
  hotkeys: 390,
};

/** Between the build order and its overview. */
const OVERVIEW_GAP = 4;

/** Approximate, only used to keep the steps inside the screen. */
const STEPS_HEIGHT = 120;

/** Tall enough for the picker. */
const BUILD_ORDER_MAX_HEIGHT = 800;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

export function intersects(a: Rectangle, b: Rectangle): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function isInDisplay({ bounds }: Display, x: number, y: number): boolean {
  return (
    x >= bounds.x &&
    x < bounds.x + bounds.width &&
    y >= bounds.y &&
    y < bounds.y + bounds.height
  );
}

function getDefaultPosition(overlay: OverlayKey): OverlayPosition {
  const { workArea } = screen.getPrimaryDisplay();

  if (overlay === "hotkeys") {
    return {
      x: workArea.x,
      y: Math.round(workArea.y + workArea.height / 2),
      anchor: "center",
    };
  }

  return {
    x: Math.round(workArea.x + workArea.width * 0.1),
    y: Math.round(workArea.y + workArea.height * 0.8),
    anchor: "bottom",
  };
}

export function isDefaultPosition(
  overlay: OverlayKey,
  saved: OverlayPosition | null,
): boolean {
  if (!saved) {
    return true;
  }

  const { x, y, anchor } = getDefaultPosition(overlay);

  return saved.x === x && saved.y === y && saved.anchor === anchor;
}

function getTop({ y, anchor }: OverlayPosition, height: number): number {
  switch (anchor) {
    case "top":
      return y;
    case "bottom":
      return y - height;
    case "center":
      return y - height / 2;
  }
}

function toRect(
  overlay: OverlayKey,
  position: OverlayPosition,
  height: number,
): Rectangle {
  return {
    x: Math.round(position.x),
    y: Math.round(getTop(position, height)),
    width: OVERLAY_WIDTHS[overlay],
    height,
  };
}

/** Moves a rectangle inside the work area of the screen it overlaps the most. */
function fitInDisplay(rect: Rectangle): Rectangle {
  const { workArea } = screen.getDisplayMatching(rect);
  const height = Math.min(rect.height, workArea.height);
  const maxX = workArea.x + workArea.width - rect.width;
  const maxY = workArea.y + workArea.height - height;

  return {
    x: clamp(rect.x, workArea.x, maxX),
    y: clamp(rect.y, workArea.y, maxY),
    width: rect.width,
    height,
  };
}

/** Falls back to the default position while the screen of the overlay is unplugged. */
function resolvePosition(
  overlay: OverlayKey,
  saved: OverlayPosition | null,
): OverlayPosition {
  if (!saved) {
    return getDefaultPosition(overlay);
  }

  // Check a point that's inside the overlay whatever its height is.
  const insideOffsets = { top: 1, center: 0, bottom: -1 };
  const x = saved.x + OVERLAY_WIDTHS[overlay] / 2;
  const y = saved.y + insideOffsets[saved.anchor];

  const isOnScreen = screen
    .getAllDisplays()
    .some((display) => isInDisplay(display, x, y));

  return isOnScreen ? saved : getDefaultPosition(overlay);
}

export function getHotkeysRect(
  saved: OverlayPosition | null,
  height: number,
): Rectangle {
  const position = resolvePosition("hotkeys", saved);

  return fitInDisplay(toRect("hotkeys", position, Math.ceil(height)));
}

export function getDroppedHotkeys(dropped: Rectangle): OverlayPosition {
  const { x, y, height } = fitInDisplay(dropped);

  return {
    x,
    y: Math.round(y + height / 2),
    anchor: "center",
  };
}

/** Whether the background tasks fit next to the steps. */
function hasRoomForTasks(
  horizontal: HorizontalSide,
  stepsX: number,
  workArea: Rectangle,
): boolean {
  if (horizontal === "right") {
    return stepsX - TASKS_WIDTH >= workArea.x;
  }

  const tasksEnd = stepsX + OVERLAY_WIDTHS.buildOrders + TASKS_WIDTH;

  return tasksEnd <= workArea.x + workArea.width;
}

function getDefaultSide(stepsX: number, workArea: Rectangle): HorizontalSide {
  return hasRoomForTasks("right", stepsX, workArea) ? "right" : "left";
}

/**
 * Bounds of the picker and build order windows, including the room for the
 * background tasks and for the list of the picker.
 */
export function getBuildOrderWindow(saved: OverlayPosition | null): {
  bounds: Rectangle;
  layout: BuildOrderLayout;
} {
  const position = resolvePosition("buildOrders", saved);
  const steps = fitInDisplay(toRect("buildOrders", position, STEPS_HEIGHT));
  const { workArea } = screen.getDisplayMatching(steps);

  const horizontal = position.horizontal ?? getDefaultSide(steps.x, workArea);
  const x = horizontal === "right" ? steps.x - TASKS_WIDTH : steps.x;
  const width = steps.width + TASKS_WIDTH;

  if (position.anchor === "top") {
    const availableHeight = workArea.y + workArea.height - steps.y;
    const height = Math.min(BUILD_ORDER_MAX_HEIGHT, availableHeight);

    return {
      bounds: { x, y: steps.y, width, height },
      layout: { horizontal, vertical: "top" },
    };
  }

  const bottom = steps.y + steps.height;
  const height = Math.min(BUILD_ORDER_MAX_HEIGHT, bottom - workArea.y);

  return {
    bounds: { x, y: bottom - height, width, height },
    layout: { horizontal, vertical: "bottom" },
  };
}

/** The part of the build order windows their content takes. */
export function getBuildOrderContent(
  saved: OverlayPosition | null,
  content: Size,
): Rectangle {
  const { bounds, layout } = getBuildOrderWindow(saved);
  const width = Math.min(Math.ceil(content.width), bounds.width);
  const height = Math.min(Math.ceil(content.height), bounds.height);
  const right = bounds.x + bounds.width - width;
  const bottom = bounds.y + bounds.height - height;

  return {
    x: layout.horizontal === "left" ? bounds.x : right,
    y: layout.vertical === "top" ? bounds.y : bottom,
    width,
    height,
  };
}

export function getDroppedBuildOrder(
  dropped: Rectangle,
  layout: BuildOrderLayout,
): OverlayPosition {
  const { x, y, width, height } = fitInDisplay(dropped);
  const { workArea } = screen.getDisplayMatching(dropped);

  // The dropped content may be wider than the steps.
  const stepsX = {
    left: x,
    right: x + width - OVERLAY_WIDTHS.buildOrders,
  };

  // Only switch sides when the background tasks don't fit anymore.
  let { horizontal } = layout;

  if (!hasRoomForTasks(horizontal, stepsX[horizontal], workArea)) {
    horizontal = horizontal === "left" ? "right" : "left";
  }

  // Grow towards the side of the screen with the most room.
  const isInTopHalf = y + height / 2 < workArea.y + workArea.height / 2;

  return {
    x: stepsX[horizontal],
    y: isInTopHalf ? y : y + height,
    anchor: isInTopHalf ? "top" : "bottom",
    horizontal,
  };
}

/** Null while the screen it was dropped on is unplugged. */
export function getPinnedOverviewBounds(
  saved: OverlayPosition,
  size: Size,
): Rectangle | null {
  // A point that's inside the overview whatever its size is.
  const x = saved.x + 1;
  const y = saved.y + (saved.anchor === "bottom" ? -1 : 1);

  const isOnScreen = screen
    .getAllDisplays()
    .some((display) => isInDisplay(display, x, y));

  if (!isOnScreen) {
    return null;
  }

  const { workArea } = screen.getDisplayNearestPoint({ x, y });
  const width = Math.min(Math.ceil(size.width), workArea.width);
  const height = Math.min(Math.ceil(size.height), workArea.height);
  const top = Math.round(getTop(saved, height));

  // It may have grown since it was dropped.
  return {
    x: clamp(saved.x, workArea.x, workArea.x + workArea.width - width),
    y: clamp(top, workArea.y, workArea.y + workArea.height - height),
    width,
    height,
  };
}

export function getDroppedOverview(dropped: Rectangle): OverlayPosition {
  const { x, y, height } = fitInDisplay(dropped);
  const { workArea } = screen.getDisplayMatching(dropped);

  // Grow towards the side of the screen with the most room.
  const isInTopHalf = y + height / 2 < workArea.y + workArea.height / 2;

  return {
    x,
    y: isInTopHalf ? y : y + height,
    anchor: isInTopHalf ? "top" : "bottom",
  };
}

/**
 * Puts the overview next to the build order, wherever there's enough room, and
 * beside the hotkeys when they're shown.
 */
export function getOverviewBounds(
  size: Size,
  content: Rectangle,
  layout: BuildOrderLayout,
  hotkeys: Rectangle | null,
): Rectangle {
  const { workArea } = screen.getDisplayMatching(content);
  const width = Math.min(Math.ceil(size.width), workArea.width);
  const height = Math.min(Math.ceil(size.height), workArea.height);

  const maxX = workArea.x + workArea.width - width;
  const maxY = workArea.y + workArea.height - height;
  const centerX = Math.round(content.x + (content.width - width) / 2);
  const centerY = Math.round(content.y + (content.height - height) / 2);
  const x = clamp(centerX, workArea.x, maxX);
  const y = clamp(centerY, workArea.y, maxY);

  const above = { x, y: content.y - OVERVIEW_GAP - height };
  const below = { x, y: content.y + content.height + OVERVIEW_GAP };
  const right = { x: content.x + content.width + OVERVIEW_GAP, y };
  const left = { x: content.x - OVERVIEW_GAP - width, y };

  // Start with the side that has the most room.
  const candidates =
    layout.vertical === "bottom"
      ? [above, below, right, left]
      : [below, above, right, left];

  const position =
    candidates.find((candidate) => {
      return (
        candidate.x >= workArea.x &&
        candidate.x <= maxX &&
        candidate.y >= workArea.y &&
        candidate.y <= maxY
      );
    }) ?? candidates[0];

  const bounds = {
    x: clamp(position.x, workArea.x, maxX),
    y: clamp(position.y, workArea.y, maxY),
    width,
    height,
  };

  if (!hotkeys || !intersects(bounds, hotkeys)) {
    return bounds;
  }

  const besideHotkeys = [
    hotkeys.x + hotkeys.width + OVERVIEW_GAP,
    hotkeys.x - OVERVIEW_GAP - width,
  ]
    .map((besideX) => ({ ...bounds, x: besideX }))
    .filter((beside) => {
      return (
        beside.x >= workArea.x &&
        beside.x <= maxX &&
        !intersects(beside, content)
      );
    })
    .sort((a, b) => Math.abs(a.x - bounds.x) - Math.abs(b.x - bounds.x));

  return besideHotkeys[0] ?? bounds;
}
