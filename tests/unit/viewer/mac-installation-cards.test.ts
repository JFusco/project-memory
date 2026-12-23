import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const index = readFileSync(web + "index.html", "utf8");
const scripts = Array.from(index.matchAll(/<script src="([\w-]+)\.js">/g))
  .map((match) => match[1])
  .filter((name) =>
    [
      "components",
      "pages",
      "clients",
      "installation",
      "client-details",
      "add-client",
    ].includes(name),
  )
  .map((name) => readFileSync(web + name + ".js", "utf8"))
  .join("\n");

function card(id: string): string {
  return runInNewContext(scripts + "\nclientDetails(id)", {
    document: { addEventListener() {} },
    id,
  });
}

test("Codex Desktop separates local review, sharing and the example setup", () => {
  const html = card("codex-desktop");
  assert.match(html, /ChatGPT 26\.1218\.51550 in Applications/);
  assert.match(
    html,
    /approved project.*Cancel.*six-digit number.*folder.*Mac window/,
  );
  assert.match(
    html,
    /\$project-memory-resume.*Show tasks.*Preview.*Send once.*chat and its model/,
  );
  assert.match(
    html,
    /\$project-memory-save.*same chat.*changes and removals.*saving locally/,
  );
  assert.match(
    html,
    /No reference to paste.*unconfirmed.*resume in a new chat/,
  );
  assert.match(
    html,
    /Separate demo.*\$project-memory-demo.*fixed examples only/,
  );
  assert.match(html, /separate setup.*source code.*Project Memory Review app/);
  assert.doesNotMatch(
    html,
    /check-codex|Terminal|\/mcp|Cursor|project_memory_baseline/,
  );
});

test("Cursor and the Agents Window retain their own local review guidance", () => {
  for (const id of ["cursor", "grok-build"]) {
    const html = card(id);
    assert.match(html, /Cursor 3\.35\.11 in Applications/);
    assert.match(html, /local project folder/);
    if (id === "grok-build") {
      assert.match(html, /This Mac.*Remote workspaces.*cloud/);
      assert.match(html, /Available Tools.*Global settings/);
    } else
      assert.match(html, /Global settings can still apply in a new folder/);
    assert.match(html, /Agents Window/);
    assert.match(html, /approved review.*Show tasks.*Cancel/);
    assert.doesNotMatch(html, /\$project-memory-|ChatGPT/);
  }
});
