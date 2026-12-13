import { identity } from "../projects/identity.ts";
export function validWorkspace(tree: string, data: Record<string, unknown>) {
  const roots = data.workspace_roots;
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
        identity(path).tree === tree,
    )
  );
}
