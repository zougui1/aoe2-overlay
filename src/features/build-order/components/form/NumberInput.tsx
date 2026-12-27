import { forwardRef } from "react";

type Props = {
  label: string;
  prefix?: string;
  icon?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

export const NumberInput = forwardRef<HTMLInputElement, Props>(
  function NumberInput(
    { label, prefix, icon, placeholder, value, onChange },
    ref,
  ) {
    return (
      <label
        title={label}
        className="flex shrink-0 items-center gap-1 rounded-md bg-black/40 px-1.5 py-1 text-[13px] ring-1 ring-white/15 focus-within:ring-amber-300/50"
      >
        {icon && <img src={icon} className="icon size-4" />}
        {prefix && <span className="text-xs text-white/60">{prefix}</span>}
        <input
          ref={ref}
          inputMode="numeric"
          maxLength={3}
          aria-label={label}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
          className="w-7 bg-transparent text-center tabular-nums outline-none placeholder:text-white/45"
        />
      </label>
    );
  },
);
