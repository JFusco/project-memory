import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { access } from "../../../../server/store/access.ts";
import { enrollment } from "../../projects/proposal-fixture.ts";

const yes = () => true;
test("the native deadline can shorten the 2.5 second budget but cannot extend it", (t) => {
  const { home, repo, raw, change, connect, stored } = enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  access(home, repo.project, ({ db }) =>
    db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
  );
  const before = stored();
  let now = 0,
    accepted = 0;
  t.mock.method(performance, "now", () => now);
  const exec = DatabaseSync.prototype.exec;
  const waits: number[] = [];
  t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, sql: string) {
      const wait = /^PRAGMA busy_timeout=(\d+);/.exec(sql);
      if (wait) waits.push(Number(wait[1]));
      return exec.call(this, sql);
    },
  );
  for (const [limit, elapsed] of [
    [1000, 1000],
    [60000, 2500],
  ]) {
    const start = now;
    send(
      raw,
      () => {
        now += 25;
        return true;
      },
      () => {
        accepted++;
        now = start + elapsed;
        return true;
      },
      start + limit,
    );
    assert.deepEqual(stored(), before);
  }
  assert.equal(accepted, 2);
  // Each submission waits on the installation first, then the project.
  assert.deepEqual(waits, [975, 950, 1500, 2450]);
  send(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
  assert.equal(stored().sentinel, false);
});

test("join retries one busy reservation before discovery and never retries a denial", (t) => {
  const { change, connect, raw, stored } = enrollment(t);
  change("apply", ["claude"]);
  const exec = DatabaseSync.prototype.exec;
  let attempts = 0;
  let busy = 1;
  const lock = t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, sql: string) {
      if (sql.startsWith("PRAGMA busy_timeout=")) {
        attempts++;
        if (busy-- > 0)
          throw Object.assign(Error("Roster busy"), {
            code: "ERR_SQLITE_ERROR",
            errcode: 5,
          });
      }
      return exec.call(this, sql);
    },
  );
  const send = connect();
  assert.equal(attempts, 2);
  attempts = 0;
  assert.throws(() => connect("grok"), /Writer unavailable/);
  assert.equal(attempts, 1);
  attempts = 0;
  busy = 3;
  assert.throws(() => connect(), /Roster busy/);
  assert.equal(attempts, 2);
  attempts = 0;
  busy = 2;
  let elapsed = 0;
  const clock = t.mock.method(performance, "now", () => {
    if (attempts === 1) elapsed = 2500;
    return elapsed;
  });
  assert.throws(() => connect(), /Reservation expired/);
  assert.equal(attempts, 1);
  clock.mock.restore();
  lock.mock.restore();
  send(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
});
