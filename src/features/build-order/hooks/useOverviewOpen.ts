import { useIpcState } from "@/shared/hooks/useIpcState";

export function useOverviewOpen(): boolean {
  return useIpcState("get-overview-open", "overview-open-changed", false);
}
