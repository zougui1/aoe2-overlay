import type { Rectangle, Size } from "electron";

export type Overlays = {
  buildOrders: boolean;
  hotkeys: boolean;
};

export type OverlayKey = keyof Overlays;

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

/** Overlays that were never moved are null. */
export type OverlayPositions = Record<OverlayKey, OverlayPosition | null>;

/**
 * Where the content is aligned in the build order windows, which are bigger than
 * what they show. The background tasks go on the opposite side of the steps.
 */
export type BuildOrderLayout = {
  horizontal: "left" | "right";
  vertical: "top" | "bottom";
};
