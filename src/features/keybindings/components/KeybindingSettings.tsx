import {
  defaultKeybindings,
  dismissTaskActions,
  KeybindingAction,
  keybindingActions,
} from "@main/features/keybindings/keybindings";
import { useKeybindings } from "../hooks/useKeybindings";
import { useKeyRecorder } from "../hooks/useKeyRecorder";
import { KeybindingRow } from "./KeybindingRow";

type Group = {
  title: string;
  actions: readonly KeybindingAction[];
};

const groups: Group[] = [
  {
    title: "Overlays",
    actions: ["toggleHidden"],
  },
  {
    title: "Build order",
    actions: ["nextStep", "previousStep", "togglePicker"],
  },
  {
    title: "Background tasks",
    actions: dismissTaskActions,
  },
];

export function KeybindingSettings() {
  const keybindings = useKeybindings();
  const { recording, error, record } = useKeyRecorder();

  const isDefault = keybindingActions.every((action) => {
    return keybindings[action] === defaultKeybindings[action];
  });

  const reset = () => {
    record(null);
    window.ipcRenderer.send("reset-keybindings");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-2">
        {groups.map(({ title, actions }) => (
          <section key={title}>
            <h3 className="px-2 py-1 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              {title}
            </h3>
            <ul className="flex flex-col gap-0.5">
              {actions.map((action) => (
                <KeybindingRow
                  key={action}
                  action={action}
                  accelerator={keybindings[action]}
                  recording={action === recording}
                  error={error}
                  onClick={() => record(action === recording ? null : action)}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <footer className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-2 text-xs text-white/60">
        <span>
          {recording ? "Esc to cancel" : "Click a keybinding to change it"}
        </span>
        <button
          onClick={reset}
          disabled={isDefault}
          className="rounded-md px-2 py-1 font-semibold text-white/80 ring-1 ring-white/20 enabled:hover:bg-white/10 enabled:hover:text-white disabled:opacity-40"
        >
          Reset to defaults
        </button>
      </footer>
    </div>
  );
}
