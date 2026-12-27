import { useIpcState } from "@/shared/hooks/useIpcState";
import type { BuildOrder } from "../types";

const noBuildOrders: BuildOrder[] = [];

export function useBuildOrders(): BuildOrder[] {
  return useIpcState("get-build-orders", "build-orders-changed", noBuildOrders);
}
