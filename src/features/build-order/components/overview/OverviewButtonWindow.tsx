type Props = {
  label: string;
  /** Sent to the main process on click. */
  channel: string;
};

/**
 * Takes the clicks for a button drawn by the build order or its overview, whose
 * windows let them through to the game.
 */
export function OverviewButtonWindow({ label, channel }: Props) {
  return (
    <button
      onClick={() => window.ipcRenderer.send(channel)}
      aria-label={label}
      className="fixed inset-0 rounded bg-white/1 hover:bg-white/20"
    />
  );
}
