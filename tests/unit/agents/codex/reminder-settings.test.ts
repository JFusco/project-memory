import assert from "node:assert/strict";
import { join } from "node:path";
import test from "node:test";
import { configure } from "../../../../server/projects/configure.ts";
import { access } from "../../../../server/store/access.ts";
import { observer } from "./reminder-fixture.ts";

test("only an opted-in Codex edit handler requests roots and carries a reminder", async (t) => {
  const f = observer(t);
  for (const agent of ["codex", "claude", "cursor", "grok", "grok-build"]) {
    const plain = JSON.stringify(f.config(f.home, agent));
    assert.doesNotMatch(
      plain,
      /PROJECT_MEMORY_HOME=|includeWorkspaceRoots|--draft-reminder=/,
    );
  }
  const home = join(f.root, "Saved tests' $(false)");
  configure(home, f.repo, true);
  const hooks = f.config(home, "codex", "--draft-reminder");
  for (const name of ["UserPromptSubmit", "PostToolUse", "Stop"]) {
    const [handler] = hooks[name][0].hooks;
    assert.match(handler.command, /PROJECT_MEMORY_HOME=/);
    if (name === "PostToolUse") {
      assert.equal(handler.includeWorkspaceRoots, true);
      assert.match(handler.command, /--draft-reminder=[0-9a-f]{64}'$/);
    } else {
      assert.equal(handler.includeWorkspaceRoots, undefined);
      assert.doesNotMatch(handler.command, /draft-reminder=/);
    }
  }
  // The child inherits no home override. All events must go to the same folder.
  const send = (data: Record<string, unknown>) =>
    f.send(data, "desktop", hooks);
  await send({
    ...f.payload,
    hook_event_name: "UserPromptSubmit",
    prompt: "Fix export tests",
  });
  assert.ok(await send({ ...f.edit, tool_use_id: "patch" }));
  await send({ ...f.payload, hook_event_name: "Stop" });
  assert.equal(f.count(), 0);
  access(home, f.repo.project, ({ db }) => {
    assert.deepEqual(
      db
        .prepare("SELECT kind FROM records ORDER BY rowid")
        .all()
        .map((r) => r.kind),
      ["prompt", "tool", "stop"],
    );
  });
});

test("refuse unsupported arguments and unusable destinations", (t) => {
  const f = observer(t);
  const option = "--draft-reminder";
  assert.throws(() => f.config(f.home, "claude", option));
  assert.throws(() => f.config(f.home, "codex", option, "extra"));
  assert.throws(() => f.config(f.home, "codex", option + "=other"));
  assert.throws(() => f.config(f.home + "/.", "codex", option));
  assert.throws(() => f.config("", "codex", option));
  configure(f.home, f.repo, false);
  assert.throws(() => f.config(f.home, "codex", option));
});

test("a marker from another folder cannot consume the valid reminder", async (t) => {
  const f = observer(t);
  const home = join(f.root, "second");
  configure(home, f.repo, true);
  const other = f.config(home, "codex", "--draft-reminder");
  const hooks = structuredClone(f.hooks);
  const handler = hooks.PostToolUse[0].hooks[0];
  handler.command = handler.command.replace(
    /--draft-reminder=\w+/,
    other.PostToolUse[0].hooks[0].command.match(/--draft-reminder=\w+/)[0],
  );
  await f.start();
  assert.equal(
    await f.send({ ...f.edit, tool_use_id: "mismatch" }, "desktop", hooks),
    undefined,
  );
  assert.ok(await f.send({ ...f.edit, tool_use_id: "matched" }));
  assert.equal(f.count(), 2);
});
