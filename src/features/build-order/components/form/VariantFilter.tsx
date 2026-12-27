type Props<Value extends string> = {
  label: string;
  getName: (value: Value) => string;
  options: Value[];
  selected: Value[];
  onChange: (selected: Value[]) => void;
};

/** Restricts a step to some of the civs or maps of the build order. */
export function VariantFilter<Value extends string>({
  label,
  getName,
  options,
  selected,
  onChange,
}: Props<Value>) {
  const toggle = (option: Value) => {
    if (selected.includes(option)) {
      onChange(selected.filter((other) => other !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  return (
    <div
      role="group"
      aria-label={label}
      className="ml-7 flex flex-wrap items-center gap-1 text-xs"
    >
      <span className="mr-1 text-white/70">{label}</span>
      <FilterButton
        name="All"
        pressed={selected.length === 0}
        onClick={() => onChange([])}
      />
      {options.map((option) => (
        <FilterButton
          key={option}
          name={getName(option)}
          pressed={selected.includes(option)}
          onClick={() => toggle(option)}
        />
      ))}
    </div>
  );
}

type FilterButtonProps = {
  name: string;
  pressed: boolean;
  onClick: () => void;
};

function FilterButton({ name, pressed, onClick }: FilterButtonProps) {
  return (
    <button
      aria-pressed={pressed}
      onClick={onClick}
      className={`rounded px-1.5 py-0.5 ring-1 ${pressed ? "bg-amber-300/15 text-amber-100 ring-amber-300/40" : "text-white/70 ring-white/15 hover:bg-white/10"}`}
    >
      {name}
    </button>
  );
}
