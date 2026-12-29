import type { OverviewColumns } from "@main/features/overlay/types";
import { useIpcState } from "@/shared/hooks/useIpcState";

export function useOverviewColumns(): OverviewColumns {
  return useIpcState<OverviewColumns>(
    "get-overview-columns",
    "overview-columns-changed",
    2,
  );
}
