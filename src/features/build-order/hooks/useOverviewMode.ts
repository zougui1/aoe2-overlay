import type { OverviewMode } from "@main/features/overlay/types";
import { useIpcState } from "@/shared/hooks/useIpcState";

export function useOverviewMode(): OverviewMode {
  return useIpcState<OverviewMode>(
    "get-overview-mode",
    "overview-mode-changed",
    "closed",
  );
}
