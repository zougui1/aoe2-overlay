import { useEffect, useRef } from "react";
import { AcceleratorKeys } from "@/features/keybindings/components/AcceleratorKeys";
import { useKeybindings } from "@/features/keybindings/hooks/useKeybindings";
import { DragSurface } from "@/features/overlay/components/DragSurface";
import { useOverlays } from "@/features/overlay/hooks/useOverlays";
import { useOverlaysHidden } from "@/features/overlay/hooks/useOverlaysHidden";
import { getHotkeyName } from "../data/hotkeyGroups";
import { useGameHotkeys } from "../hooks/useGameHotkeys";
import { HotkeyBindings } from "./HotkeyBindings";

const WINDOW_MARGIN = 8; // p-2

export function HotkeyOverlay() {
  const keybindings = useKeybindings();
  const enabled = useOverlays()?.hotkeys;
  const hidden = useOverlaysHidden() || !enabled;
  const gameHotkeys = useGameHotkeys();
  const ref = useRef<HTMLElement>(null);

  // The window is resized to fit the list.
  useEffect(() => {
    if (!ref.current) {
      return;
    }

    const observer = new ResizeObserver(([{ target }]) => {
      const { offsetHeight } = target as HTMLElement;

      window.ipcRenderer.send(
        "set-hotkeys-height",
        offsetHeight + 2 * WINDOW_MARGIN,
      );
    });

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  return (
    <main className={`fixed inset-0 p-2 ${hidden ? "invisible" : ""}`}>
      <div className="relative">
        <section
          ref={ref}
          className="text-outline overflow-hidden rounded-lg panel-background ring-1 ring-content/10"
        >
          {/* The settings button is in another window, see HotkeySettingsButton. */}
          <header className="px-2.5 pt-2 pb-1">
            <h1 className="text-[11px] font-bold tracking-wider text-accent uppercase">
              Hotkeys
            </h1>
          </header>

          {gameHotkeys && !gameHotkeys.readAt && (
            <p className="px-2.5 py-1.5 text-[13px] text-accent-soft">
              Load your hotkey file in the settings to see the keys
            </p>
          )}

          {gameHotkeys?.selected.length === 0 && (
            <p className="px-2.5 py-1.5 text-[13px] text-content/75">
              Pick the hotkeys to show here in the settings
            </p>
          )}

          <ul className="flex flex-col">
            {gameHotkeys?.selected.map((id) => (
              <li
                key={id}
                className="flex items-center justify-between gap-3 px-2.5 py-1.5 text-[15px] leading-tight text-content even:bg-content/5"
              >
                <span className="truncate">{getHotkeyName(id)}</span>
                {gameHotkeys.readAt && (
                  <span className="[&_kbd]:text-xs">
                    <HotkeyBindings
                      bindings={
                        gameHotkeys.hotkeys.find((hotkey) => hotkey.id === id)
                          ?.bindings
                      }
                    />
                  </span>
                )}
              </li>
            ))}
          </ul>

          <footer className="flex justify-center border-t border-content/10 px-2.5 py-1.5 text-[10px] text-content/75">
            <span>
              <AcceleratorKeys accelerator={keybindings.toggleHidden} /> hide
            </span>
          </footer>
        </section>

        <DragSurface overlay="hotkeys" />
      </div>
    </main>
  );
}
