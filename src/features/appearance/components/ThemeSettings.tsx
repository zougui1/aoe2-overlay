import {
  Appearance,
  getActiveTheme,
  getThemes,
} from "@main/features/appearance/appearance";
import {
  builtInThemes,
  defaultTheme,
  isSameColors,
  Theme,
  ThemeColors,
} from "@main/features/appearance/themes";
import { ThemeEditor } from "./ThemeEditor";

type Props = {
  appearance: Appearance;
  onChange: (changes: Partial<Appearance>) => void;
};

function getNewName(themes: Theme[]): string {
  let number = 1;

  while (themes.some(({ name }) => name === `Custom ${number}`)) {
    number += 1;
  }

  return `Custom ${number}`;
}

export function ThemeSettings({ appearance, onChange }: Props) {
  const { changedThemes, customThemes } = appearance;
  const themes = getThemes(appearance);
  const active = getActiveTheme(appearance);
  const builtIn = builtInThemes.find(({ id }) => id === active.id);

  const isChanged = (id: string) => id in changedThemes;

  const addTheme = () => {
    // Starts from the colors on screen.
    const theme: Theme = {
      id: crypto.randomUUID(),
      name: getNewName(themes),
      colors: active.colors,
    };

    onChange({ themeId: theme.id, customThemes: [...customThemes, theme] });
  };

  const changeCustomTheme = (changes: Partial<Theme>) => {
    onChange({
      customThemes: customThemes.map((theme) => {
        return theme.id === active.id ? { ...theme, ...changes } : theme;
      }),
    });
  };

  const resetTheme = () => {
    const remaining = { ...changedThemes };

    delete remaining[active.id];
    onChange({ changedThemes: remaining });
  };

  const changeColors = (colors: ThemeColors) => {
    if (!builtIn) {
      changeCustomTheme({ colors });
    } else if (isSameColors(colors, builtIn.colors)) {
      resetTheme();
    } else {
      onChange({ changedThemes: { ...changedThemes, [active.id]: colors } });
    }
  };

  const deleteTheme = () => {
    onChange({
      themeId: defaultTheme.id,
      customThemes: customThemes.filter(({ id }) => id !== active.id),
    });
  };

  return (
    <section aria-labelledby="theme-title" className="px-2 pt-1">
      <h3 id="theme-title" className="text-[13px] font-semibold">
        Theme
      </h3>
      <p className="text-xs text-white/60">The colors of the overlays</p>

      <div className="mt-2 grid grid-cols-3 gap-2">
        {themes.map((theme) => (
          <ThemeButton
            key={theme.id}
            theme={theme}
            changed={isChanged(theme.id)}
            selected={theme.id === active.id}
            onSelect={() => onChange({ themeId: theme.id })}
          />
        ))}
        <button
          onClick={addTheme}
          className="rounded-md border border-dashed border-white/30 px-3 py-2 text-[13px] font-semibold text-white/80 hover:bg-white/10 hover:text-white"
        >
          + New theme
        </button>
      </div>

      <ThemeEditor
        key={active.id}
        theme={active}
        onColorsChange={changeColors}
        onRename={builtIn ? undefined : (name) => changeCustomTheme({ name })}
        onDelete={builtIn ? undefined : deleteTheme}
        onReset={isChanged(active.id) ? resetTheme : undefined}
      />
    </section>
  );
}

type ThemeButtonProps = {
  theme: Theme;
  changed: boolean;
  selected: boolean;
  onSelect: () => void;
};

function ThemeButton({ theme, changed, selected, onSelect }: ThemeButtonProps) {
  const { accent, background, text } = theme.colors;

  return (
    <button
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex min-w-0 items-center gap-2 rounded-md px-3 py-2 text-[13px] font-semibold ring-1 ${selected ? "ring-2 ring-amber-300" : "ring-white/20 hover:ring-white/50"}`}
      style={{ backgroundColor: background, color: text }}
    >
      <span className="truncate">{theme.name.trim() || "Unnamed"}</span>
      {changed && (
        <span className="text-[11px] font-normal opacity-75">edited</span>
      )}
      <span
        className="ml-auto size-3.5 shrink-0 rounded-full"
        style={{ backgroundColor: accent }}
      />
    </button>
  );
}
