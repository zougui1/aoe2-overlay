import type { Overlays } from "@main/features/overlay/types";
import { useEffect } from "react";
import { useOverviewColumns } from "@/features/build-order/hooks/useOverviewColumns";
import { useOverlays } from "@/features/overlay/hooks/useOverlays";
import { useOverlaysMoved } from "@/features/overlay/hooks/useOverlaysMoved";
import { useRepositioning } from "@/features/overlay/hooks/useRepositioning";
import { Switch } from "@/shared/components/Switch";

function setRepositioning(repositioning: boolean) {
  window.ipcRenderer.send("set-repositioning", repositioning);
}

export function GeneralSettings() {
  const overlays = useOverlays();
  const repositioning = useRepositioning();
  const moved = useOverlaysMoved();
  const overviewColumns = useOverviewColumns();

  // Stop repositioning when switching to another section.
  useEffect(() => {
    return () => setRepositioning(false);
  }, []);

  if (!overlays) {
    return null;
  }

  const changeOverlays = (changes: Partial<Overlays>) => {
    window.ipcRenderer.send("set-overlays", { ...overlays, ...changes });
  };

  return (
    <div className="flex flex-col gap-0.5 p-2">
      <Switch
        label="Build orders overlay"
        description="The build order picker and its steps"
        checked={overlays.buildOrders}
        onChange={(buildOrders) => changeOverlays({ buildOrders })}
      />
      <Switch
        label="Hotkeys overlay"
        description="The list of in-game hotkeys"
        checked={overlays.hotkeys}
        onChange={(hotkeys) => changeOverlays({ hotkeys })}
      />
      <Switch
        label="Two-column overview"
        description="Show the build order overview in two columns instead of one"
        checked={overviewColumns === 2}
        onChange={(twoColumns) => {
          window.ipcRenderer.send("set-overview-columns", twoColumns ? 2 : 1);
        }}
      />

      <div
        className={`flex items-center justify-between gap-4 rounded-md px-2 py-2 ${
          repositioning
            ? "bg-amber-300/15 ring-1 ring-amber-300/40 ring-inset"
            : ""
        }`}
      >
        <div className="flex min-w-0 flex-col">
          <span className="text-[13px] font-semibold">Overlay positions</span>
          <span
            role="status"
            className={`text-xs ${repositioning ? "text-amber-200" : "text-white/60"}`}
          >
            {repositioning
              ? "Drag the overlays around to change their position, on any of your screens. The overview can be moved too if you clicked its button to keep it open. Their buttons and keybindings are off until you're done."
              : "Where the overlays are on your screens"}
          </span>
        </div>

        <div className="flex shrink-0 gap-2 text-xs font-semibold">
          {moved && (
            <button
              onClick={() => window.ipcRenderer.send("reset-overlay-positions")}
              className="rounded-md px-3 py-1 text-white/80 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"
            >
              Reset to defaults
            </button>
          )}
          <button
            onClick={() => setRepositioning(!repositioning)}
            disabled={!overlays.buildOrders && !overlays.hotkeys}
            className="rounded-md px-3 py-1 text-white/80 ring-1 ring-white/20 enabled:hover:bg-white/10 enabled:hover:text-white disabled:opacity-40"
          >
            {repositioning ? "Done" : "Reposition"}
          </button>
        </div>
      </div>
    </div>
  );
}
