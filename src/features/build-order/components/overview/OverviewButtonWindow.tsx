type Props = {
  label: string;
  /** Sent to the main process on click. */
  channel: string;
  /** Sent with whether the button is hovered. */
  hoverChannel?: string;
};

/**
 * Takes the clicks for a button drawn by the build order or its overview, whose
 * windows let them through to the game.
 */
export function OverviewButtonWindow({ label, channel, hoverChannel }: Props) {
  const setHovered = (hovered: boolean) => {
    if (hoverChannel) {
      window.ipcRenderer.send(hoverChannel, hovered);
    }
  };

  return (
    <button
      onClick={() => window.ipcRenderer.send(channel)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      aria-label={label}
      className="fixed inset-0 rounded bg-content/1 hover:bg-content/20"
    />
  );
}
