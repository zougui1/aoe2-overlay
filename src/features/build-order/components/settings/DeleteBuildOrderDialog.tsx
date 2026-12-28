import { useEffect, useRef, useState } from "react";
import { clearDraft } from "../../lib/draft/storage";

type Props = {
  title: string;
  onClose: () => void;
  onDeleted: () => void;
};

/** Returns an error message, or null on success. */
async function deleteBuildOrder(title: string): Promise<string | null> {
  try {
    return await window.ipcRenderer.invoke("delete-build-order", title);
  } catch {
    return "Could not delete the build order";
  }
}

export function DeleteBuildOrderDialog({ title, onClose, onDeleted }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ref.current?.open) {
      ref.current?.showModal();
    }
  }, []);

  const confirm = async () => {
    setDeleting(true);
    setError(null);

    const deleteError = await deleteBuildOrder(title);

    if (deleteError) {
      setDeleting(false);
      setError(deleteError);
      return;
    }

    clearDraft(title);
    // Nothing else can be focused while the dialog is open.
    ref.current?.close();
    onDeleted();
  };

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby="delete-build-order-title"
      aria-describedby="delete-build-order-description"
      onClose={onClose}
      onKeyDown={(event) => {
        // Escape should only close this dialog, not the form or the settings.
        if (event.key === "Escape") {
          event.stopPropagation();
        }
      }}
      className="m-auto w-96 rounded-lg border border-white/10 bg-neutral-900 p-4 text-white backdrop:bg-black/60"
    >
      <h2
        id="delete-build-order-title"
        className="text-sm font-semibold text-amber-300"
      >
        Delete this build order?
      </h2>
      <p
        id="delete-build-order-description"
        className="mt-2 text-[13px] break-words text-white/80"
      >
        <b className="text-white">{title}</b> will be permanently deleted. This
        can't be undone.
      </p>

      {error && (
        <p role="alert" className="mt-3 text-[13px] break-words text-red-300">
          {error}
        </p>
      )}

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
          onClick={confirm}
          disabled={deleting}
          className="rounded-md bg-red-600/60 px-3 py-1.5 ring-1 ring-red-400/60 enabled:hover:bg-red-600/80 disabled:opacity-40"
        >
          Delete
        </button>
      </div>
    </dialog>
  );
}
