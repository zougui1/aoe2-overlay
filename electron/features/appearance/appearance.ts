import {
  builtInThemes,
  defaultTheme,
  isSameColors,
  Theme,
  ThemeColors,
} from "./themes";

/** The panels that have their own background. */
export const panels = ["picker", "buildOrder", "overview", "hotkeys"] as const;

export type Panel = (typeof panels)[number];

export type Appearance = {
  /** The theme in use. */
  themeId: string;
  /** Colors of the built-in themes the user changed, by theme id. */
  changedThemes: Record<string, ThemeColors>;
  customThemes: Theme[];
  /** From 0 (solid) to 100 (see-through). */
  transparency: Record<Panel, number>;
};

export const defaultAppearance: Appearance = {
  themeId: defaultTheme.id,
  changedThemes: {},
  customThemes: [],
  transparency: { picker: 40, buildOrder: 50, overview: 20, hotkeys: 40 },
};

/** All the themes, with the changes of the user. */
export function getThemes({
  changedThemes,
  customThemes,
}: Pick<Appearance, "changedThemes" | "customThemes">): Theme[] {
  const builtIn = builtInThemes.map((theme) => {
    return { ...theme, colors: changedThemes[theme.id] ?? theme.colors };
  });

  return [...builtIn, ...customThemes];
}

export function getActiveTheme(appearance: Appearance): Theme {
  const themes = getThemes(appearance);

  return themes.find(({ id }) => id === appearance.themeId) ?? themes[0];
}

function parseColor(saved: unknown, fallback: string): string {
  const valid = typeof saved === "string" && /^#[\da-f]{6}$/i.test(saved);

  return valid ? saved.toLowerCase() : fallback;
}

function parseTransparency(saved: unknown, fallback: number): number {
  if (typeof saved !== "number" || !Number.isFinite(saved)) {
    return fallback;
  }

  return Math.max(0, Math.min(100, Math.round(saved)));
}

function parseColors(
  saved: Partial<ThemeColors> | null | undefined,
  fallback: ThemeColors,
): ThemeColors {
  return {
    accent: parseColor(saved?.accent, fallback.accent),
    background: parseColor(saved?.background, fallback.background),
    text: parseColor(saved?.text, fallback.text),
  };
}

function parseCustomThemes(saved: unknown): Theme[] {
  if (!Array.isArray(saved)) {
    return [];
  }

  return saved.flatMap((theme: Partial<Theme> | null) => {
    if (typeof theme?.id !== "string" || typeof theme.name !== "string") {
      return [];
    }

    const colors = parseColors(theme.colors, defaultTheme.colors);

    return [{ id: theme.id, name: theme.name, colors }];
  });
}

/** Replaces anything missing or invalid by its default. */
export function parseAppearance(
  saved: Partial<Appearance> | undefined,
): Appearance {
  const changedThemes: Record<string, ThemeColors> = {};

  for (const { id, colors } of builtInThemes) {
    const changed = parseColors(saved?.changedThemes?.[id], colors);

    if (!isSameColors(changed, colors)) {
      changedThemes[id] = changed;
    }
  }

  const transparency = { ...defaultAppearance.transparency };

  for (const panel of panels) {
    transparency[panel] = parseTransparency(
      saved?.transparency?.[panel],
      transparency[panel],
    );
  }

  const customThemes = parseCustomThemes(saved?.customThemes);
  const themes = getThemes({ changedThemes, customThemes });
  const active = themes.find(({ id }) => id === saved?.themeId);

  return {
    themeId: active?.id ?? defaultTheme.id,
    changedThemes,
    customThemes,
    transparency,
  };
}
