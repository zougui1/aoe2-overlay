import { AcceleratorKeys } from "@/features/keybindings/components/AcceleratorKeys";
import { useKeybindings } from "@/features/keybindings/hooks/useKeybindings";
import { Kbd } from "@/shared/components/Kbd";

export function PickerFooter() {
  const keybindings = useKeybindings();

  return (
    <footer className="mt-1 flex flex-col gap-1 border-t border-content/10 px-1 pt-1.5 pb-0.5 text-[10px] text-content/75">
      <div className="flex justify-center gap-2.5">
        <span>
          <Kbd>↑</Kbd> <Kbd>↓</Kbd> move
        </span>
        <span>
          <Kbd>Enter</Kbd> pick
        </span>
        <span>
          <Kbd>Esc</Kbd> back
        </span>
      </div>
      <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-1">
        <span>
          <AcceleratorKeys accelerator={keybindings.nextStep} /> next
        </span>
        <span>
          <AcceleratorKeys accelerator={keybindings.previousStep} /> prev
        </span>
        <span>
          <AcceleratorKeys accelerator={keybindings.togglePicker} /> builds
        </span>
        <span>
          <AcceleratorKeys accelerator={keybindings.toggleHidden} /> hide
        </span>
      </div>
    </footer>
  );
}
