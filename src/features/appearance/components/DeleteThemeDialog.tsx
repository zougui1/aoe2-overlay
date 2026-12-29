import { useEffect, useRef } from "react";

type Props = {
  name: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteThemeDialog({ name, onClose, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) {
      ref.current?.showModal();
    }
  }, []);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="delete-theme-title"
      aria-describedby="delete-theme-description"
      onClose={onClose}
      onKeyDown={(event) => {
        // Escape should only close this dialog, not the settings.
        if (event.key === "Escape") {
          event.stopPropagation();
        }
      }}
      className="m-auto w-96 rounded-lg border border-white/10 bg-neutral-900 p-4 text-white backdrop:bg-black/60"
    >
      <h2
        id="delete-theme-title"
        className="text-sm font-semibold text-amber-300"
      >
        Delete this theme?
      </h2>
      <p
        id="delete-theme-description"
        className="mt-2 text-[13px] break-words text-white/80"
      >
        <b className="text-white">{name}</b> will be permanently deleted. This
        can't be undone.
      </p>

      <div className="mt-4 flex justify-end gap-2 text-[13px] font-semibold">
        <button
          autoFocus
          // Closing it natively gives the focus back to the previous element.
          onClick={() => ref.current?.close()}
          className="rounded-md px-3 py-1.5 ring-1 ring-white/20 hover:bg-white/10"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="rounded-md bg-red-600/60 px-3 py-1.5 ring-1 ring-red-400/60 hover:bg-red-600/80"
        >
          Delete
        </button>
      </div>
    </dialog>
  );
}
