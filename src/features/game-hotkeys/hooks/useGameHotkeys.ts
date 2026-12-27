import type { GameHotkeys } from "@main/features/game-hotkeys/types";
import { useEffect, useState } from "react";

export function useGameHotkeys(): GameHotkeys | null {
  const [gameHotkeys, setGameHotkeys] = useState<GameHotkeys | null>(null);

  useEffect(() => {
    // Only the changed fields are sent, so the hotkeys keep the same reference
    // when something else changes and the long list doesn't have to render again.
    const unsubscribe = window.ipcRenderer.on(
      "game-hotkeys-changed",
      (_event, changes: Partial<GameHotkeys>) => {
        setGameHotkeys((current) => current && { ...current, ...changes });
      },
    );

    window.ipcRenderer.invoke("get-game-hotkeys").then(setGameHotkeys);

    return unsubscribe;
  }, []);

  return gameHotkeys;
}
