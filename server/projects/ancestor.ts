import { execFileSync } from "node:child_process";
import { devNull } from "node:os";
import type { Identity } from "./identity.ts";

// Only full, local commit IDs. Never substitute a ref, fetch a missing
// object or trust a replacement history for a lesson.
export function ancestor(here: Identity, previous: string) {
  if (
    previous === here.revision ||
    previous.length !== here.revision.length ||
    !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(previous)
  )
    return false;
  try {
    execFileSync(
      "git",
      [
        "--no-replace-objects",
        "-C",
        here.root,
        "merge-base",
        "--is-ancestor",
        previous,
        here.revision,
      ],
      {
        timeout: 1500,
        stdio: "ignore",
        env: {
          PATH: process.env.PATH,
          GIT_NO_LAZY_FETCH: "1",
          GIT_OPTIONAL_LOCKS: "0",
          GIT_GRAFT_FILE: devNull,
        },
      },
    );
    return true;
  } catch {
    return false;
  }
}
