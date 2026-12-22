import { parentPort, workerData } from "node:worker_threads";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";

const { origin, raw, roster, barrier } = workerData;
const state = new Int32Array(barrier);
// Both imports and connections to the parent are ready before either submission.
Atomics.add(state, 0, 1);
Atomics.notify(state, 0);
if (Atomics.wait(state, 0, 1, 10000) === "timed-out")
  throw Error("Missing second submitter");
parentPort!.postMessage(
  submitProposal(origin, raw, {
    current: () => origin,
    initial: () => {
      Atomics.add(state, 1, 1);
      return roster;
    },
  }),
);
