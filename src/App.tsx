import { BuildOrderWindow } from "./features/build-order/components/overlay/BuildOrderWindow";
import { OverviewButtonWindow } from "./features/build-order/components/overview/OverviewButtonWindow";
import { OverviewWindow } from "./features/build-order/components/overview/OverviewWindow";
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

    case "#overview":
      return (
        <SettingsCover>
          <OverviewWindow />
        </SettingsCover>
      );

    case "#overview-button":
      return (
        <OverviewButtonWindow
          label="Overview"
          channel="toggle-overview"
          hoverChannel="set-overview-hovered"
        />
      );

    case "#overview-close":
      return (
        <OverviewButtonWindow label="Close overview" channel="close-overview" />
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
