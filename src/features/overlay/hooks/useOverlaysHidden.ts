import { useIpcState } from "@/shared/hooks/useIpcState";

export function useOverlaysHidden(): boolean {
  return useIpcState("get-hidden", "hidden-changed", false);
}
