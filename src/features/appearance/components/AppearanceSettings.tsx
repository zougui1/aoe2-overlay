import type { Appearance } from "@main/features/appearance/appearance";
import { useState } from "react";
import { useOverviewColumns } from "@/features/build-order/hooks/useOverviewColumns";
import { Switch } from "@/shared/components/Switch";
import { useAppearance } from "../hooks/useAppearance";
import { ThemeSettings } from "./ThemeSettings";
import { TransparencySettings } from "./TransparencySettings";

export function AppearanceSettings() {
  const saved = useAppearance();
  // Going through the main process is too slow to follow a slider being dragged.
  const [changed, setChanged] = useState<Appearance | null>(null);
  const appearance = changed ?? saved;
  const overviewColumns = useOverviewColumns();

  const change = (changes: Partial<Appearance>) => {
    const newAppearance = { ...appearance, ...changes };

    setChanged(newAppearance);
    window.ipcRenderer.send("set-appearance", newAppearance);
  };

  return (
    <div className="scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-2">
      <ThemeSettings appearance={appearance} onChange={change} />
      <TransparencySettings
        transparency={appearance.transparency}
        onChange={(transparency) => change({ transparency })}
      />
      <Switch
        label="Two-column overview"
        description="Show the build order overview in two columns instead of one"
        checked={overviewColumns === 2}
        onChange={(twoColumns) => {
          window.ipcRenderer.send("set-overview-columns", twoColumns ? 2 : 1);
        }}
      />
    </div>
  );
}
