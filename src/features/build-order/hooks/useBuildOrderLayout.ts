import type { BuildOrderLayout } from "@main/features/overlay/types";
import { useIpcState } from "@/shared/hooks/useIpcState";

const initialLayout: BuildOrderLayout = {
  horizontal: "right",
  vertical: "bottom",
};

export function useBuildOrderLayout(): BuildOrderLayout {
  return useIpcState(
    "get-build-order-layout",
    "build-order-layout-changed",
    initialLayout,
  );
}

/** Classes of the flex container that fills the window. */
export function getLayoutClasses({
  horizontal,
  vertical,
}: BuildOrderLayout): string {
  const justify = horizontal === "left" ? "justify-start" : "justify-end";
  const align = vertical === "top" ? "items-start" : "items-end";

  return `${justify} ${align}`;
}
