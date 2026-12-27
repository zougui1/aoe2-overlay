import { useEffect, useRef } from "react";

type Props = {
  onDismiss: () => void;
};

/** Shown instead of closing the settings when nothing would be left on screen. */
export function OverlaysOffDialog({ onDismiss }: Props) {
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
      aria-labelledby="overlays-off-title"
      aria-describedby="overlays-off-description"
      onClose={onDismiss}
      className="m-auto w-96 rounded-lg border border-white/10 bg-neutral-900 p-4 text-white backdrop:bg-black/60"
    >
      <h2
        id="overlays-off-title"
        className="text-sm font-semibold text-amber-300"
      >
        All overlays are toggled off
      </h2>
      <p
        id="overlays-off-description"
        className="mt-2 text-[13px] text-white/80"
      >
        Nothing would be left on screen. Do you want to cancel the overlay
        changes, or close the app completely?
      </p>
      <div className="mt-4 flex justify-end gap-2 text-[13px] font-semibold">
        <button
          onClick={() => window.ipcRenderer.send("cancel-overlay-changes")}
          className="rounded-md bg-amber-300/15 px-3 py-1.5 ring-1 ring-amber-300/40 hover:bg-amber-300/25"
        >
          Cancel changes
        </button>
        <button
          onClick={() => window.ipcRenderer.send("quit-app")}
          className="rounded-md bg-red-600/60 px-3 py-1.5 ring-1 ring-red-400/60 hover:bg-red-600/80"
        >
          Close app
        </button>
      </div>
    </dialog>
  );
}
