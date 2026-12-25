import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = "scripts/mac/dashboard/";
const web = (name: string) => readFileSync(source + "Web/" + name, "utf8");

test("dashboard spacing never redefines a Tailwind container width", () => {
  const base = readFileSync(
    new URL(import.meta.resolve("tailwindcss/theme.css")),
    "utf8",
  );
  const tokens = web("tokens/spacing.css");
  const widths = new Set(
    [...(base + "\n" + tokens).matchAll(/--container-([\w-]+):/g)].map(
      (match) => match[1],
    ),
  );
  assert.ok(widths.has("3xl"));
  const overlaps = (input: string) =>
    [...input.matchAll(/--spacing-([\w-]+):/g)]
      .map((match) => match[1])
      .filter((name) => widths.has(name));
  assert.deepEqual(overlaps("--spacing-3xl: 8px;"), ["3xl"]);
  assert.deepEqual(overlaps(tokens), []);
});

test("native palette keys stay paired while dashboard navigation is dark only", () => {
  assert.doesNotMatch(web("index.html"), /data-action="theme"|Light mode/);
  assert.doesNotMatch(web("navigation.js"), /toggle\("light"/);
  const [dark, light] = web("tokens/colors.css").split("body.light {");
  const names = (block: string) =>
    [...block.matchAll(/--color-([\w-]+):/g)].map((match) => match[1]).sort();
  const all = names(dark);
  assert.ok(all.includes("accent"));
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(names(light), all);
  assert.match(dark, /--color-accent: #9deaca;/);
  assert.match(light, /--color-accent: #006654;/);
});

test("Tailwind emits shared select metrics, theme references and keyboard cues without a global reset", () => {
  const css = execFileSync(process.execPath, [source + "compile-styles.mjs"], {
    encoding: "utf8",
  });
  assert.match(web("index.html"), /href="style\.css"/);
  const link = css.match(/\.link \{([^}]+)\}/)?.[1] ?? "";
  assert.match(link, /min-height: var\(--spacing-control-height\)/);
  assert.match(link, /padding-inline: var\(--spacing-control-inset\)/);
  assert.match(link, /color: var\(--color-accent\)/);
  assert.match(link, /font-size: var\(--text-label\)/);
  assert.doesNotMatch(link, /color: var\(--color-label\)/);
  const declared = new Set(
    [...css.matchAll(/(--[\w-]+):/g)].map((match) => match[1]),
  );
  for (const [, token] of css.matchAll(/var\((--[\w-]+)/g)) {
    assert.ok(declared.has(token), "Missing " + token);
  }
  for (const [key, size] of Object.entries({
    "text-control": 14,
    "radius-control": 8,
    "spacing-control-height": 38,
    "spacing-control-inset": 10,
    "spacing-control-end": 32,
    "spacing-control-icon": 18,
  })) {
    assert.ok(css.includes("--" + key + ": " + size + "px;"), key);
    assert.ok(css.includes("var(--" + key + ")"), key);
  }
  // A color and text size sharing a utility name previously dropped font-size.
  assert.ok(css.includes("font-size: var(--text-control);"));
  assert.ok(css.includes("color: var(--color-ink);"));
  for (const name of ["ink", "field", "muted", "edge", "accent"]) {
    const token = "--color-" + name;
    const declarations = css.match(new RegExp(token + ": #[0-9a-f]{6};", "gi"));
    assert.equal(declarations?.length, 2, name);
    assert.ok(css.includes("var(" + token + ")"), name);
  }
  assert.match(
    css,
    /select, #picker\):focus-visible\s*\{[^}]*outline-color: var\(--color-accent\)/,
  );
  assert.match(
    css,
    /@media \(forced-colors: active\)[\s\S]*appearance: auto;[\s\S]*outline-color: Highlight/,
  );
  assert.doesNotMatch(
    css,
    /@import|@apply|@theme|url\(|::file-selector-button/,
  );
});

test("Activity and lesson filters keep their names, values and native selection", () => {
  const script = ["components", "pages", "activity", "timeline", "lessons"]
    .map((name) => web(name + ".js"))
    .join("\n");
  const html = runInNewContext(
    script +
      '\nactivity.kind="checkpoint";timeline({value:{items:[],more:false}}) + lessonSelect("operation", "Operation", "All operations", [["import", "Import"]])',
    {
      document: { addEventListener() {} },
      labels: { project: "Calendar" },
    },
  );
  assert.equal(html.match(/class="select-field"/g)?.length, 2);
  assert.match(
    html,
    /<select id="kind" aria-label="Event type">.*<option value="checkpoint" selected>Checkpoint<\/option>/,
  );
  assert.match(
    html,
    /<label>Operation<span class="select-field"><select id="lesson-operation"><option value="">All operations<\/option>/,
  );
  assert.match(html, /<option value="import">Import<\/option>/);
});
