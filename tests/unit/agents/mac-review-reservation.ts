import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { parentPort, workerData } from "node:worker_threads";

// Only this test worker pauses SQLite. Import the actual decision worker after
// installing a barrier so no timing assumptions enter the production protocol.
const { phase, barrier } = workerData;
const exec = DatabaseSync.prototype.exec;
const writers = new WeakSet<DatabaseSync>();
let maintenance = 0;
let commits = 0;
DatabaseSync.prototype.exec = function (this: DatabaseSync, sql: string) {
  if (sql.endsWith("BEGIN IMMEDIATE")) {
    writers.add(this);
    if (phase === "waiting") {
      // Prove a competing reservation really is blocking this connection.
      // The original statement restores the normal timeout and waits for it.
      try {
        exec.call(this, "PRAGMA busy_timeout=0; BEGIN IMMEDIATE");
        throw Error("Expected a held reservation");
      } catch (error) {
        if ((error as { errcode?: number }).errcode !== 5) throw error;
      }
      parentPort!.postMessage("blocked");
    }
  }
  if (
    writers.has(this) &&
    sql.startsWith("CREATE TABLE IF NOT EXISTS baseline")
  ) {
    maintenance++;
    if (phase === "accepted") {
      parentPort!.postMessage("before maintenance");
      if (Atomics.wait(barrier, 0, 0, 10000) === "timed-out")
        throw Error("Missing cancellation attempt");
    }
  }
  exec.call(this, sql);
  if (writers.has(this) && sql.endsWith("COMMIT")) commits++;
};

// Supply only the OS peer identity in this synthetic worker. The real worker
// still compares the host and arbitrates the atomic cancellation flag.
const peer = new URL("../../../server/agents/lesson-peer.ts", import.meta.url)
  .href;
const hooks = registerHooks({
  load(url, context, nextLoad) {
    if (url === peer)
      return {
        format: "module",
        source:
          "export const authorizedLessonHost = () => Buffer.alloc(32, 42);",
        shortCircuit: true,
      };
    return nextLoad(url, context);
  },
});

try {
  await import("../../../server/agents/lesson-worker.ts");
  parentPort!.postMessage({ maintenance, commits });
} finally {
  hooks.deregister();
  DatabaseSync.prototype.exec = exec;
}
