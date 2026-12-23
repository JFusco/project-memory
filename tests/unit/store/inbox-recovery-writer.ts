import { writeSync } from "node:fs";
import { decideLesson } from "../../../server/lessons/inbox/decide.ts";
import { reviewPage } from "../../../server/lessons/inbox/review.ts";
import type { ProposalOrigin } from "../../../server/projects/proposal-writers.ts";
import { access } from "../../../server/store/access.ts";

// The parent owns this disposable fixture. Never commit, even if the parent
// misses the signal to terminate the process at the final selection check.
process.once("message", (origin: ProposalOrigin) => {
  const { home, project, revision } = origin;
  let ready = false;
  access(
    home,
    project,
    (s) => {
      const [item] = reviewPage(s, origin, revision, "pending", 0).items;
      const { problem, fix, check, ref } = item;
      s.db.exec("PRAGMA cache_size=4");
      if (
        decideLesson(s, origin, revision, "pending", 0, ref, {
          action: "save",
          problem,
          fix,
          check,
        }) !== "done"
      )
        throw Error("Missing decision");
      s.db.exec("UPDATE deliveries SET received=2");
      ready = true;
    },
    false,
    Date.now(),
    () => {
      if (!ready) return;
      writeSync(1, "ready");
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000);
      throw Error("Abort uncommitted fixture");
    },
  );
});
