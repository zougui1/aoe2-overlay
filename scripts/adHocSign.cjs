const { execFileSync } = require("node:child_process");
const path = require("node:path");

/**
 * Without any signature, Apple Silicon Macs report the downloaded app as
 * damaged and refuse to open it. An ad-hoc signature needs no certificate and
 * lets the user open it from the "Privacy & Security" settings.
 */
exports.default = function adHocSign({
  appOutDir,
  electronPlatformName,
  packager,
}) {
  // codesign only exists on macOS.
  if (electronPlatformName !== "darwin" || process.platform !== "darwin") {
    return;
  }

  const appPath = path.join(
    appOutDir,
    `${packager.appInfo.productFilename}.app`,
  );

  execFileSync("codesign", ["--force", "--deep", "--sign", "-", appPath], {
    stdio: "inherit",
  });
  execFileSync("codesign", ["--verify", "--deep", "--strict", appPath], {
    stdio: "inherit",
  });
};
