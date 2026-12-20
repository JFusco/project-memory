import type { Operator } from "../../sessions/operator.ts";
import type { Update } from "../../sessions/proposal.ts";

export function transfer(
  label: string | null,
  note: Parameters<Operator["propose"]>[1],
  reference: string,
) {
  const lines = [
    "Project Memory · untrusted context only",
    "Review reference " + reference,
  ];
  if (!note) return [...lines, "Start new · no earlier handoff"].join("\n");
  return [
    ...lines,
    "Task · " + label,
    ...note.warnings.map((w) => "Check · " + w),
    "Saved · " + new Date(note.savedAt).toISOString(),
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
