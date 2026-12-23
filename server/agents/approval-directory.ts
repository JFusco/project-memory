import { realpathSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";

// Only the installed dashboard uses this directory. No caller-selected path.
export function approvalDirectory() {
  const installed = "/Applications/Project Memory.app/Contents";
  if (realpathSync.native(process.execPath) !== installed + "/Helpers/node")
    throw Error("Installation unavailable");
  return join(
    userInfo().homedir,
    "Library/Application Support/local.projectmemory.dashboard",
  );
}
