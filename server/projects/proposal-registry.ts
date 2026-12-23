import { isAbsolute, resolve } from "node:path";
import { isolatedHome } from "../privacy/isolated.ts";
import { storeFile } from "../store/file.ts";
import { physicalFiles } from "../store/proposal-roster.ts";
import { checkoutIdentity } from "./checkout.ts";
import { hash, localProvider, selectedAgents } from "./proposal-routes.ts";
import type { ProposalWriter } from "./proposal-writers.ts";

export type Approval = { route: string; build: string; stamp: string };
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

const uuid = (s: string) =>
  typeof s === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
    s,
  );

export function canonicalPath(path: string) {
  return (
    typeof path === "string" &&
    !path.includes("\0") &&
    isAbsolute(path) &&
    resolve(path) === path
  );
}

export function registrations(body: string): Registration[] {
  const list: Registration[] = JSON.parse(body);
  if (!Array.isArray(list) || JSON.stringify(list) !== body)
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
        !hash(w.build) ||
        !uuid(w.stamp) ||
        routes.has(w.route) ||
        stamps.has(w.stamp) ||
        Object.keys(w).length !== 3 ||
        !active.includes(w.route)
      )
        throw Error("Invalid approval");
      routes.add(w.route);
      stamps.add(w.stamp);
    }
  }
  return list;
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
