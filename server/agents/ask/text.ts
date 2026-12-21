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
export function reviewText(
  prior: string,
  label: string,
  update: Update,
  status: string[] = [],
) {
  return [
    prior,
    "",
    "Proposed replacement · " + label,
    ...status,
    ...Object.entries(update).map(([key, value]) => key + " · " + value),
  ].join("\n");
}

export function replacement(
  label: string | null,
  handoff: Parameters<Operator["propose"]>[1],
  update: { label: string; note: Update },
) {
  const status: string[] = [];
  let action = handoff ? "Save" : "Create";
  let message =
    "Check the complete proposal and reported checks. Other authorized chats can use this handoff.";
  if (handoff) {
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
      message =
        "The next chat will lose these details from the current handoff: " +
        fields +
        ". Cancel to keep the current version.";
      action = "Save and remove";
    }
  }
  status.push(
    "Proposed status · " + (update.note.interrupted ? "interrupted" : "ready"),
  );
  const prior = transfer(label, handoff);
  return {
    action,
    message,
    text: reviewText(prior, update.label, update.note, status),
  };
}
