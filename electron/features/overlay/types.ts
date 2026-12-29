import type { Rectangle, Size } from "electron";

export type Overlays = {
  buildOrders: boolean;
  hotkeys: boolean;
};

export type OverlayKey = keyof Overlays;

/** Everything that can be repositioned. */
export type DraggableKey = OverlayKey | "overview";

/** Previewed while its button is hovered, clicking the button pins it. */
export type OverviewMode = "closed" | "hovered" | "pinned";

export type OverviewColumns = 1 | 2;

/** Parts of the build order overlay, relative to its window. */
export type BuildOrderRects = {
  /** The steps and the background tasks. */
  content: Rectangle;
  /** The overview button. */
  button: Rectangle;
};

export type OverviewLayout = {
  size: Size;
  /** Relative to the overview. */
  closeButton: Rectangle;
};

export type OverlayPosition = {
  /** Left side of the overlay, in global screen coordinates. */
  x: number;
  /** Position of the anchored side, since the height depends on the content. */
  y: number;
  anchor: "top" | "center" | "bottom";
  /** Side the steps are on. Picked from the available room when missing. */
  horizontal?: "left" | "right";
};

/**
 * Overlays that were never moved are null. The position of the overview is only
 * used while it's pinned.
 */
export type OverlayPositions = Record<DraggableKey, OverlayPosition | null>;

/**
 * Where the content is aligned in the build order windows, which are bigger than
 * what they show. The background tasks go on the opposite side of the steps.
 */
export type BuildOrderLayout = {
  horizontal: "left" | "right";
  vertical: "top" | "bottom";
};
