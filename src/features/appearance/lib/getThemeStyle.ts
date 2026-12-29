import { defaultTheme, ThemeColors } from "@main/features/appearance/themes";
import type { CSSProperties } from "react";

/** Picks what's readable on top of a color. */
function getContrastColor(color: string): string {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    return parseInt(color.slice(start, start + 2), 16);
  });

  const brightness = red * 0.299 + green * 0.587 + blue * 0.114;

  return brightness > 140 ? "#000000" : "#ffffff";
}

/** Overrides the colors defined in index.css. */
export function getThemeStyle(
  { accent, background, text }: ThemeColors,
  transparency: number,
): CSSProperties {
  const style: Record<string, string> = {
    "--color-surface": background,
    "--color-content": text,
    "--panel-opacity": `${100 - transparency}%`,
  };

  // The default accent has its own shades.
  if (accent !== defaultTheme.colors.accent) {
    style["--color-accent"] = accent;
    style["--color-accent-soft"] = `color-mix(in oklab, ${accent} 65%, ${text})`;
    style["--color-accent-strong"] = accent;
    style["--color-on-accent"] = getContrastColor(accent);
  }

  return style as CSSProperties;
}
