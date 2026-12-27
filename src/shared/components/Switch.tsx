type Props = {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function Switch({ label, description, checked, onChange }: Props) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-md px-2 py-2 text-left transition hover:bg-white/5"
    >
      <span className="flex min-w-0 flex-col">
        <span className="text-[13px] font-semibold">{label}</span>
        <span className="text-xs text-white/60">{description}</span>
      </span>
      <span
        className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${checked ? "bg-amber-400" : "bg-white/20"}`}
      >
        <span
          className={`size-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : ""}`}
        />
      </span>
    </button>
  );
}
