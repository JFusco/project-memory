import { identity, type Identity } from "../projects/identity.ts";
export function validWorkspace(
  tree: string,
  data: Record<string, unknown>,
  resolved?: Identity,
) {
  // Only the marked observer requests roots. With no executor Codex
  // supplies [], so keep ordinary cwd capture but never emit a reminder.
  const reported = data.workspace_roots;
  const roots =
    resolved && Array.isArray(reported) && reported.length === 0
      ? undefined
      : reported;
  if (roots !== undefined && (!Array.isArray(roots) || roots.length !== 1))
    return false;
  const supplied = [
    ...(Array.isArray(roots) ? roots : []),
    ...(data.cwd === undefined ? [] : [data.cwd]),
  ];
  return (
    !!supplied.length &&
    supplied.every(
      (path) =>
        typeof path === "string" &&
        path.startsWith("/") &&
        ((resolved?.tree === tree && path === resolved.root) ||
          identity(path).tree === tree),
    )
  );
}
