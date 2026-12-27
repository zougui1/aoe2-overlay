import type { Rectangle } from "electron";
import { CSSProperties, ReactNode, useEffect, useState } from "react";

type Props = {
  children: ReactNode;
};

/** Fades out the part of an overlay that's in front of the settings. */
export function SettingsCover({ children }: Props) {
  const [covered, setCovered] = useState(false);
  // Not cleared once it's uncovered, the area still has to fade back in.
  const [area, setArea] = useState<Rectangle | null>(null);

  useEffect(() => {
    return window.ipcRenderer.on(
      "settings-cover-changed",
      (_event, cover: Rectangle | null) => {
        setCovered(cover !== null);

        if (cover) {
          setArea(cover);
        }
      },
    );
  }, []);

  const style = area
    ? ({
        "--cover": covered ? 1 : 0,
        maskPosition: `0 0, ${area.x}px ${area.y}px`,
        maskSize: `100% 100%, ${area.width}px ${area.height}px`,
      } as CSSProperties)
    : undefined;

  return (
    <div className="settings-cover fixed inset-0" style={style}>
      {children}
    </div>
  );
}
