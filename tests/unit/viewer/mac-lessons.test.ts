import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = ["components", "pages", "lessons"]
  .map((name) =>
    readFileSync("scripts/mac/dashboard/Web/" + name + ".js", "utf8"),
  )
  .join("\n");
const report = {
  operation: "import",
  symptom: "incomplete-result",
  agent: "codex",
  failed: 'Read <button> & "skip"',
  resolution: "Read all batches",
  reportedCheck: "Ran <script>",
  evidence: "reported",
  sameRevision: null,
  approvals: 0,
  created: 10,
  checked: null,
};
function render(data: object, call = "lessons(data)") {
  return String(
    runInNewContext(source + "\n" + call, {
      labels: { project: "A <b>", saved: "<i>Chosen", activity: "Other" },
      document: { addEventListener() {} },
      data,
    }),
  );
}

test("private reports escape all prose and distinguish evidence from permissions and revisions", () => {
  const verified = {
    ...report,
    evidence: "verified",
    sameRevision: false,
    approvals: 2,
    checked: 20,
  };
  const disputed = {
    ...report,
    agent: "claude",
    sameRevision: true,
    evidence: "disputed",
  };
  const html = render({
    value: { learning: true, items: [report, verified, disputed], withheld: 1 },
  });
  assert.match(html, /1 report withheld/);
  assert.match(html, /Private Project Memory reports/);
  assert.match(html, /Saved tasks · &lt;i&gt;Chosen/);
  assert.match(html, /A &lt;b&gt;/);
  assert.match(html, /Read &lt;button&gt; &amp; &quot;skip&quot;/);
  assert.match(html, /Ran &lt;script&gt;/);
  assert.doesNotMatch(html, /<button>|<script>|<i>Chosen|Other|<b>/);
  assert.match(html, /Unknown commit/);
  assert.match(html, /Approval records currently retained · 2/);
  assert.match(html, /Different commit/);
  assert.match(html, /Codex \(Desktop or CLI\)/);
  assert.match(html, /may no longer apply/);
  assert.match(html, /Office guidance/);
  const filtered = render(
    [report, verified, disputed],
    'lessonResults(data,"import","disputed")',
  );
  assert.match(filtered, /1 of 3 visible/);
  assert.match(filtered, /Claude Code/);
  assert.match(filtered, /Check time unavailable/);
  assert.doesNotMatch(filtered, /Codex/);
  assert.match(
    render([report], 'lessonResults(data,"test","")'),
    /No matching reports/,
  );
});
test("a Desktop report keeps the approval limit when check time is unavailable", () => {
  const desktop = render(
    {
      ...report,
      agent: "codex-desktop",
      evidence: "unavailable",
      approvals: 20,
    },
    "lessonCard(data)",
  );
  assert.match(desktop, /Codex Desktop/);
  assert.match(desktop, /Check unavailable/);
  assert.match(desktop, /Check time unavailable/);
  assert.match(desktop, /Approval records currently retained · 20/);
  assert.doesNotMatch(desktop, /Independently verified|or CLI/);
  assert.match(render(report, "lessonCard(data)"), /Codex \(Desktop or CLI\)/);
});

test("missing, unsupported, unavailable, off, empty and fully withheld reports have different messages", () => {
  const blank = { learning: true, items: [], withheld: 0 };
  assert.match(render({ state: "missing" }), /Choose a saved tasks folder/);
  assert.match(render({ state: "unsupported" }), /Lesson status unknown/);
  assert.match(render({ state: "busy" }), /folder is busy/);
  assert.match(
    render({ value: { ...blank, learning: false } }),
    /Learning is off/,
  );
  assert.match(render({ value: blank }), /No retained reports</);
  const hidden = render({ value: { ...blank, withheld: 2 } });
  assert.match(hidden, /No retained reports can be shown safely/);
  assert.match(hidden, /2 reports withheld/);
  assert.doesNotMatch(hidden, /No retained reports</);
});
