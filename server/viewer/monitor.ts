import { realpathSync, statSync } from "node:fs";
import { digest, identity } from "../projects/identity.ts";
import { isolatedHome } from "../privacy/isolated.ts";
import type { dashboard } from "./dashboard.ts";

function directory(path: string) {
  if (path !== realpathSync(path)) throw Error();
  const info = statSync(path, { bigint: true });
  if (!info.isDirectory()) throw Error();
  return [path, String(info.dev), String(info.ino), String(info.birthtimeNs)];
}

// Pin once on operator authorization, separately from comparison state.
// Never regenerate a missing approval while polling.
export function monitorScope(checkout: string, source: string) {
  if (isolatedHome(source) !== source) throw Error();
  const repo = identity(checkout);
  if (checkout !== repo.root) throw Error();
  return digest(
    JSON.stringify([
      directory(checkout),
      directory(source),
      repo.project,
      repo.tree,
    ]),
  );
}

type Baseline = { sampledAt: number; disputedTotal: number };
type Approval = { source: string; scope: string };
type State = { baseline?: Baseline; unavailable?: boolean };
type Sample = {
  state: State;
  availability?: "unavailable" | "recovered";
  changes?: { reports: number; checks: number; disputes: number };
};

// The caller verifies the signed implementation and supplies its dashboard
// directly. Never infer support from an application version or probe a build.
export function sampleLessons(
  run: typeof dashboard,
  checkout: string,
  supported: boolean,
  approval: Approval | undefined,
  previous: State = {},
): Sample {
  const unknown: Sample = {
    state: { unavailable: true },
    ...(previous.unavailable ? {} : { availability: "unavailable" }),
  };
  if (supported !== true || !approval) return unknown;
  try {
    const { source, scope } = approval;
    if (monitorScope(checkout, source) !== scope) return unknown;
    const prior = previous.baseline;
    const reply = run({
      action: "lessonChangesV1",
      checkout,
      source,
      ...(prior ? { since: prior.sampledAt } : {}),
    });
    if (monitorScope(checkout, source) !== scope) return unknown;
    if (!reply.ok || !reply.summary) {
      if (
        prior &&
        !reply.ok &&
        (reply.state === "busy" || reply.state === "needs-recovery")
      )
        unknown.state.baseline = prior;
      return unknown;
    }
    const { sampledAt, newReports, newChecks, disputedTotal } = reply.summary;
    const current: Sample = {
      state: { baseline: { sampledAt, disputedTotal } },
    };
    if (previous.unavailable) current.availability = "recovered";
    if (prior && newReports !== null && newChecks !== null) {
      const disputes = Math.max(0, disputedTotal - prior.disputedTotal);
      if (newReports || newChecks || disputes)
        current.changes = { reports: newReports, checks: newChecks, disputes };
    }
    return current;
  } catch {
    return unknown;
  }
}
