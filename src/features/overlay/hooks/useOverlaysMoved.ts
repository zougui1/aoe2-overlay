import { useIpcState } from "@/shared/hooks/useIpcState";

export function useOverlaysMoved(): boolean {
  return useIpcState("get-overlays-moved", "overlays-moved-changed", false);
}
