import {
  KeyboardEvent,
  RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  getGroupIcons,
  TaskGroup,
  taskGroups,
  taskInfos,
} from "../../data/taskInfos";
import { taskIcons } from "../../lib/icons";
import type { TaskIcon } from "../../types";

type Props = {
  anchorRef: RefObject<HTMLButtonElement | null>;
  selected?: TaskIcon;
  /** Called with undefined when the selected icon is picked again. */
  onPick: (icon: TaskIcon | undefined) => void;
  onClose: () => void;
};

const COLUMNS = 10;
/** Space around the popup, in pixels. */
const GAP = 6;

const groups = (Object.keys(taskGroups) as TaskGroup[]).map((group) => ({
  key: group,
  label: taskGroups[group],
  icons: getGroupIcons(group),
}));

/** The icons as they're laid out, each group starts on a new row. */
const iconRows = groups.flatMap(({ icons }) => {
  const rowCount = Math.ceil(icons.length / COLUMNS);

  return Array.from({ length: rowCount }, (_, row) => {
    return icons.slice(row * COLUMNS, (row + 1) * COLUMNS);
  });
});

const orderedIcons = iconRows.flat();

/** The icon an arrow key goes to, if any. */
function getNextIcon(icon: TaskIcon, key: string): TaskIcon | undefined {
  const index = orderedIcons.indexOf(icon);

  if (key === "ArrowLeft") {
    return orderedIcons[index - 1];
  }

  if (key === "ArrowRight") {
    return orderedIcons[index + 1];
  }

  const rowIndex = iconRows.findIndex((row) => row.includes(icon));
  const column = iconRows[rowIndex].indexOf(icon);
  const nextRow = iconRows[key === "ArrowUp" ? rowIndex - 1 : rowIndex + 1];

  // Rows can be shorter than the previous one.
  return nextRow?.[Math.min(column, nextRow.length - 1)];
}

export function TaskIconPicker({
  anchorRef,
  selected,
  onPick,
  onClose,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: 0, top: 0 });

  // The popup has a fixed position so the scrollable form doesn't clip it, which
  // means it has to be moved along with the button.
  useLayoutEffect(() => {
    const updatePosition = () => {
      if (!anchorRef.current || !ref.current) {
        return;
      }

      const anchor = anchorRef.current.getBoundingClientRect();
      const { height } = ref.current.getBoundingClientRect();
      const below = anchor.bottom + GAP;
      const fitsBelow = below + height + GAP <= window.innerHeight;

      setPosition({
        left: anchor.left,
        // It covers the button when there's no room on either side.
        top: fitsBelow ? below : Math.max(GAP, anchor.top - GAP - height),
      });
    };

    // Steps that were just added can be out of view.
    anchorRef.current?.scrollIntoView({ block: "nearest" });
    updatePosition();

    window.addEventListener("scroll", updatePosition, { capture: true });

    return () => {
      window.removeEventListener("scroll", updatePosition, { capture: true });
    };
  }, [anchorRef]);

  useEffect(() => {
    const popup = ref.current;
    const selectedButton = popup?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    );
    const button = selectedButton ?? popup?.querySelector("button");

    button?.focus({ preventScroll: true });
  }, []);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      // Without this, Escape would also close the form.
      event.stopPropagation();
      onClose();
      anchorRef.current?.focus();
      return;
    }

    if (!event.key.startsWith("Arrow")) {
      return;
    }

    event.preventDefault();

    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const focusedIndex = buttons.findIndex((button) => {
      return button === document.activeElement;
    });

    if (focusedIndex === -1) {
      return;
    }

    // The buttons are in the same order as the icons.
    const nextIcon = getNextIcon(orderedIcons[focusedIndex], event.key);

    if (nextIcon) {
      buttons[orderedIcons.indexOf(nextIcon)].focus();
    }
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Pick an icon"
      style={position}
      // Clicking between the icons shouldn't take the focus out of the popup.
      onMouseDown={(event) => event.preventDefault()}
      onBlur={(event) => {
        const focused = event.relatedTarget;
        const isInside = event.currentTarget.contains(focused);

        // The button already toggles the popup itself.
        if (!isInside && focused !== anchorRef.current) {
          onClose();
        }
      }}
      onKeyDown={handleKeyDown}
      className="fixed z-20 flex flex-col gap-2 rounded-md border border-white/15 bg-neutral-900 p-1.5 shadow-lg shadow-black/50"
    >
      {groups.map(({ key, label, icons }) => (
        <div key={key} role="group" aria-label={label}>
          <div className="px-1 pb-0.5 text-[10px] font-bold tracking-wider text-white/60 uppercase">
            {label}
          </div>
          <div
            style={{ gridTemplateColumns: `repeat(${COLUMNS}, auto)` }}
            className="grid justify-start gap-1"
          >
            {icons.map((icon) => (
              <button
                key={icon}
                onClick={() => onPick(icon === selected ? undefined : icon)}
                aria-pressed={icon === selected}
                aria-label={taskInfos[icon].label}
                title={taskInfos[icon].label}
                className={`flex size-9 items-center justify-center rounded-md outline-none hover:bg-amber-300/15 focus:bg-amber-300/15 ${icon === selected ? "ring-1 ring-amber-300/40" : ""}`}
              >
                <img
                  src={taskIcons[icon]}
                  className="icon size-7 object-contain"
                />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
