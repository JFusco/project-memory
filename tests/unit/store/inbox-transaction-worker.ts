import { parentPort, workerData } from "node:worker_threads";
import { access } from "../../../server/store/access.ts";
import { decideLesson } from "../../../server/lessons/inbox/decide.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";

const { origin, raw, roster, barrier, choice, ref } = workerData;
const state = new Int32Array(barrier);
// Both imports and connections to the parent are ready before either submission.
Atomics.add(state, 0, 1);
Atomics.notify(state, 0);
if (Atomics.wait(state, 0, 1, 10000) === "timed-out")
  throw Error("Missing second submitter");
parentPort!.postMessage(
  choice
    ? access(origin.home, origin.project, (s) =>
        decideLesson(s, origin, origin.revision, "pending", 0, ref, choice),
      )
    : submitProposal(origin, raw, {
        current: () => origin,
        initial: () => {
          Atomics.add(state, 1, 1);
          return roster;
        },
      }),
);
