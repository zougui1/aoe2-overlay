import { SettingsButton } from "@/features/overlay/components/SettingsButton";
import { useOverlays } from "@/features/overlay/hooks/useOverlays";
import { useOverlaysHidden } from "@/features/overlay/hooks/useOverlaysHidden";

/** Has its own window, placed over the header of the hotkey overlay. */
export function HotkeySettingsButton() {
  const enabled = useOverlays()?.hotkeys;
  const hidden = useOverlaysHidden() || !enabled;

  return (
    <main
      className={`text-outline fixed inset-0 flex items-center justify-center ${hidden ? "invisible" : ""}`}
    >
      <SettingsButton overlay="hotkeys" />
    </main>
  );
}
