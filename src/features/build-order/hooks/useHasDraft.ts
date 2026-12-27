import { useSyncExternalStore } from "react";
import { loadDraft } from "../lib/draft/storage";

// The storage event only fires for changes made by other windows. That's enough
// for the picker, since the form is in the settings window.
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);

  return () => window.removeEventListener("storage", onChange);
}

function hasDraft(): boolean {
  return loadDraft() !== null;
}

/** Whether a new build order was started but not saved yet. */
export function useHasDraft(): boolean {
  return useSyncExternalStore(subscribe, hasDraft);
}
