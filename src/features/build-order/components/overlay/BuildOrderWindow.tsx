import type { ComponentProps } from "react";
import { DragSurface } from "@/features/overlay/components/DragSurface";
import { useIpcState } from "@/shared/hooks/useIpcState";
import {
  getLayoutClasses,
  useBuildOrderLayout,
} from "../../hooks/useBuildOrderLayout";
import { BuildOrderOverlay } from "./BuildOrderOverlay";

/** Sent by PickerWindow. Null when there's nothing to show. */
export type BuildOrderView = Omit<
  ComponentProps<typeof BuildOrderOverlay>,
  "layout"
> | null;

/** Separate from the picker, whose window can't stay above the game. */
export function BuildOrderWindow() {
  const layout = useBuildOrderLayout();
  const view = useIpcState<BuildOrderView>(
    "get-build-order-view",
    "build-order-view-changed",
    null,
  );

  return (
    <main className={`fixed inset-0 flex p-2 ${getLayoutClasses(layout)}`}>
      {view && (
        <div className="relative">
          <BuildOrderOverlay {...view} layout={layout} />
          <DragSurface overlay="buildOrders" />
        </div>
      )}
    </main>
  );
}
