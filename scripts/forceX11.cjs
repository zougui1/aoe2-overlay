const fs = require("node:fs");
const path = require("node:path");

/**
 * Electron uses Wayland when it can, which doesn't let the overlays pick their
 * position or go above the game. The platform is chosen before our code runs, so
 * the flag has to come from the command line: the executable is replaced with a
 * script that adds it. vite.config.ts does the same for `pnpm dev`.
 */
exports.default = function forceX11({
  appOutDir,
  electronPlatformName,
  packager,
}) {
  if (electronPlatformName !== "linux") {
    return;
  }

  const launcher = path.join(appOutDir, packager.executableName);
  const binary = `${launcher}.bin`;

  fs.renameSync(launcher, binary);
  fs.writeFileSync(
    launcher,
    `#!/bin/sh
exec "$(dirname "$(readlink -f "$0")")/${path.basename(binary)}" --ozone-platform=x11 "$@"
`,
    { mode: 0o755 },
  );
};
