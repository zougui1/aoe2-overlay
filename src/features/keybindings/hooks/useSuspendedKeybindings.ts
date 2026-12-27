import { useEffect } from "react";

function setSuspended(suspended: boolean) {
  window.ipcRenderer.send("set-keybindings-suspended", suspended);
}

/**
 * Turns off the global keybindings while something is being edited, since this
 * window wouldn't receive their keys. They're back on when it loses the focus.
 */
export function useSuspendedKeybindings(editing: boolean) {
  useEffect(() => {
    if (!editing) {
      return;
    }

    const suspend = () => setSuspended(true);
    const resume = () => setSuspended(false);

    if (document.hasFocus()) {
      suspend();
    }

    window.addEventListener("focus", suspend);
    window.addEventListener("blur", resume);

    return () => {
      window.removeEventListener("focus", suspend);
      window.removeEventListener("blur", resume);
      resume();
    };
  }, [editing]);
}
