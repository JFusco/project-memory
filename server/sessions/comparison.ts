import { digest, type Identity } from "../projects/identity.ts";

// Comparison hints detect mix-ups. The local operator always chooses the task.
export function reviewReference(
  repo: Identity,
  task: string | null,
  version: number,
  label: string | null,
  labels: readonly string[],
) {
  const values = [
    repo.project,
    repo.tree,
    repo.root,
    repo.revision,
    task,
    version,
    task === null ? labels : label,
  ];
  return "PM-" + digest(JSON.stringify(values)).slice(0, 24);
}

// A commit between explicit reviews is normal. Each individual review pins HEAD.
export function comparison(
  repo: Identity,
  task: string,
  version: number,
  label: string,
  chat: string,
) {
  const values = [
    repo.project,
    repo.tree,
    repo.root,
    task,
    version,
    label,
    chat,
  ];
  return "DS-" + digest(JSON.stringify(values)).slice(0, 24);
}
