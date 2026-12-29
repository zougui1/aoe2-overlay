import type { Point, Rectangle, Size } from "electron";
import type { NewBuildOrderRequest } from "@/features/build-order/lib/prefill";
import {
  Appearance,
  defaultAppearance,
} from "./features/appearance/appearance";
import {
  defaultKeybindings,
  Keybindings,
} from "./features/keybindings/keybindings";
import type {
  BuildOrderLayout,
  BuildOrderRects,
  DraggableKey,
  OverlayPositions,
  Overlays,
  OverviewColumns,
  OverviewLayout,
  OverviewMode,
} from "./features/overlay/types";

export type Drag = {
  overlay: DraggableKey;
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

  appearance: Appearance;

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
  overviewMode: OverviewMode;
  overviewColumns: OverviewColumns;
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
  overlayPositions: { buildOrders: null, hotkeys: null, overview: null },
  hidden: false,
  repositioning: false,
  drag: null,

  appearance: defaultAppearance,

  keybindings: defaultKeybindings,
  keybindingsSuspended: false,
  taskCount: 0,

  pickerClickThrough: false,
  buildOrderLayout: { horizontal: "right", vertical: "bottom" },
  buildOrderContent: null,
  buildOrderView: null,
  buildOrderRects: null,
  overviewMode: "closed",
  overviewColumns: 2,
  overviewLayout: null,
  newBuildOrderRequest: null,

  settingsCover: null,

  hotkeysHeight: 232,
  pickingHotkeyFile: false,

  quitting: false,
};
