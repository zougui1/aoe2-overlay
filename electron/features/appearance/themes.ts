/** Colors of the overlays, in the #rrggbb format of color inputs. */
export type ThemeColors = {
  accent: string;
  background: string;
  text: string;
};

export type Theme = {
  id: string;
  name: string;
  colors: ThemeColors;
};

export const colorKeys = ["accent", "background", "text"] as const;

export const defaultTheme: Theme = {
  id: "gold",
  name: "Gold",
  colors: { accent: "#ffd230", background: "#000000", text: "#ffffff" },
};

export const builtInThemes: Theme[] = [
  defaultTheme,
  {
    id: "ocean",
    name: "Ocean",
    colors: { accent: "#7dd3fc", background: "#071526", text: "#f0f9ff" },
  },
  {
    id: "forest",
    name: "Forest",
    colors: { accent: "#86efac", background: "#06170d", text: "#f0fdf4" },
  },
  {
    id: "crimson",
    name: "Crimson",
    colors: { accent: "#fda4af", background: "#1f070c", text: "#fff1f2" },
  },
  {
    id: "royal",
    name: "Royal",
    colors: { accent: "#d8b4fe", background: "#150a26", text: "#faf5ff" },
  },
];

export function isSameColors(a: ThemeColors, b: ThemeColors): boolean {
  return colorKeys.every((key) => a[key] === b[key]);
}
