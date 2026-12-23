import { join } from "node:path";
import { localPair } from "../store/desktop-queue.ts";
import { read } from "../store/read.ts";
import { checkoutIdentity } from "./checkout.ts";
import { learningEpoch } from "./learning.ts";
import { destination } from "./proposal-registry.ts";
import {
  safeDesktopPath,
  validStamp,
  type DesktopTarget,
} from "./desktop-sources.ts";

export type Selection = {
  target: DesktopTarget;
  revision: string;
  revisionId: string;
  verify: (queue: string) => void;
};

// Hold only a read snapshot of the project. Never wait for this while
// holding a queue lock. The installation already supplied the exact root.
export function atDesktopTarget<T>(
  directory: string,
  root: string,
  home: string,
  pin: string | undefined,
  run: (s: Selection) => T,
  deadline?: number,
) {
  if (!safeDesktopPath(root) || !safeDesktopPath(home))
    throw Error("Missing selection");
  const { repo, checkoutId, revisionId } = checkoutIdentity(root, deadline);
  if (repo.root !== root || (pin !== undefined && pin !== checkoutId))
    throw Error("New checkout");
  const { project, tree, revision } = repo;
  const dest = destination(directory, home, project);
  const file = join(home, project + ".sqlite");
  localPair(directory, file);
  return read(
    home,
    project,
    (s) => {
      const epoch = learningEpoch(s, project);
      if (!validStamp(epoch) || s.db.location() !== file)
        throw Error("Learning unavailable");
      const target = {
        project,
        tree,
        root,
        home,
        checkoutId,
        epoch,
        physical: dest.physical,
      };
      function verify(queue: string) {
        dest.verify();
        localPair(queue, file);
        if (
          checkoutIdentity(root, deadline).revisionId !== revisionId ||
          learningEpoch(s, project) !== epoch
        )
          throw Error("Target changed");
      }
      return run({ target, revision, revisionId, verify });
    },
    Date.now(),
    deadline,
  );
}
