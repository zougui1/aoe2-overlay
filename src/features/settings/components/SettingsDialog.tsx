import { useEffect, useState } from "react";
import { AppearanceSettings } from "@/features/appearance/components/AppearanceSettings";
import { BuildOrderSettings } from "@/features/build-order/components/settings/BuildOrderSettings";
import type { NewBuildOrderRequest } from "@/features/build-order/lib/prefill";
import { GameHotkeySettings } from "@/features/game-hotkeys/components/GameHotkeySettings";
import { KeybindingSettings } from "@/features/keybindings/components/KeybindingSettings";
import { CloseIcon } from "@/shared/components/CloseIcon";
import { GeneralSettings } from "./GeneralSettings";
import { OverlaysOffDialog } from "./OverlaysOffDialog";

const sections = [
  "General",
  "Appearance",
  "Build orders",
  "Game hotkeys",
  "Keybindings",
] as const;

type Section = (typeof sections)[number];

function closeSettings() {
  window.ipcRenderer.send("close-settings");
}

export function SettingsDialog() {
  const [activeSection, setActiveSection] = useState<Section>("General");
  const [showOverlaysOff, setShowOverlaysOff] = useState(false);
  // Set when the settings are opened from the picker to create a build order.
  const [request, setRequest] = useState<NewBuildOrderRequest | null>(null);

  useEffect(() => {
    const openForm = (newRequest: NewBuildOrderRequest | null) => {
      if (newRequest) {
        setRequest(newRequest);
        setActiveSection("Build orders");
      }
    };

    const unsubscribe = window.ipcRenderer.on(
      "new-build-order-requested",
      (_event, newRequest: NewBuildOrderRequest) => openForm(newRequest),
    );

    window.ipcRenderer.invoke("get-new-build-order-request").then(openForm);

    return unsubscribe;
  }, []);

  // Sent instead of closing the window when all the overlays are off.
  useEffect(() => {
    return window.ipcRenderer.on("warn-overlays-off", () => {
      setShowOverlaysOff(true);
    });
  }, []);

  useEffect(() => {
    // The warning is a modal, it handles Escape itself.
    if (showOverlaysOff) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeSettings();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showOverlaysOff]);

  const changeSection = (section: Section) => {
    if (section !== activeSection) {
      setActiveSection(section);
      setRequest(null);
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case "General":
        return <GeneralSettings />;

      case "Appearance":
        return <AppearanceSettings />;

      case "Build orders":
        return (
          <BuildOrderSettings key={request?.id} prefill={request?.prefill} />
        );

      case "Game hotkeys":
        return <GameHotkeySettings />;

      case "Keybindings":
        return <KeybindingSettings />;
    }
  };

  return (
    <div
      role="dialog"
      aria-labelledby="settings-title"
      className="fixed inset-0 flex overflow-hidden rounded-lg border border-white/10 bg-neutral-900/90 text-white"
    >
      <aside className="flex w-48 shrink-0 flex-col border-r border-white/10 bg-black/30 p-2">
        <h1
          id="settings-title"
          className="px-2 pt-1 pb-2 text-[11px] font-bold tracking-wider text-amber-300 uppercase"
        >
          Settings
        </h1>
        <nav className="flex flex-col gap-0.5">
          {sections.map((section) => (
            <button
              key={section}
              onClick={() => changeSection(section)}
              aria-current={section === activeSection ? "page" : undefined}
              className={`rounded-md px-2 py-1.5 text-left text-[13px] font-semibold transition ${
                section === activeSection
                  ? "bg-amber-300/15 ring-1 ring-amber-300/40"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {section}
            </button>
          ))}
        </nav>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/10 px-4 py-2">
          <h2 className="text-sm font-semibold">{activeSection}</h2>
          <button
            onClick={closeSettings}
            aria-label="Close settings"
            className="rounded p-1 text-white/80 hover:bg-white/10 hover:text-white"
          >
            <CloseIcon className="size-4" />
          </button>
        </header>

        {renderSection()}
      </section>

      {showOverlaysOff && (
        <OverlaysOffDialog onDismiss={() => setShowOverlaysOff(false)} />
      )}
    </div>
  );
}
