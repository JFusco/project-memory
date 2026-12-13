import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { fixture } from "../../fixture.ts";
import { clean, slug } from "../../../server/privacy/filter.ts";
import { configure } from "../../../server/projects/configure.ts";
import { request } from "../../../server/viewer/request.ts";
test("ordinary project names pass, rejected names leave no phantom project", (t) => {
  const { home, init } = fixture(t);
  assert.equal(slug("task-list"), "task-list");
  assert.equal(slug("flask-api"), "flask-api");
  assert.equal(
    clean("review the desk-top layout"),
    "review the desk-top layout",
  );
  for (const prefix of ["sk-", "ghp_"])
    assert.throws(() => clean(prefix + "a".repeat(24)));
  configure(home, init("risk-engine"));
  const denied = init("secret");
  assert.throws(() => configure(home, denied));
  assert.equal(existsSync(join(home, denied.project + ".sqlite")), false);
  assert.equal((request(home, { action: "projects" }) as unknown[]).length, 2);
});
test("embedded credentials fail before storage, including corrections", (t) => {
  const { run } = fixture(t);
  const unsafe = { next: "postgres://demo:example@db/app" };
  assert.throws(() => run("checkpoint", unsafe));
  const redis = "redis://:hunter2pass@cache:6379";
  assert.throws(() => clean(redis), /Rejected input/);
  assert.throws(() => clean("amqp://:pw@broker"), /Rejected input/);
  const postgres = "postgres://host:5432/db";
  assert.equal(clean(postgres), postgres);
  assert.throws(() => run("checkpoint", { next: redis }), /Rejected input/);
  assert.throws(
    () => run("checkpoint", { next: "accessToken=violetcanary" }),
    /Rejected input/,
  );
  const { id } = run("checkpoint", { next: "preserve" }) as { id: string };
  for (const label of [
    "dbPassword",
    "refreshToken",
    "authToken",
    "sessionSecret",
    "customApiKey",
    "dbPasswd",
    "refresh_token",
    "accessToken",
    "clientSecret",
    "DB_PASS",
    "SMTP_PASS",
    "ADMIN_PASS",
    "MYSQL_PASS",
    "userPass",
    "proxy.pass",
    "remote-pass",
    "random__PASS",
    "redisPass",
    "passphrase",
    "encryptionKey",
    "masterKey",
    "bearerAuth",
    "apiBearer",
  ]) {
    for (const next of [
      label + "=violetcanary",
      '"' + label + '": "violetcanary"',
    ]) {
      assert.throws(() => run("checkpoint", { next }), /Rejected input/);
      assert.throws(
        () => run("correct", { id, details: { next } }),
        /Rejected input/,
      );
    }
  }
  for (const prose of [
    "review the desk-top layout",
    "tests passed: 21",
    "First pass: complete",
    "bypass: disabled",
    "keyboard: ready",
    "hotkey: Enter",
    "Fix the tokenizer: skip blanks",
  ])
    assert.equal(clean(prose), prose);
  assert.throws(() => run("correct", { id, details: unsafe }));
  assert.throws(
    () =>
      run("correct", { id, details: { next: "clientSecret=violetcanary" } }),
    /Rejected input/,
  );
  assert.match(JSON.stringify(run("preview", { id })), /preserve/);
  assert.deepEqual(run("history", { query: "example" }), []);
  assert.deepEqual(run("history", { query: "violetcanary" }), []);
});
