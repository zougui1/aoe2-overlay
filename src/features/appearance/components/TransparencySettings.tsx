import {
  Appearance,
  defaultAppearance,
  Panel,
  panels,
} from "@main/features/appearance/appearance";

type Props = {
  transparency: Appearance["transparency"];
  onChange: (transparency: Appearance["transparency"]) => void;
};

const panelLabels: Record<Panel, string> = {
  picker: "Build order picker",
  buildOrder: "Build order steps",
  overview: "Build order overview",
  hotkeys: "Hotkeys",
};

export function TransparencySettings({ transparency, onChange }: Props) {
  const changed = panels.some((panel) => {
    return transparency[panel] !== defaultAppearance.transparency[panel];
  });

  return (
    <section aria-labelledby="transparency-title" className="px-2">
      <div className="flex h-7 items-center justify-between">
        <h3 id="transparency-title" className="text-[13px] font-semibold">
          Background transparency
        </h3>
        {changed && (
          <button
            onClick={() => onChange(defaultAppearance.transparency)}
            className="rounded-md px-3 py-1 text-xs font-semibold text-white/80 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"
          >
            Reset to defaults
          </button>
        )}
      </div>
      <p className="text-xs text-white/60">
        How much of the game shows through each overlay
      </p>

      <div className="mt-1 flex flex-col">
        {panels.map((panel) => (
          <label
            key={panel}
            className="flex items-center gap-4 py-1.5 text-[13px] text-white/80"
          >
            <span className="w-40 shrink-0">{panelLabels[panel]}</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={transparency[panel]}
              onChange={(event) => {
                onChange({
                  ...transparency,
                  [panel]: event.target.valueAsNumber,
                });
              }}
              className="min-w-0 flex-1 cursor-pointer accent-amber-400"
            />
            <span className="w-10 shrink-0 text-right tabular-nums">
              {transparency[panel]}%
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
