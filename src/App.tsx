import { BuildOrderWindow } from "./features/build-order/components/overlay/BuildOrderWindow";
import { PickerWindow } from "./features/build-order/components/picker/PickerWindow";
import { HotkeyOverlay } from "./features/game-hotkeys/components/HotkeyOverlay";
import { HotkeySettingsButton } from "./features/game-hotkeys/components/HotkeySettingsButton";
import { SettingsCover } from "./features/overlay/components/SettingsCover";
import { SettingsDialog } from "./features/settings/components/SettingsDialog";

/** Every window loads this same page, the hash tells which one it is. */
export function App() {
  switch (window.location.hash) {
    case "#settings":
      return <SettingsDialog />;

    case "#build-order":
      return (
        <SettingsCover>
          <BuildOrderWindow />
        </SettingsCover>
      );

    case "#hotkeys":
      return (
        <SettingsCover>
          <HotkeyOverlay />
        </SettingsCover>
      );

    case "#hotkeys-settings":
      return (
        <SettingsCover>
          <HotkeySettingsButton />
        </SettingsCover>
      );

    default:
      return <PickerWindow />;
  }
}
