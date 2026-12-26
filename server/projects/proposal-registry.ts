import { isAbsolute, resolve } from "node:path";
import { isolatedHome } from "../privacy/isolated.ts";
import { physicalFiles, storeFile } from "../store/file.ts";
import { checkoutIdentity } from "./checkout.ts";
import { hash, localProvider, selectedAgents } from "./proposal-routes.ts";
import type { ProposalWriter } from "./proposal-writers.ts";
import { checkGroup, type RetentionGroup } from "./retention-group.ts";
import { uuid, validApproval, type Approval } from "./writer-approval.ts";
export type { Approval };
export type Registration = {
  home: string;
  project: string;
  physical: string;
  epoch: string;
  root: string;
  tree: string;
  checkoutId: string;
  active: string[];
  writers: Approval[];
};

export function canonicalPath(path: string) {
  return (
    typeof path === "string" &&
    !path.includes("\0") &&
    isAbsolute(path) &&
    resolve(path) === path
  );
}

export function encodeRoster(
  registrations: Registration[],
  retention?: RetentionGroup,
) {
  return JSON.stringify({ version: 1, registrations, retention });
}

// Accept canonical legacy arrays only on read. Match the exact envelope so
// an older writer cannot silently discard a field it does not understand.
export function registrations(body: string): Registration[] {
  return roster(body).registrations;
}
export function roster(body: string) {
  try {
    return decodeRegistrations(body);
  } catch {
    // JSON parser errors can quote private installation data.
    throw Error("Invalid installation");
  }
}

function decodeRegistrations(body: string) {
  const parsed = JSON.parse(body);
  const legacy = Array.isArray(parsed);
  const retention: RetentionGroup | undefined = legacy
    ? undefined
    : parsed?.retention;
  const list: Registration[] = legacy ? parsed : parsed?.registrations;
  if (
    !Array.isArray(list) ||
    body !== (legacy ? JSON.stringify(list) : encodeRoster(list, retention))
  )
    throw Error("Invalid installation");
  const roots = new Set<string>(),
    stamps = new Set<string>(),
    stores = new Map<string, string>();
  for (const entry of list) {
    const {
      home,
      project,
      physical,
      epoch,
      root,
      tree,
      checkoutId,
      active,
      writers,
    } = entry;
    const store = JSON.stringify([home, project]);
    const binding = JSON.stringify([physical, epoch]);
    if (
      !canonicalPath(home) ||
      !canonicalPath(root) ||
      !hash(project) ||
      !hash(physical) ||
      !uuid(epoch) ||
      !hash(tree) ||
      !hash(checkoutId) ||
      roots.has(root) ||
      (stores.has(store) && stores.get(store) !== binding) ||
      !Array.isArray(writers) ||
      Object.keys(entry).length !== 9
    )
      throw Error("Invalid installation");
    if (selectedAgents(active).length !== writers.length)
      throw Error("Invalid approval");
    stores.set(store, binding);
    roots.add(root);
    const routes = new Set<string>();
    for (const w of writers) {
      if (
        routes.has(w.route) ||
        stamps.has(w.stamp) ||
        !validApproval(w, legacy) ||
        !active.includes(w.route)
      )
        throw Error("Invalid approval");
      routes.add(w.route);
      stamps.add(w.stamp);
    }
  }
  if (retention !== undefined) checkGroup(list, retention);
  return { registrations: list, retention, legacy };
}

export function member(entry: Registration, writer: Approval): ProposalWriter {
  const { tree, root } = entry;
  const agent = writer.route,
    provider = localProvider(agent);
  return { tree, root, agent, provider, stamp: writer.stamp };
}

export function members(entries: Registration[]) {
  return entries.flatMap((e) => e.writers.map((w) => member(e, w)));
}

export function liveCheckout(
  checkout: string,
  known?: Registration,
  pinned?: string,
) {
  try {
    const live = checkoutIdentity(checkout);
    if (
      live.repo.root === checkout &&
      (!pinned || live.checkoutId === pinned) &&
      (!known?.active.length || live.checkoutId === known.checkoutId)
    )
      return live;
  } catch {
    // A vanished checkout must remain individually revocable.
  }
}

export function present(entry: Registration, deadline?: number) {
  try {
    const { checkoutId, repo } = checkoutIdentity(entry.root, deadline);
    return (
      repo.root === entry.root &&
      entry.checkoutId === checkoutId &&
      repo.tree === entry.tree &&
      repo.project === entry.project
    );
  } catch {
    return false;
  }
}

export function destination(directory: string, home: string, project: string) {
  if (
    !canonicalPath(home) ||
    home === directory ||
    directory.startsWith(home + "/") ||
    home.startsWith(directory + "/") ||
    isolatedHome(home) !== home
  )
    throw Error("Invalid location");
  const target = storeFile(home, project, false);
  const current = () => physicalFiles(home, target.file);
  const physical = current();
  function verify() {
    target.verify();
    if (isolatedHome(home) !== home || current() !== physical)
      throw Error("Selection changed");
  }
  return { physical, verify };
}
