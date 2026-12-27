import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export function Kbd({ children }: Props) {
  return (
    <kbd className="rounded border border-white/25 bg-black/40 px-1 font-sans text-[10px] font-semibold text-white">
      {children}
    </kbd>
  );
}
