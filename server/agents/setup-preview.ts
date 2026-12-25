import { basename } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { fields } from "../privacy/filter.ts";
import { setupSelection } from "../projects/setup-selection.ts";
import { setupCapabilities } from "./setup-capabilities.ts";
import { configurationIdentity } from "./configuration-identity.ts";

// An adapter supplies the exact candidate. Matching the file name does not
// establish installation, effective precedence, or access to any project.
function scope(raw: unknown) {
  const { client, profile, file, targets } = fields(raw, [
    "client",
    "profile",
    "file",
    "targets",
  ]);
  if (
    (client !== "claude" && client !== "codex" && client !== "codex-desktop") ||
    !setupCapabilities().some((row) => row.id === client) ||
    typeof file !== "string" ||
    !Array.isArray(targets) ||
    !targets.length
  )
    throw Error("Invalid setup scope");
  if (client === "codex") {
    if (
      typeof profile !== "string" ||
      !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(profile) ||
      basename(file) !== profile + ".config.toml"
    )
      throw Error("Select a named Codex profile");
  } else if (
    profile !== undefined ||
    basename(file) !== (client === "claude" ? ".claude.json" : "config.toml")
  ) {
    throw Error("Wrong client configuration");
  }
  return { client, profile, file, targets };
}

function snapshot({
  client,
  profile,
  file,
  targets,
}: ReturnType<typeof scope>) {
  const selected = Array.from(targets, setupSelection);
  if (new Set(selected.map((t) => t.checkout)).size !== selected.length)
    throw Error("Duplicate setup checkout");
  return {
    client,
    profile,
    file,
    targets: Object.freeze(selected),
    configuration: configurationIdentity(file),
  };
}

export function setupPreview(input: unknown) {
  const pinned = snapshot(scope(input));
  const { client, profile, file } = pinned;
  const chosen = {
    client,
    profile,
    file,
    targets: pinned.targets.map(({ checkout, home }) => ({ checkout, home })),
  };
  let stale = false;
  function verify(current: unknown) {
    if (!stale) {
      try {
        // A changed request cannot redirect this check to a different file.
        if (
          isDeepStrictEqual(chosen, scope(current)) &&
          isDeepStrictEqual(pinned, snapshot(chosen))
        )
          return;
      } catch {
        // A missing or unreadable target also requires a fresh selection.
      }
      stale = true;
    }
    throw Error("Setup changed. Preview again.");
  }
  // A later selection in this batch may have taken time to inspect.
  verify(input);
  return Object.freeze({ ...pinned, verify });
}
