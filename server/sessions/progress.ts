import { stageDraft } from "../handoffs/drafts.ts";
import { identity } from "../projects/identity.ts";
import { access, type Store } from "../store/access.ts";
import type { Connection } from "./connection.ts";

// Retain only a write capability for the reviewed task, never a grant for a
// client or a lookup by chat metadata. A later commit may change the revision.
export function progressWriter(
  home: string,
  owner: Connection,
  verify: (s: Store) => string,
  version: number,
  active: () => boolean,
) {
  const task = access(home, owner.project, (s) => {
    const selected = verify(s);
    if (!active()) throw Error("Review expired");
    return selected;
  });
  return (note: Record<string, unknown>, live: () => boolean) =>
    access(home, owner.project, (s) => {
      if (!live()) throw Error("Progress closed");
      const here = identity(owner.root);
      const drafted = stageDraft(s, here, owner, task, version, note, "local");
      const after = identity(owner.root);
      if (
        after.tree !== here.tree ||
        after.root !== here.root ||
        after.project !== here.project ||
        after.revision !== here.revision ||
        !live()
      )
        throw Error("Progress changed");
      return drafted;
    });
}
