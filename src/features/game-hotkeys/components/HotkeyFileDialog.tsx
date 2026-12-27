import { useEffect, useRef, useState } from "react";

type Props = {
  onClose: () => void;
};

type PickResult = {
  picked: boolean;
  error: string | null;
};

const isLinux = navigator.userAgent.includes("Linux");

const gameFolder = isLinux
  ? "<Steam library>/steamapps/compatdata/813780/pfx/drive_c/users/steamuser/Games/Age of Empires 2 DE"
  : "C:\\Users\\<your name>\\Games\\Age of Empires 2 DE";

export function HotkeyFileDialog({ onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ref.current?.open) {
      ref.current?.showModal();
    }
  }, []);

  const browse = async () => {
    setError(null);

    const result: PickResult =
      await window.ipcRenderer.invoke("pick-hotkey-file");

    if (result.error) {
      setError(result.error);
    } else if (result.picked) {
      onClose();
    }
  };

  const detect = async () => {
    const found: boolean =
      await window.ipcRenderer.invoke("detect-hotkey-file");

    if (found) {
      onClose();
    } else {
      setError("No hotkey file was found, you have to browse to it");
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="hotkey-file-title"
      onClose={onClose}
      onKeyDown={(event) => {
        // Escape should only close this dialog, not the settings.
        if (event.key === "Escape") {
          event.stopPropagation();
        }
      }}
      className="m-auto w-[36rem] rounded-lg border border-white/10 bg-neutral-900 p-4 text-white backdrop:bg-black/60"
    >
      <h2
        id="hotkey-file-title"
        className="text-sm font-semibold text-amber-300"
      >
        Load your Age of Empires II hotkey file
      </h2>

      <ol className="mt-2 flex list-decimal flex-col gap-2 pl-5 text-[13px] text-white/80">
        <li>
          Go to the game's folder:
          <code className="mt-1 block rounded bg-black/40 px-2 py-1 text-xs break-all text-white select-all">
            {gameFolder}
          </code>
          {isLinux && (
            <span className="text-xs text-white/60">
              Steam's default library is ~/.local/share/Steam. The folder can be
              hidden, Ctrl+H shows it in most file pickers.
            </span>
          )}
        </li>
        <li>
          Open the folder named with a long number, which is your account's id,
          then <b>profile</b>.
        </li>
        <li>
          Pick the <b>.hkp</b> file named after your hotkey profile, like{" "}
          <b>Hotkeys.hkp</b>. Leave its <b>Base.hkp</b> where it is, in the
          folder of the same name: it has the other half of the hotkeys and is
          loaded with it.
        </li>
      </ol>

      {error && (
        <p role="alert" className="mt-3 text-[13px] break-words text-red-300">
          {error}
        </p>
      )}

      <div className="mt-4 flex justify-end gap-2 text-[13px] font-semibold">
        <button
          onClick={onClose}
          className="rounded-md px-3 py-1.5 ring-1 ring-white/20 hover:bg-white/10"
        >
          Cancel
        </button>
        <button
          onClick={detect}
          className="rounded-md px-3 py-1.5 ring-1 ring-white/20 hover:bg-white/10"
        >
          Detect automatically
        </button>
        <button
          autoFocus
          onClick={browse}
          className="rounded-md bg-amber-300/15 px-3 py-1.5 ring-1 ring-amber-300/40 hover:bg-amber-300/25"
        >
          Browse…
        </button>
      </div>
    </dialog>
  );
}
