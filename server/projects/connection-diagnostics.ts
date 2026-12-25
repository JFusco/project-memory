import { fields } from "../privacy/filter.ts";
import { cutoff } from "../retention/expire.ts";
import { withQueue, localPair } from "../store/desktop-queue.ts";
import { readRoster } from "../store/proposal-roster.ts";
import { read, type Snapshot } from "../store/read.ts";
import { checkoutIdentity } from "./checkout.ts";
import { connectionStatus } from "./connection-status.ts";
import { sources, sourceId, type DesktopTarget } from "./desktop-sources.ts";
import { learningEpoch } from "./learning.ts";
import { membership } from "./proposal-membership.ts";
import {
  destination,
  registrations,
  type Approval,
} from "./proposal-registry.ts";
import { hash, qualified } from "./proposal-routes.ts";

const clients = ["claude", "codex", "grok"];

// Both kinds of writer retain their stamp across build renewal. A pending
// entry proves presence in this inbox, never delivery by the current build.
// Installation of a binary alone proves neither registration nor reachability.
function row(
  route: string,
  checkoutId: string,
  build?: string,
  approval?: Approval | null,
  pending = false,
) {
  const grant = approval && { ...approval, checkoutId };
  return {
    route,
    ...connectionStatus({
      route,
      checkoutId,
      build,
      grant,
      delivery: approval === undefined ? undefined : [],
    }),
    pending: approval === undefined ? "unknown" : pending ? "present" : "none",
  };
}

function terminal(
  directory: string,
  s: Snapshot,
  target: DesktopTarget,
  builds: Record<string, string>,
) {
  const { checkoutId, project, home, epoch, root } = target;
  try {
    return readRoster(directory, (body) => {
      const group = registrations(body).filter(
        (e) => e.project === project && e.home === home,
      );
      const selected = group.find((e) => e.root === root);
      if (selected?.active.length && sourceId(selected) !== sourceId(target))
        throw Error();
      const db = membership(s, epoch, group);
      if (db.incomplete) throw Error();
      return clients.map((route) => {
        const grant = selected?.writers.find((w) => w.route === route) ?? null;
        const pending = !!(
          grant &&
          db.installed &&
          s.db
            .prepare(
              "SELECT 1 FROM lesson_pending WHERE writer_stamp=? AND created>? AND created<=? LIMIT 1",
            )
            .get(grant.stamp, cutoff(s.now), s.now)
        );
        return row(route, checkoutId, builds[route], grant, pending);
      });
    });
  } catch {
    return clients.map((route) => row(route, checkoutId));
  }
}

function desktop(
  directory: string,
  s: Snapshot,
  target: DesktopTarget,
  build?: string,
) {
  const route = "codex-desktop";
  try {
    return withQueue(directory, { readOnly: true, create: false }, (q) => {
      localPair(q.file, s.db.location()!);
      if (s.now < q.latest) throw Error();
      const source = sources(q).grants.find((g) => g.root === target.root);
      if (!source) return row(route, target.checkoutId, build, null);
      if (sourceId(source) !== sourceId(target)) throw Error();
      const pending = !!q.db
        .prepare(
          "SELECT 1 FROM desktop_drafts WHERE stamp=? AND state='draft' AND created>? AND created<=? LIMIT 1",
        )
        .get(source.stamp, cutoff(s.now), s.now);
      return row(
        route,
        target.checkoutId,
        build,
        { route, build: source.build, stamp: source.stamp },
        pending,
      );
    });
  } catch {
    return row(route, target.checkoutId);
  }
}

export function connectionDiagnostics(
  directory: string,
  raw: unknown,
  clock: () => number = Date.now,
) {
  const input = fields(raw, [
    "home",
    "checkout",
    "checkoutId",
    "revisionId",
    "builds",
    "desktop",
  ]);
  const { home, checkout, checkoutId, revisionId, desktop: build } = input;
  if (
    typeof home !== "string" ||
    typeof checkout !== "string" ||
    !hash(checkoutId) ||
    !hash(revisionId) ||
    (build !== undefined && !hash(build))
  )
    throw Error("Invalid selection");
  const builds = qualified(input.builds as Record<string, string>);
  const live = checkoutIdentity(checkout);
  const { root, tree, project } = live.repo;
  if (
    root !== checkout ||
    checkoutId !== live.checkoutId ||
    revisionId !== live.revisionId
  )
    throw Error("Checkout changed");
  const dest = destination(directory, home, project);
  const now = clock();
  if (!Number.isSafeInteger(now) || now < 0) throw Error("Invalid clock");
  return read(
    home,
    project,
    (s) => {
      const epoch = learningEpoch(s, project);
      if (!epoch) throw Error("Learning unavailable");
      const target = {
        home,
        root,
        project,
        tree,
        checkoutId,
        physical: dest.physical,
        epoch,
      };
      const rows = [
        ...terminal(directory, s, target, builds),
        desktop(directory, s, target, build),
      ];
      dest.verify();
      if (checkoutIdentity(root).revisionId !== revisionId)
        throw Error("Checkout changed");
      return rows;
    },
    now,
  );
}
