import {
  colorKeys,
  Theme,
  ThemeColors,
} from "@main/features/appearance/themes";
import { useState } from "react";
import { DeleteThemeDialog } from "./DeleteThemeDialog";

type Props = {
  theme: Theme;
  onColorsChange: (colors: ThemeColors) => void;
  /** Only for the themes of the user. */
  onRename?: (name: string) => void;
  onDelete?: () => void;
  /** Only for the built-in themes that were changed. */
  onReset?: () => void;
};

const colorLabels: Record<keyof ThemeColors, string> = {
  accent: "Accent",
  background: "Background",
  text: "Text",
};

export function ThemeEditor({
  theme,
  onColorsChange,
  onRename,
  onDelete,
  onReset,
}: Props) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <div className="mt-3 flex min-h-8 flex-wrap items-center gap-x-6 gap-y-2">
      {onRename && (
        <input
          type="text"
          aria-label="Theme name"
          placeholder="Theme name"
          maxLength={30}
          value={theme.name}
          onChange={(event) => onRename(event.target.value)}
          className="w-44 rounded-md bg-black/40 px-2 py-1 text-[13px] text-white ring-1 ring-white/15 outline-none placeholder:text-white/50 focus:ring-amber-300/50"
        />
      )}

      {colorKeys.map((key) => (
        <label
          key={key}
          className="flex items-center gap-2 text-[13px] text-white/80"
        >
          <input
            type="color"
            value={theme.colors[key]}
            onChange={(event) => {
              onColorsChange({ ...theme.colors, [key]: event.target.value });
            }}
            className="h-7 w-10 cursor-pointer rounded bg-transparent"
          />
          {colorLabels[key]}
        </label>
      ))}

      {onReset && (
        <button
          onClick={onReset}
          className="ml-auto rounded-md px-3 py-1 text-xs font-semibold text-white/80 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"
        >
          Reset {theme.name}
        </button>
      )}

      {onDelete && (
        <button
          onClick={() => setConfirmingDelete(true)}
          className="ml-auto rounded-md bg-red-600/60 px-3 py-1 text-xs font-semibold ring-1 ring-red-400/60 hover:bg-red-600/80"
        >
          Delete
        </button>
      )}

      {onDelete && confirmingDelete && (
        <DeleteThemeDialog
          name={theme.name.trim() || "Unnamed"}
          onClose={() => setConfirmingDelete(false)}
          onConfirm={onDelete}
        />
      )}
    </div>
  );
}
