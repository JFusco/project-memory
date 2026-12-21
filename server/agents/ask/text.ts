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
export function reviewText(prior: string, label: string, update: Update) {
  return [
    prior,
    "",
    "Proposed replacement · " + label,
    ...Object.entries(update).map(([key, value]) => key + " · " + value),
  ].join("\n");
}
