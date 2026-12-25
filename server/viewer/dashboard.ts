import { defaultHome } from "../privacy/storage.ts";
import { captureOverview } from "./capture-overview.ts";
import { lessonChanges } from "../lessons/changes.ts";
import { lessonSummaries } from "../lessons/summaries.ts";
import { permissionSummary } from "../projects/grants.ts";
import { clientActivity } from "../retrieval/client-activity.ts";
import { dashboardRequest } from "./dashboard-request.ts";
import { checkoutIdentity } from "../projects/checkout.ts";
import { digest, type Identity } from "../projects/identity.ts";
import { read, type Snapshot } from "../store/read.ts";
import { policy } from "../store/access.ts";
import { catalog } from "../sessions/catalog.ts";
import { selected } from "../sessions/selected.ts";
import { resumeFor } from "../handoffs/resume.ts";
import { projectRecords } from "../retrieval/project.ts";
import { readBaseline } from "../baseline/read.ts";
import { daily } from "./activity.ts";
import { explorer } from "./explorer.ts";

function projection(
  s: Snapshot,
  repo: Identity,
  input: Record<string, unknown>,
): unknown {
  const {
    action,
    entries,
    index,
    offset,
    filter,
    query,
    kind,
    id,
    tree,
    task,
  } = input;
  switch (action) {
    case "lessons":
      return lessonSummaries(s, repo);
    case "permissions":
      return permissionSummary(s, repo);
    case "clientActivity":
      return clientActivity(s, repo);
    case "catalog":
      return s.available.catalog ? catalog(s, repo) : [];
    case "handoff": {
      if (!s.available.catalog) throw Error("Stale offer");
      const row = selected(entries, catalog(s, repo), index);
      if (!row) throw Error("Stale offer");
      const current = resumeFor(s, repo, { tree: repo.tree, task: row.task });
      if (current.version !== row.version || !current.handoff)
        throw Error("Stale offer");
      return current.handoff;
    }
    case "explorer":
      return explorer(s, offset, s.available);
    case "records":
      return projectRecords(s, filter, offset, { query, kind });
    case "record":
      if (id === undefined) throw Error();
      return projectRecords(s, filter, 0, { query, kind, id }).items[0];
    case "daily":
      if (s.available.daily) return daily(s, tree, task);
      break;
    case "baseline":
      if (s.available.baseline) return readBaseline(s, repo, true, true);
      break;
  }
  throw Error("Unsupported");
}

function request(data: unknown, now?: number) {
  const { input, checkout, home, stamp, action } = dashboardRequest(data);
  const { repo, checkoutId, revisionId } = checkoutIdentity(checkout);
  const current = digest(JSON.stringify([revisionId, home]));
  if (
    (input.checkoutId !== undefined && input.checkoutId !== checkoutId) ||
    (input.revisionId !== undefined && input.revisionId !== revisionId) ||
    ((stamp !== undefined || action === "handoff" || action === "record") &&
      stamp !== current)
  )
    throw Error("Checkout changed");
  return read(
    home,
    repo.project,
    (s) => {
      const snapshot = now === undefined ? { ...s, now: Date.now() } : s;
      const result =
        action === "lessonChangesV1"
          ? { summary: lessonChanges(snapshot, repo, input.since) }
          : {
              data: {
                checkoutId,
                ...(action === "lessons"
                  ? { treeLabel: repo.tree.slice(0, 12) }
                  : {}),
                revisionId,
                stamp: current,
                available: s.available,
                events: policy(s).events === 1,
                value: projection(snapshot, repo, input),
              },
            };
      if (checkoutIdentity(checkout).revisionId !== revisionId)
        throw Error("Checkout changed");
      return result;
    },
    now,
  );
}

const errors = new Map([
  ["Learning unavailable", "learning-unavailable"],
  ["Disabled project", "disabled"],
  ["Wrong project", "wrong-project"],
  ["Incompatible store", "incompatible"],
  ["Checkout changed", "checkout-changed"],
  ["Too many titles", "too-many"],
  ["Incomplete offer", "incomplete"],
  ["Indistinguishable choice", "incomplete"],
  ["Unavailable title", "incomplete"],
  ["Stale offer", "stale-selection"],
  ["Unsupported", "unsupported"],
]);

function failure(error: unknown) {
  const number = (error as { errcode?: number })?.errcode;
  if (typeof number === "number") {
    if (number === 776) return "needs-recovery";
    if ([5, 6].includes(number & 255)) return "busy";
    if ([11, 26].includes(number & 255)) return "incompatible";
  }
  return error instanceof Error
    ? (errors.get(error.message) ?? "unavailable")
    : "unavailable";
}
type Reply =
  | ({ ok: true; state?: never } & ReturnType<typeof request>)
  | { ok: false; state: string; data?: never; summary?: never };
export function dashboard(data: unknown, now?: number): Reply {
  try {
    const reply: Reply = { ok: true, ...request(data, now) };
    if (Buffer.byteLength(JSON.stringify(reply)) > 1024 * 1024) throw Error();
    return reply;
  } catch (error) {
    return { ok: false, state: failure(error) };
  }
}

// The Mac host supplies only the operation. No path, project identifier,
// checkout or grant can be specified for the automatic overview.
export function dashboardReply(input: unknown) {
  if (
    input &&
    typeof input === "object" &&
    !Array.isArray(input) &&
    Object.hasOwn(input, "action") &&
    Reflect.ownKeys(input).length === 1
  ) {
    const { action } = input as { action: unknown };
    if (action === "captureTotals" || action === "captureClients") {
      try {
        return captureOverview(defaultHome(), action === "captureClients");
      } catch {
        return { rows: [], incomplete: true };
      }
    }
  }
  return dashboard(input);
}
