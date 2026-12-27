import {
  defaultKeybindings,
  Keybindings,
} from "@main/features/keybindings/keybindings";
import { useIpcState } from "@/shared/hooks/useIpcState";

export function useKeybindings(): Keybindings {
  return useIpcState(
    "get-keybindings",
    "keybindings-changed",
    defaultKeybindings,
  );
}
