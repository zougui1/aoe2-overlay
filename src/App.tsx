import { ThemedPanel } from "./features/appearance/components/ThemedPanel";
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
        <ThemedPanel panel="buildOrder">
          <SettingsCover>
            <BuildOrderWindow />
          </SettingsCover>
        </ThemedPanel>
      );

    case "#overview":
      return (
        <ThemedPanel panel="overview">
          <SettingsCover>
            <OverviewWindow />
          </SettingsCover>
        </ThemedPanel>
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
        <ThemedPanel panel="hotkeys">
          <SettingsCover>
            <HotkeyOverlay />
          </SettingsCover>
        </ThemedPanel>
      );

    case "#hotkeys-settings":
      return (
        <ThemedPanel panel="hotkeys">
          <SettingsCover>
            <HotkeySettingsButton />
          </SettingsCover>
        </ThemedPanel>
      );

    default:
      return (
        <ThemedPanel panel="picker">
          <PickerWindow />
        </ThemedPanel>
      );
  }
}
