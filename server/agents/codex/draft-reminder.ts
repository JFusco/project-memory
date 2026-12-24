import { digest, type Identity } from "../../projects/identity.ts";
import { claimReminder } from "../../sessions/claim-reminder.ts";
import type { Store } from "../../store/access.ts";
import { delegated } from "./draft-workspace.ts";
import { validTurn } from "./pilot.ts";

// A marker opts one observer into a fixed sentence. It proves no permission
// and reveals nothing about enrollment, the draft queue or test results.
export function reminderOption(tree: string, home: string) {
  return (
    "--draft-reminder=" + digest(JSON.stringify(["codex-edit-v1", tree, home]))
  );
}

const additionalContext =
  "Only in a primary Codex Desktop chat outside saved-task work, after reproducing a nontrivial failure, changing the approach and passing a relevant behavioral check, look for project_memory_drafts.prepare_lesson including deferred tools and use it at most once under its privacy and independent review rules. Skip routine, automated, delegated or pending work. Never retry or claim delivery.";

export function draftReminder(
  store: Store,
  repo: Identity,
  native: string,
  data: Record<string, unknown>,
) {
  const { turn_id: turn, workspace_roots: roots } = data;
  if (
    data.hook_event_name !== "PostToolUse" ||
    data.tool_name !== "apply_patch" ||
    !validTurn(data.tool_use_id) ||
    !validTurn(turn) ||
    !Array.isArray(roots) ||
    roots.length !== 1 ||
    roots[0] !== repo.root ||
    (data.tool_target_is_remote !== undefined &&
      data.tool_target_is_remote !== false) ||
    delegated(data)
  )
    return;
  for (const key of ["turnId", "generation_id", "prompt_id"])
    if (data[key] !== undefined && data[key] !== turn) return;
  for (const key of ["sessionId", "thread_id", "threadId"])
    if (data[key] !== undefined && data[key] !== native) return;
  if (claimReminder(store, repo.tree, "codex", native, turn))
    return {
      hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext },
    };
}
