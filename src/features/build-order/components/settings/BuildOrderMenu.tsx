import { KeyboardEvent, useId, useRef } from "react";
import { DotsVertIcon } from "@/shared/components/DotsVertIcon";

type Props = {
  title: string;
  onDelete: () => void;
};

export function BuildOrderMenu({ title, onDelete }: Props) {
  const id = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);

  const handleKeyDown = (event: KeyboardEvent) => {
    // The browser closes the menu on Escape, the settings should stay open.
    if (event.key === "Escape") {
      event.stopPropagation();
    }

    if (event.key === "Tab") {
      menuRef.current?.hidePopover();
    }
  };

  return (
    <>
      <button
        popoverTarget={id}
        aria-haspopup="menu"
        aria-label={`Actions for ${title}`}
        className="shrink-0 rounded p-1 text-white/60 hover:bg-white/10 hover:text-white"
      >
        <DotsVertIcon className="size-4" />
      </button>
      {/* A popover isn't clipped by the scrollable list. It's anchored to the
          button that opens it. */}
      <div
        ref={menuRef}
        id={id}
        popover="auto"
        role="menu"
        aria-label={`Actions for ${title}`}
        onToggle={(event) => {
          if (event.newState === "open") {
            deleteRef.current?.focus();
          }
        }}
        onKeyDown={handleKeyDown}
        // Keeps the focus in the menu when clicking next to an item.
        onMouseDown={(event) => event.preventDefault()}
        className="inset-auto m-0 min-w-32 rounded-md border border-white/15 bg-neutral-900 p-1 text-white shadow-lg shadow-black/50 [position-area:bottom_span-left] [position-try-fallbacks:flip-block]"
      >
        <button
          ref={deleteRef}
          role="menuitem"
          onClick={() => {
            // Gives the focus back to the button before the dialog takes it.
            menuRef.current?.hidePopover();
            onDelete();
          }}
          className="w-full rounded px-2 py-1 text-left text-[13px] text-red-300 outline-none hover:bg-red-600/30 focus-visible:bg-red-600/30"
        >
          Delete
        </button>
      </div>
    </>
  );
}
