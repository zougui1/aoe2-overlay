import {
  Appearance,
  defaultAppearance,
} from "@main/features/appearance/appearance";
import { useIpcState } from "@/shared/hooks/useIpcState";

export function useAppearance(): Appearance {
  return useIpcState(
    "get-appearance",
    "appearance-changed",
    defaultAppearance,
  );
}
