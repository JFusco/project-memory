// Preloaded only by disposable CLI tests. Simulate process inspection in
// this child so the observer can run on CI without a live client.
import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { mock } from "node:test";
const exec = childProcess.execFileSync;
const spawn = childProcess.spawnSync;
const app = "/Applications/ChatGPT.app/Contents/";
const terminal = process.env.EXAMPLE_HOST === "terminal";
mock.method(
  childProcess,
  "execFileSync",
  (...args: Parameters<typeof exec>) => {
    if (args[0] !== "/bin/ps") return exec(...args);
    const command = String(args[1]);
    if (command.endsWith("tty=,comm="))
      return terminal
        ? "45 ttys002 /example/codex"
        : "45 ?? " + app + "MacOS/codex";
    return app + "MacOS/ChatGPT";
  },
);
mock.method(childProcess, "spawnSync", (...args: Parameters<typeof spawn>) => {
  if (args[0] !== "/usr/bin/pgrep") return spawn(...args);
  return { status: 1, stdout: "" };
});
syncBuiltinESMExports();

if (process.env.EXAMPLE_HOST === "failed-commit") {
  const execute = DatabaseSync.prototype.exec;
  DatabaseSync.prototype.exec = function (this: DatabaseSync, sql: string) {
    if (sql === "RELEASE operation; COMMIT")
      throw Error("Fixture commit failure");
    return execute.call(this, sql);
  };
}

// Only fail the second delivery insert, after the edit has been recorded.
if (process.env.EXAMPLE_HOST === "failed-claim") {
  const prepare = DatabaseSync.prototype.prepare;
  let writes = 0;
  DatabaseSync.prototype.prepare = function (this: DatabaseSync, sql: string) {
    if (sql.startsWith("INSERT OR IGNORE INTO deliveries") && ++writes === 2)
      throw Error("Fixture reminder failure");
    return prepare.call(this, sql);
  };
}
