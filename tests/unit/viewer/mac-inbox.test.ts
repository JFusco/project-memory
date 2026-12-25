import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const scripts = ["components", "pages", "lessons", "inbox", "lesson-actions"]
  .map((part) => readFileSync(web + part + ".js", "utf8"))
  .join("\n");
function render(result: object, kind = "pending", page = 0, outcome?: string) {
  return String(
    runInNewContext(scripts + "\nlessons(result,view)", {
      labels: { project: "Calendar <a>", saved: "<b>Saved" },
      document: { addEventListener() {} },
      result,
      view: { kind, page, outcome },
    }),
  );
}
const draft = {
  operation: "build",
  symptom: "missing-dependency",
  agents: ["codex", "codex-desktop", "claude", "grok", "cursor", "grok-build"],
  sameRevision: false,
  blocked: false,
  problem: 'Read <button> & "skip"',
  fix: "Install </dd><script>",
  check: "Ran <img src=x>",
};
const blank = { items: [], more: false, withheld: 0, full: false };

test("For review displays escaped text, fixed categories and client names without offering a decision in HTML", () => {
  const html = render({
    treeLabel: "<tree>",
    value: {
      ...blank,
      items: [
        {
          ...draft,
          id: "store-key",
          ref: "native-reference",
          token: "decision-token",
          path: "/private/local",
        },
      ],
    },
  });
  assert.match(html, /Calendar &lt;a&gt;.*&lt;tree&gt;/);
  assert.match(html, /Saved tasks · &lt;b&gt;Saved/);
  assert.match(html, /Build · Missing dependency/);
  assert.match(html, /<span class="inbox-flag">Unverified<\/span>/);
  assert.doesNotMatch(html, /Open to check/);
  assert.match(
    html,
    /Codex CLI, Codex Desktop, Claude Code, Grok CLI \(source unverified\), Cursor, Grok Build · Different commit/,
  );
  assert.match(html, /Read &lt;button&gt; &amp; &quot;skip&quot;/);
  assert.doesNotMatch(html, /Install|Ran |Reported check|<dl>|>Fix</);
  assert.match(html, /data-action="lesson-open-0"[^>]*>Review</);
  assert.match(html, /For review/);
  assert.doesNotMatch(html, /lesson-reports/);
  assert.doesNotMatch(html, /review window|minutes|>Setup</);
  assert.match(html, /Drafts expire after 30 days/);
  assert.doesNotMatch(
    html,
    /<a>|<b>|<tree>|<button>|<script|<img|store-key|native-reference|decision-token|private\/local|<input|<textarea|contenteditable|>Save privately<|>Dismiss<|>Forget</,
  );
  const foreign = render({
    value: {
      ...blank,
      items: [
        {
          ...draft,
          operation: "unsafe-operation",
          symptom: "unsafe-symptom",
          agents: ["__proto__", "unsafe-agent"],
          sameRevision: null,
        },
      ],
    },
  });
  assert.match(foreign, /Other operation · Other symptom/);
  assert.match(foreign, /Unknown client · Commit unknown/);
  assert.doesNotMatch(foreign, /unsafe-|__proto__/);
});

