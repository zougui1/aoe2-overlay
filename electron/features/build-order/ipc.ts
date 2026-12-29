import { ipcMain } from "electron";
import type { Prefill } from "@/features/build-order/lib/prefill";
import type { BuildOrder } from "@/features/build-order/types";
import { state } from "../../state";
import { broadcast, windows } from "../../windows";
import type {
  BuildOrderRects,
  OverviewColumns,
  OverviewLayout,
} from "../overlay/types";
import { openSettings } from "../settings/settingsWindow";
import {
  addBuildOrder,
  deleteBuildOrder,
  loadBuildOrders,
  updateBuildOrder,
} from "./buildOrderStore";
import {
  closeOverview,
  setBuildOrderRects,
  setOverviewColumns,
  setOverviewHovered,
  setOverviewLayout,
  toggleOverviewPinned,
} from "./overview";
import { setPickerClickThrough } from "./pickerWindow";

let lastRequestId = 0;

function requestBuildOrder(prefill: Prefill) {
  lastRequestId += 1;
  state.newBuildOrderRequest = { id: lastRequestId, prefill };

  if (!windows.settings) {
    openSettings("buildOrders");
    return;
  }

  windows.settings.webContents.send(
    "new-build-order-requested",
    state.newBuildOrderRequest,
  );
  windows.settings.focus();
}

function handleAdd(buildOrder: BuildOrder): string | null {
  const error = addBuildOrder(buildOrder);

  if (!error) {
    broadcast("build-orders-changed", loadBuildOrders());
  }

  return error;
}

function handleUpdate(
  previousTitle: string,
  buildOrder: BuildOrder,
): string | null {
  const error = updateBuildOrder(previousTitle, buildOrder);

  if (error) {
    return error;
  }

  broadcast("build-orders-changed", loadBuildOrders());
  windows.picker?.webContents.send(
    "build-order-updated",
    previousTitle,
    buildOrder,
  );

  return null;
}

function handleDelete(title: string): string | null {
  const error = deleteBuildOrder(title);

  if (error) {
    return error;
  }

  broadcast("build-orders-changed", loadBuildOrders());
  windows.picker?.webContents.send("build-order-deleted", title);

  return null;
}

export function registerBuildOrderIpc() {
  ipcMain.handle("get-build-orders", loadBuildOrders);

  ipcMain.handle("add-build-order", (_event, buildOrder: BuildOrder) => {
    return handleAdd(buildOrder);
  });

  ipcMain.handle(
    "update-build-order",
    (_event, previousTitle: string, buildOrder: BuildOrder) => {
      return handleUpdate(previousTitle, buildOrder);
    },
  );

  ipcMain.handle("delete-build-order", (_event, title: string) => {
    return handleDelete(title);
  });

  ipcMain.on("create-build-order", (_event, prefill: Prefill) => {
    requestBuildOrder(prefill);
  });

  ipcMain.handle("get-new-build-order-request", () => {
    return state.newBuildOrderRequest;
  });

  ipcMain.on("set-click-through", (_event, clickThrough: boolean) => {
    setPickerClickThrough(clickThrough);
  });

  ipcMain.handle("get-build-order-view", () => state.buildOrderView);

  ipcMain.on("set-build-order-view", (_event, view: unknown) => {
    state.buildOrderView = view;
    windows.buildOrder?.webContents.send("build-order-view-changed", view);
    windows.overview?.webContents.send("build-order-view-changed", view);

    // The button is gone, so it won't tell when it stops being hovered. A pinned
    // overview comes back along with the build order.
    if (view === null) {
      setOverviewHovered(false);
    }
  });

  ipcMain.on(
    "set-build-order-rects",
    (_event, rects: BuildOrderRects | null) => {
      setBuildOrderRects(rects);
    },
  );

  ipcMain.handle("get-overview-mode", () => state.overviewMode);
  ipcMain.handle("get-overview-columns", () => state.overviewColumns);
  ipcMain.on("toggle-overview", toggleOverviewPinned);
  ipcMain.on("close-overview", closeOverview);

  ipcMain.on("set-overview-hovered", (_event, hovered: boolean) => {
    setOverviewHovered(hovered);
  });

  ipcMain.on("set-overview-columns", (_event, columns: OverviewColumns) => {
    setOverviewColumns(columns);
  });

  ipcMain.on("set-overview-layout", (_event, layout: OverviewLayout) => {
    setOverviewLayout(layout);
  });

  ipcMain.handle("get-build-order-layout", () => state.buildOrderLayout);
}
