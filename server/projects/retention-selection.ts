import { randomUUID } from "node:crypto";
import { readRoster, withRoster } from "../store/proposal-roster.ts";
import { digest } from "./identity.ts";
import { roster, encodeRoster } from "./proposal-registry.ts";
import {
  candidates,
  checkTargets,
  fromStamps,
  type ApprovalCheck,
  type Target,
} from "./retention-targets.ts";
import type { RetentionGroup } from "./retention-group.ts";

type Batch = ReturnType<typeof candidates>;
function view(
  purpose: "preview" | "activation",
  body: string,
  batch: Batch,
  versions: string[],
) {
  const { retention } = roster(body);
  const token = digest(
    JSON.stringify([purpose, body, batch.map((item) => item.choice), versions]),
  );
  return {
    token,
    selected: retention?.selected.map((c) => c.stamp) ?? [],
    pending: retention?.pending ?? [],
    active: retention?.active.map((a) => a.stamp) ?? [],
  };
}

export function previewRetention(
  directory: string,
  targets: readonly Target[],
) {
  return readRoster(directory, (body) => {
    const { registrations } = roster(body);
    const batch = candidates(registrations, targets);
    return checkTargets(
      directory,
      registrations,
      batch,
      () => true,
      (versions) => view("preview", body, batch, versions),
    );
  });
}

// Called only after a local operator confirms the named targets. Any
// narrowing replaces the pending batch, never a prior active membership.
export function prepareRetention(
  directory: string,
  targets: readonly Target[],
  expected: string,
  current: ApprovalCheck,
) {
  if (!targets.length) throw Error("Empty selection");
  return withRoster(directory, true, (lock) => {
    const { registrations, retention } = roster(lock.body);
    const batch = candidates(registrations, targets);
    return checkTargets(
      directory,
      registrations,
      batch,
      current,
      (versions, verify) => {
        const snapshot = view("preview", lock.body, batch, versions);
        if (snapshot.token !== expected) throw Error("Stale preview");
        const selected = new Map(retention?.selected.map((c) => [c.stamp, c]));
        const pending = batch.map(({ choice }) => {
          if (snapshot.active.includes(choice.stamp))
            throw Error("Already active");
          selected.set(choice.stamp, choice);
          return choice.stamp;
        });
        const group: RetentionGroup = {
          version: 1,
          confirmation: randomUUID(),
          selected: [...selected.values()],
          pending,
          active: retention?.active ?? [],
        };
        const next = encodeRoster(registrations, group);
        lock.publish(next, verify);
        return view("activation", next, batch, versions);
      },
    );
  });
}

export function activateRetention(
  directory: string,
  stamps: string[],
  expected: string,
  eligible: ApprovalCheck,
) {
  withRoster(directory, true, (lock) => {
    const { registrations, retention } = roster(lock.body);
    if (
      !retention ||
      !stamps.length ||
      JSON.stringify(retention.pending) !== JSON.stringify(stamps)
    )
      throw Error("Pending selection changed");
    const batch = fromStamps(
      registrations,
      retention.selected,
      retention.pending,
    );
    checkTargets(
      directory,
      registrations,
      batch,
      eligible,
      (versions, verify) => {
        if (view("activation", lock.body, batch, versions).token !== expected)
          throw Error("Stale approval");
        const group = randomUUID();
        for (const { writer, choice } of batch) {
          if (writer.intake?.paused) throw Error("Paused writer");
          const generation = randomUUID();
          writer.intake = {
            generation,
            paused: false,
            retention: { group, audience: choice.audience },
          };
          retention.active.push({ stamp: writer.stamp, group, generation });
        }
        retention.pending = [];
        lock.publish(encodeRoster(registrations, retention), verify);
      },
    );
  });
}