test("saved lessons defer checks to the native reader and have no automatic 30-day cutoff", () => {
  const html = render(
    {
      value: {
        ...blank,
        items: [
          {
            ...draft,
            agents: [],
            sameRevision: null,
            measurement: "verified",
            claim: "node-test-inventory/v1",
          },
        ],
      },
    },
    "saved",
  );
  assert.match(html, /lesson-saved" aria-selected="true"/);
  assert.match(html, /Saved privately/);
  assert.doesNotMatch(html, /Install|Ran |Reported check|<dl>|>Fix</);
  assert.match(html, /<span class="inbox-flag">Open to check<\/span>/);
  assert.doesNotMatch(html, /verified|node-test-inventory|Search compared/i);
  assert.match(html, /until forgotten or learning is turned off/);
  assert.match(html, /data-action="lesson-open-0"[^>]*>View saved lesson</);
  assert.doesNotMatch(
    html,
    /30 days|Commit unknown|Codex|Independently verified|>Review</,
  );
});

test("full project, empty checkout and withheld pages are independent and paging survives a hidden page", () => {
  const full = render({ value: { ...blank, full: true } });
  assert.match(full, /project inbox is full/);
  assert.match(full, /across all checkouts/);
  assert.match(full, /No suggestions for review/);
  assert.match(render({ value: blank }, "saved"), /No saved lessons/);
  const hidden = render(
    { value: { ...blank, withheld: 20, more: true } },
    "saved",
    1,
  );
  assert.match(hidden, /20 items withheld/);
  assert.match(hidden, /Only turning off learning can remove withheld saves/);
  assert.match(hidden, /all drafts and saved lessons across this project/);
  const pending = render({ value: { ...blank, withheld: 1 } });
  assert.match(pending, /1 item withheld/);
  assert.doesNotMatch(pending, /remove withheld saves/);
  assert.match(hidden, /No visible lessons on this page/);
  assert.match(hidden, /lesson-prev.*Previous/);
  assert.match(hidden, /Page 2/);
  assert.match(hidden, /lesson-next.*Next/);
  assert.doesNotMatch(hidden, /No saved lessons|lesson-open|inbox is full/);
  const last = render({ value: blank }, "saved", 2);
  assert.match(last, /lesson-prev/);
  assert.doesNotMatch(last, /lesson-next|No saved lessons/);
});

test("folder and learning states are distinct from empty inboxes", () => {
  for (const [state, message] of Object.entries({
    missing: /Choose a saved tasks folder/,
    unsupported: /Lesson inbox unsupported/,
    "wrong-project": /Saved folder belongs to another project/,
    "learning-off": /Learning is off/,
    "no-inbox": /No lesson inbox yet.*Learning is on.*first suggestion/s,
    "needs-recovery": /folder needs recovery.*last change is unknown/s,
    busy: /folder is busy/,
    incompatible: /can’t read this version/,
    "checkout-changed": /project changed/,
    unavailable: /Can’t read this folder/,
  })) {
    const html = render({ state, value: { ...blank, items: [draft] } });
    assert.match(html, message);
    assert.doesNotMatch(html, /No suggestions|lesson-open/);
    if (state === "no-inbox" || state === "needs-recovery") {
      const saved = render({ state }, "saved");
      assert.match(saved, message);
      assert.doesNotMatch(saved, /Learning is off|No saved lessons|Retry|busy/);
    }
  }
});

test("results from the in-app editor never echo private errors or imply success on unknown replies", () => {
  for (const [state, message] of Object.entries({
    saved: /Lesson saved privately/,
    dismissed: /Matching suggestions.*30 days/,
    forgotten: /Lesson forgotten/,
    cancelled: /Review cancelled/,
    blocked: /Review paused.*matching copy is withheld/,
    stale: /list changed/,
    "invalid-edit": /edited lesson couldn’t be saved/,
    busy: /folder is busy/,
    unavailable: /Review is unavailable/,
    uncertain: /Result unknown. Refresh and check both For review and Saved/,
    "<private-error>":
      /Result unknown. Refresh and check both For review and Saved/,
  })) {
    const kind = state === "forgotten" ? "saved" : "pending";
    const html = render({ value: blank }, kind, 0, state);
    assert.match(html, /id="lesson-outcome" role="status" tabindex="-1"/);
    assert.match(html, message);
    assert.doesNotMatch(html, /private-error/);
    if (state !== "saved") assert.doesNotMatch(html, /Lesson saved privately/);
  }
});

test("triage shows just the first sentence and cuts long text before escaping it", () => {
  const problem =
    "Dropped <last> row. This second sentence stays in the editor.";
  const long = "x".repeat(138) + "📄" + "<private>";
  const items = [
    { ...draft, problem },
    { ...draft, problem: long },
  ];
  const html = render({ value: { ...blank, items } });
  assert.match(html, /Dropped &lt;last&gt; row\.<\/bdi>/);
  assert.match(html, /📄…<\/bdi>/);
  assert.doesNotMatch(html, /second sentence|private>|&lt;private|�/);
  assert.match(html, /aria-describedby="lesson-heading-1 lesson-summary-1"/);
});

test("a withheld match disables only that suggestion and explains how review can resume", () => {
  const html = render({
    value: { ...blank, items: [{ ...draft, blocked: true }, draft] },
  });
  assert.match(html, /A matching copy is withheld.*cleared after expiry/);
  assert.match(html, /disabled data-action="lesson-open-0"[^>]*lesson-hold-0/);
  assert.match(html, /class="btn main" data-action="lesson-open-1"/);
  assert.doesNotMatch(html, /lesson-hold-1|item withheld for safety/);
});

test("a recovery read keeps a confirmed decision and presents separate recovery guidance", () => {
  for (const [outcome, message] of Object.entries({
    saved: /Lesson saved privately/,
    dismissed: /Matching suggestions.*30 days/,
    forgotten: /Lesson forgotten/,
  })) {
    const html = render(
      { state: "needs-recovery", value: { ...blank, items: [draft] } },
      outcome === "forgotten" ? "saved" : "pending",
      0,
      outcome,
    );
    assert.match(html, message);
    assert.match(html, /folder needs recovery.*recover this folder/s);
    assert.doesNotMatch(
      html,
      /last change is unknown|Result unknown|lesson-open/,
    );
    assert.equal(html.match(/id="lesson-outcome"/g)?.length, 1);
  }
});
