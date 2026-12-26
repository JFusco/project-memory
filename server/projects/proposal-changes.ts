import { randomUUID } from "node:crypto";
import type { Store } from "../store/access.ts";
import { setLearning } from "./learning.ts";
import {
  member,
  type Approval,
  type Registration,
} from "./proposal-registry.ts";
import { selectedAgents, type EnrollmentRequest } from "./proposal-routes.ts";
import type { EnrollmentSnapshot } from "./proposal-status.ts";
import { setProposalWriter } from "./proposal-writers.ts";

function approve(
  s: Store,
  input: EnrollmentRequest,
  snapshot: EnrollmentSnapshot,
) {
  const { agents, builds, home, checkout, action } = input;
  const { known, epoch, db, live, project, physical } = snapshot;
  if (!live || db.incomplete) throw Error("Enrollment unavailable");
  const entry: Registration = known?.active.length
    ? structuredClone(known)
    : {
        home,
        project,
        physical,
        epoch,
        root: checkout,
        tree: live.repo.tree,
        checkoutId: live.checkoutId,
        active: [],
        writers: [],
      };
  for (const route of agents) {
    const build = builds[route];
    const prior = entry.writers.find((w) => w.route === route);
    if (action === "requalify" && !prior) throw Error("Unknown approval");
    if (!build) throw Error("Route unavailable");
    if (prior) {
      if (prior.build !== build) {
        if (action !== "requalify") throw Error("Client changed");
        prior.build = build;
        // Requalifying drafts cannot transfer a different build's grant.
        if (prior.intake)
          prior.intake = {
            generation: randomUUID(),
            paused: prior.intake.paused,
          };
      }
      continue;
    }
    const writer: Approval = { route, build, stamp: randomUUID() };
    if (db.installed) {
      const stamp = setProposalWriter(
        s,
        { ...member(entry, writer), project, epoch },
        true,
      );
      if (!stamp) throw Error("Writer unavailable");
      writer.stamp = stamp;
    }
    entry.writers.push(writer);
  }
  entry.active = selectedAgents(entry.writers.map((w) => w.route));
  return entry;
}

// Never use Apply to repair or renew a missing database stamp. Reconciliation
// removes only the selected differences and cannot add a writer.
export function changeEnrollment(
  s: Store,
  input: EnrollmentRequest,
  snapshot: EnrollmentSnapshot,
  deny: (group: Registration[]) => void,
) {
  const { epoch, project, db, known, group, live } = snapshot;
  const { action, agents, checkout } = input;
  if (action === "enable") {
    if (epoch || !live) throw Error("Learning unavailable");
    setLearning(s, project, true);
    return [];
  }
  if (!epoch) throw Error("Learning off");
  if (action === "withdraw") {
    if (!live) throw Error("Checkout missing");
    deny(group.map((e) => ({ ...e, active: [], writers: [] })));
    setLearning(s, project, false);
    return;
  }
  const others = group.filter((e) => e.root !== checkout);
  if (action === "apply" || action === "requalify")
    return [
      ...others.filter(
        (e) => e.physical === snapshot.physical && e.epoch === epoch,
      ),
      approve(s, input, snapshot),
    ];
  const reconcile = action === "reconcile";
  if (!reconcile && (action !== "revoke" || db.incomplete))
    throw Error("Enrollment incomplete");
  const rows = (reconcile ? db.extra : db.rows).filter(
    (row) => row.root === checkout && agents.includes(row.agent),
  );
  const absent = new Set(db.absent.map((w) => w.stamp));
  const writers =
    known?.writers.filter(
      (w) => !agents.includes(w.route) || (reconcile && !absent.has(w.stamp)),
    ) ?? [];
  const active = selectedAgents(writers.map((w) => w.route));
  if (
    reconcile &&
    !rows.length &&
    writers.length === (known?.writers.length ?? 0)
  )
    throw Error("No matching difference");
  if (!reconcile && !agents.every((a) => known?.active.includes(a)))
    throw Error("Unknown approval");
  // Retain a denied address for recovery if deletion is interrupted after
  // the checkout itself has vanished. This is never authority for a writer.
  if (known) others.push({ ...known, active, writers });
  deny(others);
  for (const row of rows)
    setProposalWriter(s, { ...row, project, epoch }, false);
}
