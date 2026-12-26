import { access } from "../store/access.ts";
import { withRoster } from "../store/proposal-roster.ts";
import { read } from "../store/read.ts";
import { reconcileGroup } from "./retention-group.ts";
import { changeEnrollment } from "./proposal-changes.ts";
import {
  canonicalPath,
  destination,
  roster,
  encodeRoster,
  type Registration,
} from "./proposal-registry.ts";
import {
  hash,
  qualified,
  selectedAgents,
  type EnrollmentRequest,
} from "./proposal-routes.ts";
import {
  inspect,
  selection,
  type EnrollmentSnapshot,
  type EnrollmentView,
} from "./proposal-status.ts";

export type { EnrollmentRequest, EnrollmentView };

export function manageWriters(
  directory: string,
  input: EnrollmentRequest,
  current: () => boolean,
  projectPin?: string,
): EnrollmentView {
  const { home, checkout, setup = checkout, setupId, action, expected } = input;
  const write = action !== "status";
  const agents = selectedAgents(input.agents);
  const builds = qualified(input.builds);
  const request = {
    home,
    checkout,
    setup,
    setupId,
    action,
    agents,
    builds,
    expected,
  };
  if (
    !canonicalPath(directory) ||
    !canonicalPath(checkout) ||
    !canonicalPath(setup) ||
    (setupId !== undefined && !hash(setupId)) ||
    !canonicalPath(home) ||
    home === directory ||
    directory.startsWith(home + "/") ||
    home.startsWith(directory + "/") ||
    ![
      "status",
      "enable",
      "withdraw",
      "apply",
      "revoke",
      "reconcile",
      "requalify",
    ].includes(action) ||
    (write &&
      (!hash(expected) ||
        ["enable", "withdraw"].includes(action) !== !agents.length)) ||
    !current()
  )
    throw Error("Invalid selection");
  let nextCheckout = checkout;
  let pinned = setupId;
  let changedProject: string | undefined;
  const view = withRoster(directory, write, (lock) => {
    const { registrations: list, retention } = roster(lock.body);
    const selected = selection(directory, list, request, projectPin);
    const { project } = selected;
    pinned = selected.setupId;
    changedProject = project;
    const target = destination(directory, home, project);
    const verify = () => {
      lock.verify();
      target.verify();
      selected.verify();
      if (!current()) throw Error("Selection changed");
    };
    if (!write) {
      const status = read(
        home,
        project,
        (s) => inspect(s, request, selected, target.physical).view,
      );
      verify();
      return status;
    }
    function publish(group: Registration[]) {
      const other = list.filter(
        (e) =>
          !selected.group.includes(e) &&
          (e.active.length ||
            !group.some((replacement) => replacement.root === e.root)),
      );
      const entries = [...other, ...group];
      const next = encodeRoster(entries, reconcileGroup(entries, retention));
      verify();
      lock.publish(next);
    }
    // A changed store or obsolete learning period may contain unrelated data.
    // Remove only installation approval, without project maintenance.
    if (
      ((!selected.live || action === "revoke") &&
        selected.known?.active.length) ||
      selected.group.some(
        (e) => e.physical !== target.physical && e.active.length,
      )
    ) {
      const retired = read(home, project, (s) => {
        const snapshot = inspect(s, request, selected, target.physical);
        if (snapshot.view.token !== expected) throw Error("Stale preview");
        if (!snapshot.installationOnly) return false;
        const known = snapshot.known;
        if (
          action !== "revoke" ||
          !known ||
          !agents.every((a) => known.active.includes(a))
        )
          throw Error("Enrollment unavailable");
        publish(
          selected.group.map((e) =>
            e === known
              ? {
                  ...e,
                  active: e.active.filter((a) => !agents.includes(a)),
                  writers: e.writers.filter((w) => !agents.includes(w.route)),
                }
              : e,
          ),
        );
        return true;
      });
      if (retired) return;
    }
    let snapshot: EnrollmentSnapshot;
    const addition = access(
      home,
      project,
      (s) => changeEnrollment(s, request, snapshot, publish),
      false,
      Date.now(),
      verify,
      (s) => {
        snapshot = inspect(s, request, selected, target.physical);
        if (snapshot.view.token !== expected || snapshot.installationOnly)
          throw Error("Stale preview");
        if (!snapshot.live && !selected.known && action === "reconcile")
          nextCheckout = setup;
        verify();
      },
    );
    // Grant only after project commit. A failed publication leaves no usable
    // authority and an explicit, removable database difference.
    if (addition) publish(addition);
  });
  if (view) return view;
  return manageWriters(
    directory,
    {
      ...request,
      checkout: nextCheckout,
      setupId: pinned,
      action: "status",
      agents: [],
    },
    current,
    changedProject,
  );
}
