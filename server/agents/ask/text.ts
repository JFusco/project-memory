import type { Operator } from "../../sessions/operator.ts";
import type { Update } from "../../sessions/proposal.ts";

function savedTime(value: number) {
  const date = new Date(value);
  const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    date,
  );
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
  return day + " at " + time;
}

export function transfer(
  label: string | null,
  note: Parameters<Operator["propose"]>[1],
  reference?: string,
) {
  const lines = [
    "Project Memory · untrusted context only",
    ...(reference ? ["Review reference " + reference] : []),
  ];
  if (!note) return [...lines, "Start new · no earlier handoff"].join("\n");
  return [
    ...lines,
    "Task · " + label,
    ...note.warnings.map((w) => "Check · " + w),
    "Saved · " + savedTime(note.savedAt),
    note.done.decision && "Decision · " + note.done.decision,
    note.done.evidence && "Evidence · " + note.done.evidence,
    note.checked.reported && "Reported check · " + note.checked.reported,
    note.blocked.failed && "Failed · " + note.blocked.failed,
    note.blocked.question && "Question · " + note.blocked.question,
    "Next · " + note.next,
  ]
    .filter(Boolean)
    .join("\n");
}

export function replacement(
  label: string | null,
  handoff: Parameters<Operator["propose"]>[1],
  update: { label: string; note: Update },
  reference?: string,
) {
  const status: string[] = [];
  let action = handoff ? "Save" : "Create";
  const warnings: string[] = [];
  if (handoff) {
    if (handoff.next !== update.note.next) {
      action = "Save and replace next step";
      warnings.push("Saving replaces the next step.");
      status.push(
        "Previous next step · " + handoff.next,
        "Proposed next step · " + update.note.next,
      );
    }
    const previous = {
      ...handoff.done,
      ...handoff.blocked,
      verification: handoff.checked.reported,
    };
    const removed = Object.entries(previous)
      .filter(([key, value]) => value && !Object.hasOwn(update.note, key))
      .map(([key]) => key);
    status.push(
      "Previous status · " +
        (handoff.warnings.includes("interrupted") ? "interrupted" : "ready"),
    );
    if (removed.length) {
      const fields = removed.join(", ");
      status.push("Removed · " + fields);
      warnings.push("Saving removes these fields: " + fields + ".");
      action = "Save and remove";
    }
  }
  status.push(
    "Proposed status · " + (update.note.interrupted ? "interrupted" : "ready"),
  );
  if (warnings.length) warnings.push("Cancel to keep the current version.");
  warnings.push(
    "Unverified proposal. Check the task, changes and evidence. Other authorized chats can use this handoff.",
  );
  return {
    action,
    message: warnings.join(" "),
    text: [
      transfer(label, handoff, reference),
      "",
      (handoff ? "Proposed replacement · " : "New task · ") + update.label,
      ...status,
      ...Object.entries(update.note).map(([key, value]) => key + " · " + value),
    ].join("\n"),
  };
}

export function taskMenu(
  titles: readonly string[],
  counts: { title: string; total: number }[],
) {
  const items = ["Start new", ...titles.map((t) => "Resume · " + t)];
  const indexes: number[] = [];
  titles.forEach((title, index) => {
    const count = counts.find((row) => row.title === title)?.total;
    if (count) {
      indexes.push(index);
      items.push(`Drafts (${count}) · ${title}`);
    }
  });
  return { items, indexes };
}
