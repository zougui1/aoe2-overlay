import { getActiveTheme, Panel } from "@main/features/appearance/appearance";
import type { ReactNode } from "react";
import { useAppearance } from "../hooks/useAppearance";
import { getThemeStyle } from "../lib/getThemeStyle";

type Props = {
  panel: Panel;
  children: ReactNode;
};

/** Applies the theme to an overlay. The settings always keep the default one. */
export function ThemedPanel({ panel, children }: Props) {
  const appearance = useAppearance();
  const { colors } = getActiveTheme(appearance);

  return (
    <div
      className="contents text-content"
      style={getThemeStyle(colors, appearance.transparency[panel])}
    >
      {children}
    </div>
  );
}
