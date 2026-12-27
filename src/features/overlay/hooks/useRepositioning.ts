import { useIpcState } from "@/shared/hooks/useIpcState";

export function useRepositioning(): boolean {
  return useIpcState("get-repositioning", "repositioning-changed", false);
}
