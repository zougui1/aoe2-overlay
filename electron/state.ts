import type { Point, Rectangle, Size } from "electron";
import type { NewBuildOrderRequest } from "@/features/build-order/lib/prefill";
import {
  defaultKeybindings,
  Keybindings,
} from "./features/keybindings/keybindings";
import type {
  BuildOrderLayout,
  BuildOrderRects,
  OverlayKey,
  OverlayPositions,
  Overlays,
  OverviewLayout,
} from "./features/overlay/types";

export type Drag = {
  overlay: OverlayKey;
  start: Point;
  cursor: Point;
  rect: Rectangle;
};

type State = {
  overlays: Overlays;
  /** Restored when the user cancels their overlay changes. */
  overlaysBeforeSettings: Overlays;
  overlayPositions: OverlayPositions;
  hidden: boolean;
  repositioning: boolean;
  drag: Drag | null;

  keybindings: Keybindings;
  keybindingsSuspended: boolean;
  taskCount: number;

  pickerClickThrough: boolean;
  buildOrderLayout: BuildOrderLayout;
  /** Only known while repositioning. */
  buildOrderContent: Size | null;
  /** Opaque here, it's only relayed from the picker to the overlay. */
  buildOrderView: unknown;
  /** Null while the build order isn't shown. */
  buildOrderRects: BuildOrderRects | null;
  overviewOpen: boolean;
  /** Null until it's been measured. */
  overviewLayout: OverviewLayout | null;
  newBuildOrderRequest: NewBuildOrderRequest | null;

  /** Area the overlays leave to the settings. */
  settingsCover: Rectangle | null;

  hotkeysHeight: number;
  pickingHotkeyFile: boolean;

  quitting: boolean;
};

// The saved settings are loaded over these defaults when the windows are created.
export const state: State = {
  overlays: { buildOrders: true, hotkeys: true },
  overlaysBeforeSettings: { buildOrders: true, hotkeys: true },
  overlayPositions: { buildOrders: null, hotkeys: null },
  hidden: false,
  repositioning: false,
  drag: null,

  keybindings: defaultKeybindings,
  keybindingsSuspended: false,
  taskCount: 0,

  pickerClickThrough: false,
  buildOrderLayout: { horizontal: "right", vertical: "bottom" },
  buildOrderContent: null,
  buildOrderView: null,
  buildOrderRects: null,
  overviewOpen: false,
  overviewLayout: null,
  newBuildOrderRequest: null,

  settingsCover: null,

  hotkeysHeight: 232,
  pickingHotkeyFile: false,

  quitting: false,
};
