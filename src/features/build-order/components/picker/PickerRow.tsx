import type { ReactNode } from "react";

type Props = {
  active: boolean;
  highlighted: boolean;
  onSelect: () => void;
  onHighlight: () => void;
  children: ReactNode;
};

function getBackground(active: boolean, highlighted: boolean): string {
  if (highlighted) {
    return "bg-amber-300/15";
  }

  return active ? "bg-amber-300/10" : "";
}

export function PickerRow({
  active,
  highlighted,
  onSelect,
  onHighlight,
  children,
}: Props) {
  return (
    <li>
      <button
        onClick={onSelect}
        onMouseMove={onHighlight}
        className={`flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left transition ${getBackground(active, highlighted)} ${active ? "ring-1 ring-amber-300/40" : ""}`}
      >
        {children}
      </button>
    </li>
  );
}
