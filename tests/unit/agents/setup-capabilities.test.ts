import { test } from "node:test";
import assert from "node:assert/strict";
import { resumeSaved } from "../../../server/agents/codex/resume-saved.ts";
import { saveTools } from "../../../server/agents/codex/save-proposal.ts";
import {
  setupCapabilities,
  checkSetupCapabilities,
} from "../../../server/agents/setup-capabilities.ts";

test("Codex CLI and Desktop cannot exchange setup instructions or authority", () => {
  const rows = setupCapabilities();
  const cli = rows.find((row) => row.id === "codex")!;
  const desktop = rows.find((row) => row.id === "codex-desktop")!;
  assert.equal(cli.draft, "suggest_lesson");
  assert.equal(desktop.draft, "prepare_lesson");
  assert.deepEqual(desktop.hooks, []);
  assert.ok(cli.hooks.includes("PostToolUse"));
  assert.ok(desktop.tasks.includes("resume_saved"));
  assert.ok(desktop.tasks.includes("propose_save"));
  assert.ok(
    !cli.progress.length && desktop.progress.includes("start_progress"),
  );
  assert.throws(() =>
    checkSetupCapabilities(
      rows.map((row) => (row === desktop ? { ...cli, id: desktop.id } : row)),
    ),
  );
});

test("a missing task tool, assumed lesson trigger or new permission blocks the guide", () => {
  const rows = setupCapabilities();
  const claude = rows.find((row) => row.id === "claude")!;
  for (const claim of [
    { tasks: claude.tasks.filter((name) => name !== "checkpoint") },
    { hooks: [...claude.hooks, "AfterRepair"] },
    { draft: null },
    { retention: true },
    { savedText: true },
    { publish: true },
  ]) {
    assert.throws(
      () =>
        checkSetupCapabilities(
          rows.map((row) => (row === claude ? { ...row, ...claim } : row)),
        ),
      /Unsupported setup for claude/,
    );
  }
});

test("manual guidance cannot acquire a client’s tool, hook or connection", () => {
  const rows = setupCapabilities();
  for (const row of rows.filter((row) =>
    ["claude-desktop", "grok-desktop", "grok-bot", "generic-mcp"].includes(
      row.id,
    ),
  )) {
    assert.deepEqual(row.hooks, []);
    assert.deepEqual(row.tasks, []);
    assert.deepEqual(row.progress, []);
    assert.equal(row.draft, null);
    for (const fields of [
      { draft: "suggest_lesson" },
      { hooks: ["Stop"] },
      { connection: "Terminal session" },
    ])
      assert.throws(() =>
        checkSetupCapabilities(
          rows.map((entry) => (entry === row ? { ...row, ...fields } : entry)),
        ),
      );
  }
  assert.throws(() => checkSetupCapabilities(rows.slice(0, -1)));
  assert.throws(() => checkSetupCapabilities([...rows, rows[0]]));
});

test("Desktop review names match discovery without asking for approval or opening a store", async () => {
  const review = resumeSaved(
    "/synthetic/saved",
    {
      root: "/synthetic/checkout",
      name: "Example",
      project: "example",
      tree: "tree",
      revision: "commit",
    },
    async () => assert.fail("Unexpected approval"),
    () => false,
  );
  try {
    const list = await review.request({ id: 1, method: "tools/list" });
    const reply = list?.();
    assert.ok(
      reply &&
        "result" in reply &&
        reply.result &&
        "tools" in reply.result &&
        Array.isArray(reply.result.tools),
    );
    const desktop = setupCapabilities().find(
      (row) => row.id === "codex-desktop",
    )!;
    assert.deepEqual(
      desktop.tasks.slice(0, 2),
      reply.result.tools.map((tool) => tool.name),
    );
  } finally {
    review.close();
  }
});

test("changing one client’s task list cannot change a sibling or the next projection", () => {
  const rows = setupCapabilities();
  const claude = rows.find((row) => row.id === "claude")!;
  const codex = rows.find((row) => row.id === "codex")!;
  claude.tasks.pop();
  assert.ok(codex.tasks.includes("checkpoint"));
  assert.ok(
    setupCapabilities()
      .find((row) => row.id === "claude")!
      .tasks.includes("checkpoint"),
  );
});

test("guide generation stops if an actual Desktop save tool disappears", () => {
  const removed = saveTools.pop()!;
  try {
    assert.throws(setupCapabilities, /Unsupported setup for codex-desktop/);
  } finally {
    saveTools.push(removed);
  }
  const desktop = setupCapabilities().find(
    (row) => row.id === "codex-desktop",
  )!;
  assert.ok(desktop.tasks.includes(removed.name));
});
