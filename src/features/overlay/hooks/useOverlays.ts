import type { Overlays } from "@main/features/overlay/types";
import { useIpcState } from "@/shared/hooks/useIpcState";

export function useOverlays(): Overlays | null {
  return useIpcState<Overlays | null>("get-overlays", "overlays-changed", null);
}
