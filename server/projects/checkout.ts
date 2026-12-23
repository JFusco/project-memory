import { realpathSync, statSync } from "node:fs";
import { digest, identity } from "./identity.ts";

export function checkoutIdentity(root: string, deadline?: number) {
  const repo = identity(root, deadline);
  if (repo.root !== realpathSync(root)) throw Error("Checkout changed");
  const { dev, ino, birthtimeMs } = statSync(repo.root);
  const checkoutId = digest(
    JSON.stringify([repo.root, repo.project, repo.tree, dev, ino, birthtimeMs]),
  );
  const revisionId = digest(JSON.stringify([checkoutId, repo.revision]));
  return { repo, checkoutId, revisionId };
}
