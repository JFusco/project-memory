import { fields } from "../privacy/filter.ts";
import { capacity } from "../lessons/desktop/capacity.ts";
import { maintain, queueTime, resetQueue } from "../retention/desktop.ts";
import { type Queue, withQueue } from "../store/desktop-queue.ts";
import { digest } from "./identity.ts";
import { hash } from "./proposal-routes.ts";
import { canonicalPath } from "./proposal-registry.ts";
import {
  enroll,
  revokeDesktop,
  sources,
  sourceId,
  validStamp,
} from "./desktop-sources.ts";
import { atDesktopTarget, type Selection } from "./desktop-target.ts";

function request(raw: unknown) {
  const { action, checkout, home, checkoutId, build, stamp, expected } = fields(
    raw,
    ["action", "checkout", "home", "checkoutId", "build", "stamp", "expected"],
  );
  if (
    (action !== "status" &&
      action !== "enable" &&
      action !== "requalify" &&
      action !== "revoke" &&
      action !== "reset") ||
    (action === "status" ? expected !== undefined : !hash(expected)) ||
    (action === "revoke" ? !validStamp(stamp) : stamp !== undefined) ||
    (home === undefined) !== (checkout === undefined) ||
    (checkout !== undefined &&
      (typeof checkout !== "string" || !canonicalPath(checkout))) ||
    (home !== undefined &&
      (typeof home !== "string" || !canonicalPath(home))) ||
    (checkoutId !== undefined && (!hash(checkoutId) || !checkout)) ||
    (build !== undefined && !hash(build))
  )
    throw Error("Invalid request");
  return { action, checkout, home, checkoutId, build, expected, stamp };
}

function preview(
  q: Queue,
  input: ReturnType<typeof request>,
  selected: Selection | undefined,
  now: number,
) {
  const { checkout, home, checkoutId, build } = input;
  const { grants, entries } = sources(q);
  const current = grants.find((e) => e.root === checkout);
  const clockBlocked = now < q.latest;
  const targetId = selected && sourceId(selected.target);
  const state = !checkout
    ? "unselected"
    : !selected
      ? "unavailable"
      : !current
        ? "off"
        : targetId !== sourceId(current)
          ? "stale"
          : current.build !== build
            ? "requalify"
            : "enabled";
  const token = digest(
    JSON.stringify([
      q.location,
      q.generation,
      q.serial,
      clockBlocked,
      clockBlocked ? q.latest : null,
      checkout,
      home,
      checkoutId,
      build,
      clockBlocked ? null : selected?.revisionId,
      clockBlocked ? null : targetId,
      grants,
    ]),
  );
  return {
    current,
    view: {
      state,
      token,
      clockBlocked,
      entries,
      capacity: capacity(q, current?.stamp),
    },
  };
}

// The authenticated operator can always inspect and retire an old enrollment
// even if its checkout, signed sender or project has gone away.
export function manageDesktop(
  directory: string,
  raw: unknown,
  live: () => boolean,
  clock: () => number = Date.now,
): ReturnType<typeof preview>["view"] {
  const input = request(raw);
  const { action, expected, stamp, build, checkout, home, checkoutId } = input;
  const check = () => {
    if (live() !== true) throw Error("Source settings closed");
  };
  check();
  let opened = false;
  function apply(selected?: Selection) {
    opened = true;
    return withQueue(
      directory,
      { create: action === "status", beforeCommit: check },
      (q) => {
        check();
        const now = queueTime(clock);
        if (now >= q.latest) maintain(q, now);
        if (selected) {
          try {
            selected.verify(q.file);
          } catch (error) {
            if (action !== "status" && action !== "revoke") throw error;
            selected = undefined;
          }
        }
        const { current, view } = preview(q, input, selected, now);
        if (action === "status") return view;
        if (view.token !== expected) throw Error("Stale preview");
        if (action === "revoke" && validStamp(stamp)) revokeDesktop(q, stamp);
        else if (action === "reset") resetQueue(q, now);
        else {
          if (
            !build ||
            !selected ||
            view.clockBlocked ||
            !(
              (action === "enable" && view.state === "off") ||
              (action === "requalify" && view.state === "requalify")
            )
          )
            throw Error("Source unavailable");
          enroll(q, selected.target, build, current);
          selected.verify(q.file);
        }
        const end = queueTime(clock);
        if (action !== "revoke" && end < q.latest)
          throw Error("Clock moved backward");
        if (end >= q.latest) maintain(q, end);
        return preview(q, input, selected, end).view;
      },
    );
  }
  // Reset is installation-wide. Its blocked preview depends on the queue
  // and the requested paths, never on a live project or a read lock there.
  if (action === "reset" && checkout && home) {
    apply();
    // Reopen after releasing the queue so the screen reflects current Setup.
    const status = { ...input, action: "status", expected: undefined };
    return manageDesktop(directory, status, live, clock);
  }
  if (checkout && home) {
    try {
      return atDesktopTarget(directory, checkout, home, checkoutId, apply);
    } catch (error) {
      if (opened) throw error;
    }
  }
  return apply();
}
