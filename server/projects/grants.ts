import {
  recipients,
  automaticRecipient,
  unresolvedDesktopSelection,
} from "./recipient.ts";
import { randomUUID } from "node:crypto";
import { policy, type Store } from "../store/access.ts";
import { hasDiscoveryLayout, initializeDiscovery } from "../store/discovery.ts";
import type { Identity } from "./identity.ts";

type Recipient = Pick<Identity, "tree" | "root" | "project"> & {
  agent: string;
  provider: string;
};
const where = "tree=? AND root=? AND agent=? AND provider=?";
const key = (r: Recipient) => [r.tree, r.root, r.agent, r.provider];

export function permission(s: Store, r: Recipient) {
  if (
    unresolvedDesktopSelection(r.agent, r.provider) ||
    !policy(s).enabled ||
    !hasDiscoveryLayout(s.db)
  )
    return;
  return s.db
    .prepare(
      "SELECT stamp FROM handoff_grants WHERE " +
        where +
        " AND EXISTS (SELECT 1 FROM project WHERE id=?)",
    )
    .get(...key(r), r.project)?.stamp as string | undefined;
}

// Called only by a trusted local configuration owner. No CLI, hook or tool
// accepts a grant. A fresh stamp keeps prior connections revoked.
export function setPermission(s: Store, r: Recipient, enabled: boolean) {
  if (
    !s.db.isTransaction ||
    !s.db
      .prepare("SELECT 1 FROM project WHERE id=? AND enabled=1")
      .get(r.project) ||
    !automaticRecipient(r.agent) ||
    !/^[a-z0-9._-]{1,128}$/i.test(r.provider)
  )
    throw Error();
  if (enabled === true) {
    if (unresolvedDesktopSelection(r.agent, r.provider))
      throw Error("Fixed provider required");
    initializeDiscovery(s.db);
    s.db
      .prepare("INSERT OR REPLACE INTO handoff_grants VALUES(?,?,?,?,?)")
      .run(...key(r), randomUUID());
  } else if (hasDiscoveryLayout(s.db)) {
    s.db.prepare("DELETE FROM handoff_grants WHERE " + where).run(...key(r));
  }
}
export function clearGrants(s: Store) {
  if (hasDiscoveryLayout(s.db)) s.db.exec("DELETE FROM handoff_grants");
}

// A local grant says nothing about the client's current connection.
export function permissionSummary(s: Store, repo: Identity) {
  if (!s.db.prepare("SELECT 1 FROM project WHERE id=?").get(repo.project))
    throw Error("Wrong project");
  if (!policy(s).enabled || !hasDiscoveryLayout(s.db))
    throw Error("Unsupported");
  const grants = s.db.prepare(
    "SELECT provider FROM handoff_grants WHERE tree=? AND root=? AND agent=?",
  );
  return recipients.map((agent) => {
    const rows = grants.all(repo.tree, repo.root, agent);
    const approved = rows.filter(
      ({ provider }) =>
        typeof provider === "string" &&
        /^[a-z0-9._-]{1,128}$/i.test(provider) &&
        !unresolvedDesktopSelection(agent, provider),
    ).length;
    return { agent, approved };
  });
}
