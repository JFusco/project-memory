import { supportedSender } from "./proposal-routes.ts";
import { uuid, type Approval } from "./writer-approval.ts";

export type Choice = Pick<Approval, "stamp" | "build"> & {
  audience: "primary" | "terminal";
};
type Member = { stamp: string; group: string; generation: string };
export type RetentionGroup = {
  version: 1;
  confirmation: string;
  selected: Choice[];
  pending: string[];
  active: Member[];
};

type Entries = { writers: Approval[] }[];
function matches(w: Approval | undefined, choice: Choice) {
  return w && supportedSender(w.route) && w.build === choice.build;
}

// Writer stamps are unique installation-wide. A retained report also
// requires a matching generation in an independently published wave.
export function checkGroup(list: Entries, record: RetentionGroup) {
  const { version, selected, pending, active } = record;
  if (
    version !== 1 ||
    !uuid(record.confirmation) ||
    Object.keys(record).length !== 5 ||
    !Array.isArray(selected) ||
    !Array.isArray(pending) ||
    !Array.isArray(active)
  )
    throw Error("Invalid group");
  const writers = new Map(
    list.flatMap((e) => e.writers.map((w) => [w.stamp, w] as const)),
  );
  const choices = new Map<string, Choice>();
  for (const choice of selected) {
    if (
      Object.keys(choice).length !== 3 ||
      (choice.audience !== "primary" && choice.audience !== "terminal") ||
      choices.has(choice.stamp) ||
      !matches(writers.get(choice.stamp), choice)
    )
      throw Error("Invalid selection");
    choices.set(choice.stamp, choice);
  }
  const released = new Set<string>();
  for (const item of active) {
    const grant = writers.get(item.stamp)?.intake;
    if (
      Object.keys(item).length !== 3 ||
      released.has(item.stamp) ||
      !grant?.retention ||
      grant.retention.group !== item.group ||
      grant.generation !== item.generation ||
      choices.get(item.stamp)?.audience !== grant.retention.audience
    )
      throw Error("Invalid member");
    released.add(item.stamp);
  }
  if (
    new Set(pending).size !== pending.length ||
    pending.some((stamp) => !choices.has(stamp) || released.has(stamp))
  )
    throw Error("Invalid pending group");
}

// An ordinary writer change cannot publish any pending member. If a pending
// selection loses a writer, cancel the entire pending batch. Live peers stay.
export function reconcileGroup(list: Entries, previous?: RetentionGroup) {
  if (!previous) return;
  const writers = new Map(
    list.flatMap((e) => e.writers.map((w) => [w.stamp, w] as const)),
  );
  const selected = previous.selected.filter((c) =>
    matches(writers.get(c.stamp), c),
  );
  const kept = new Set(selected.map((c) => c.stamp));
  const pending = previous.pending.every((stamp) => kept.has(stamp))
    ? previous.pending
    : [];
  const active = previous.active
    .filter((a) => kept.has(a.stamp))
    .map((a) => {
      const intake = writers.get(a.stamp)?.intake;
      if (!intake?.retention || intake.retention.group !== a.group)
        throw Error("Approval changed");
      return { ...a, generation: intake.generation };
    });
  return { ...previous, selected, pending, active };
}
