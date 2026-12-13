import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
test("expiry commits even when the requested operation rolls back", (t) => {
  const { run, home, repo } = fixture(t);
  run("checkpoint", { next: "preserve" });
  run("observe", {
    kind: "prompt",
    prompt: "database",
    agent: "claude",
    mode: "interactive",
    native: "first",
    eventId: "fixture",
  });
  assert.throws(
    () =>
      access(
        home,
        repo.project,
        ({ db }) => {
          db.exec("DELETE FROM records");
          throw Error("cancel");
        },
        false,
        Date.now() + 31 * 86400000,
      ),
    /cancel/,
  );
  access(home, repo.project, ({ db }) => {
    assert.equal(db.prepare("SELECT * FROM deliveries").all().length, 0);
    assert.equal(db.prepare("SELECT * FROM records").all().length, 1);
    assert.equal(
      db.prepare("SELECT * FROM lookup WHERE lookup MATCH 'database'").all()
        .length,
      0,
    );
  });
});
