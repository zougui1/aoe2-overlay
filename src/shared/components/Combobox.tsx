import {
  Fragment,
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { matchesSearch } from "../lib/matchesSearch";

export type ComboboxOption<Value extends string = string> = {
  value: Value;
  label: string;
  /** Other names it can be searched by. */
  aliases?: readonly string[];
  icon?: string;
  /** Options of the same group have to follow each other. */
  group?: string;
};

type Row<Value extends string> = ComboboxOption<Value> & {
  /** Set on the row that creates a value from the typed text. */
  isNew?: boolean;
};

type Props<Value extends string> = {
  label: string;
  placeholder: string;
  options: ComboboxOption<Value>[];
  selected: Value[];
  onChange: (selected: Value[]) => void;
  /** Turns the typed text into a value. Custom values are disabled without it. */
  onCreate?: (text: string) => Value;
  /** Group of the custom values. */
  createGroup?: string;
};

export function Combobox<Value extends string>({
  label,
  placeholder,
  options,
  selected,
  onChange,
  onCreate,
  createGroup,
}: Props<Value>) {
  const id = useId();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  // Row picked with the arrow keys or the mouse.
  const [highlight, setHighlight] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const text = search.trim().replace(/\s+/g, " ");

  const getLabel = (value: Value) => {
    return options.find((option) => option.value === value)?.label ?? value;
  };

  const isTyped = (name: string) => {
    return name.toLowerCase() === text.toLowerCase();
  };

  const isTypedOption = ({ label, aliases = [] }: ComboboxOption<Value>) => {
    return [label, ...aliases].some(isTyped);
  };

  const exists =
    options.some(isTypedOption) ||
    selected.some((value) => isTyped(getLabel(value)));

  const rows: Row<Value>[] = options.filter((option) => {
    const names = [option.label, ...(option.aliases ?? [])];

    return !selected.includes(option.value) && matchesSearch(search, names);
  });

  // An option typed in full gets highlighted rather than the first match.
  const typedIndex = rows.findIndex(isTypedOption);

  if (onCreate && text && !exists) {
    rows.push({
      value: onCreate(text),
      label: text,
      group: createGroup,
      isNew: true,
    });
  }

  const highlighted = Math.min(
    highlight ?? Math.max(0, typedIndex),
    rows.length - 1,
  );

  useEffect(() => {
    if (open) {
      listRef.current
        ?.querySelector('[aria-selected="true"]')
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [open, highlighted]);

  const changeSearch = (value: string) => {
    setSearch(value);
    setHighlight(null);
  };

  const add = (value: Value) => {
    onChange([...selected, value]);
    changeSearch("");
  };

  const remove = (value: Value) => {
    onChange(selected.filter((other) => other !== value));
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();

        if (!open) {
          setOpen(true);
        } else if (rows.length > 0) {
          const offset = event.key === "ArrowDown" ? 1 : -1;

          setHighlight((highlighted + offset + rows.length) % rows.length);
        }

        break;
      }

      case "Enter":
        if (open && rows[highlighted]) {
          add(rows[highlighted].value);
        }

        break;

      case "Escape":
        // Only close the list, not the form it's in.
        if (open) {
          event.stopPropagation();
          setOpen(false);
        }

        break;

      case "Backspace":
        if (!search && selected.length > 0) {
          remove(selected[selected.length - 1]);
        }

        break;
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-white/80">
        {label}
      </label>
      <div className="relative">
        <div
          onMouseDown={(event) => {
            if (event.target !== inputRef.current) {
              event.preventDefault();
              inputRef.current?.focus();
            }
          }}
          className="flex cursor-text flex-wrap items-center gap-1 rounded-md bg-black/40 p-1 ring-1 ring-white/15 focus-within:ring-amber-300/50"
        >
          {selected.map((value) => (
            <span
              key={value}
              className="flex max-w-full items-center gap-0.5 rounded bg-amber-300/15 py-0.5 pr-0.5 pl-1.5 text-xs text-amber-100"
            >
              <span className="truncate">{getLabel(value)}</span>
              <button
                onClick={() => remove(value)}
                aria-label={`Remove ${getLabel(value)}`}
                className="rounded px-1 text-white/60 hover:bg-white/10 hover:text-white"
              >
                ×
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={
              open && rows.length > 0 ? `${id}-${highlighted}` : undefined
            }
            autoComplete="off"
            value={search}
            placeholder={selected.length === 0 ? placeholder : ""}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onBlur={() => {
              setOpen(false);
              changeSearch("");
            }}
            onChange={(event) => {
              changeSearch(event.target.value);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            className="min-w-16 flex-1 bg-transparent px-1 py-0.5 text-[13px] outline-none placeholder:text-white/50"
          />
        </div>
        {open && (
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            // Keeps the focus in the input, even when using the scrollbar.
            onMouseDown={(event) => event.preventDefault()}
            className="scrollbar absolute inset-x-0 top-full z-10 mt-1 max-h-48 overflow-y-auto rounded-md border border-white/15 bg-neutral-900 p-1 shadow-lg shadow-black/50"
          >
            {rows.map((option, index) => (
              <Fragment
                key={`${option.isNew ? "new" : "option"}-${option.value}`}
              >
                {option.group && option.group !== rows[index - 1]?.group && (
                  <li
                    role="presentation"
                    className="px-2 pt-1.5 pb-0.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase"
                  >
                    {option.group}
                  </li>
                )}
                <li
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={index === highlighted}
                  onMouseMove={() => setHighlight(index)}
                  onClick={() => add(option.value)}
                  className={`flex scroll-mt-7 cursor-pointer items-center gap-2 rounded px-2 py-1 text-[13px] ${index === highlighted ? "bg-amber-300/15" : ""}`}
                >
                  {option.icon && (
                    <img src={option.icon} className="icon size-4 shrink-0" />
                  )}
                  <span className="truncate">
                    {option.isNew ? `Create "${option.label}"` : option.label}
                  </span>
                </li>
              </Fragment>
            ))}
            {rows.length === 0 && (
              <li className="px-2 py-1 text-[13px] text-white/60">
                {text && exists ? "Already added" : "Nothing to pick"}
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
