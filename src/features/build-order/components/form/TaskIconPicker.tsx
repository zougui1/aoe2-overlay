import {
  KeyboardEvent,
  RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { taskIconKeys, taskInfos } from "../../data/taskInfos";
import { taskIcons } from "../../lib/icons";
import type { TaskIcon } from "../../types";

type Props = {
  anchorRef: RefObject<HTMLButtonElement | null>;
  selected?: TaskIcon;
  /** Called with undefined when the selected icon is picked again. */
  onPick: (icon: TaskIcon | undefined) => void;
  onClose: () => void;
};

const COLUMNS = 7;
/** Space around the popup, in pixels. */
const GAP = 6;

const arrowOffsets: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -COLUMNS,
  ArrowDown: COLUMNS,
};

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
        top: fitsBelow ? below : anchor.top - GAP - height,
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

    const offset = arrowOffsets[event.key];

    if (!offset) {
      return;
    }

    event.preventDefault();

    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const focusedIndex = buttons.findIndex((button) => {
      return button === document.activeElement;
    });

    buttons[focusedIndex + offset]?.focus();
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Pick an icon"
      style={{ ...position, gridTemplateColumns: `repeat(${COLUMNS}, auto)` }}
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
      className="fixed z-20 grid gap-1 rounded-md border border-white/15 bg-neutral-900 p-1.5 shadow-lg shadow-black/50"
    >
      {taskIconKeys.map((icon) => (
        <button
          key={icon}
          onClick={() => onPick(icon === selected ? undefined : icon)}
          aria-pressed={icon === selected}
          aria-label={taskInfos[icon].label}
          title={taskInfos[icon].label}
          className={`flex size-9 items-center justify-center rounded-md outline-none hover:bg-amber-300/15 focus:bg-amber-300/15 ${icon === selected ? "ring-1 ring-amber-300/40" : ""}`}
        >
          <img src={taskIcons[icon]} className="icon size-7 object-contain" />
        </button>
      ))}
    </div>
  );
}
