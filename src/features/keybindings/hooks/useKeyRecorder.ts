import type { KeybindingAction } from "@main/features/keybindings/keybindings";
import { useEffect, useState } from "react";
import { getAccelerator } from "../lib/accelerators";
import { useSuspendedKeybindings } from "./useSuspendedKeybindings";

type KeyRecorder = {
  /** The action waiting for its new keys. */
  recording: KeybindingAction | null;
  error: string | null;
  record: (action: KeybindingAction | null) => void;
};

/** Assigns the next pressed keys to the action being recorded. */
export function useKeyRecorder(): KeyRecorder {
  const [recording, setRecording] = useState<KeybindingAction | null>(null);
  const [error, setError] = useState<string | null>(null);

  const record = (action: KeybindingAction | null) => {
    setError(null);
    setRecording(action);
  };

  useSuspendedKeybindings(recording !== null);

  useEffect(() => {
    if (!recording) {
      return;
    }

    let active = true;

    const stop = () => {
      setError(null);
      setRecording(null);
    };

    const handleKeyDown = async (event: KeyboardEvent) => {
      // The keys are only recorded, Escape shouldn't close the settings.
      event.preventDefault();
      event.stopPropagation();

      if (event.repeat) {
        return;
      }

      if (event.key === "Escape") {
        stop();
        return;
      }

      const result = getAccelerator(event);

      if (!result) {
        return;
      }

      if ("error" in result) {
        setError(result.error);
        return;
      }

      const saveError: string | null = await window.ipcRenderer.invoke(
        "set-keybinding",
        recording,
        result.accelerator,
      );

      if (!active) {
        return;
      }

      if (saveError) {
        setError(saveError);
      } else {
        stop();
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("blur", stop);

    return () => {
      active = false;
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("blur", stop);
    };
  }, [recording]);

  return { recording, error, record };
}
