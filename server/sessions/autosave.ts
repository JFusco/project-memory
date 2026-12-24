import { stageDraft } from "../handoffs/drafts.ts";
import { randomUUID } from "node:crypto";
import type { Identity } from "../projects/identity.ts";
import { title } from "../privacy/title.ts";
import { saveFor } from "../handoffs/save.ts";
import type { Store } from "../store/access.ts";
import { assign, type Connection } from "./connection.ts";

export type Binding = {
  task: string | null;
  version: number;
  receipt: string;
  reviewRequired?: boolean;
};

// The ephemeral receipt acknowledges the previous reply. It cannot choose
// a destination, supply a version or authorize an unverified connection.
export function autosave(
  s: Store,
  repo: Identity,
  c: Connection,
  binding: Binding,
  input: Record<string, unknown>,
  mode: "automatic" | "reviewed" = "automatic",
) {
  const { receipt, title: label, ...note } = input;
  if (receipt !== binding.receipt) throw Error("Read required");
  let task = binding.task;
  if (task === null) {
    const name = title(label);
    task = "handoff:" + randomUUID();
    assign(s, c, task);
    s.db
      .prepare("INSERT INTO handoff_titles VALUES(?,?,?)")
      .run(c.tree, task, name);
  } else if (label !== undefined) throw Error("Task already named");
  const result = saveFor(s, repo, { ...c, task }, binding.version, note, mode);
  if (result.reviewRequired) {
    const drafted = stageDraft(s, repo, c, task, binding.version, note);
    return { task, result: { ...result, drafted } };
  }
  return { task, result };
}
