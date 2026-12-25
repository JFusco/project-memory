import assert from "node:assert/strict";
import { test } from "node:test";
import { clean } from "../../../../server/privacy/filter.ts";
import { guidance, observation } from "../../../../server/lessons/validate.ts";
import { ruleIdentity } from "../../../../server/lessons/rule.ts";
import { lessonMessage } from "../../../../server/mcp/lessons.ts";
import { suggestionCall } from "../../../../server/mcp/suggestion.ts";
import { desktopCall } from "../../../../server/mcp/desktop-draft.ts";
import { access } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import { initializeInbox } from "../../../../server/store/inbox.ts";
import { insertPrivateLesson } from "../../../../server/lessons/inbox/save.ts";
import {
  canonicalCard,
  cardKey,
} from "../../../../server/lessons/inbox/card.ts";
import { reviewPage } from "../../../../server/lessons/inbox/review.ts";
import { example } from "../fixture.ts";
import { rule } from "../proof.ts";
import { inboxFixture } from "./fixture.ts";

const reset = "Resetting a password failed";
const expired = "API token expired";
const legacyWording = {
  problem: "Passed nextToken to the following request",
  fix: "Ran pwd before the migration",
  check: "Restarted the system: the queue drained",
};
const technicalValues = [
  "APITOKEN=violetcanary",
  "ACCESSTOKEN=violetcanary",
  "refreshToken: violetcanary",
  "CLIENTSECRET=violetcanary",
  "DBPWD=violetcanary",
  "SECRETKEY=violetcanary",
  "APITOKENVALUE violetcanary",
  "apitokenvalue is violetcanary",
  "PASSWORDHASH is violetcanary",
  "CLIENTSECRETVALUE=violetcanary",
  "MYPRIVATEKEYFILE violetcanary",
  "client_secret_value: violetcanary",
  "Refreshed the access tokens violetcanary",
  "TOKENS=violetcanary",
  "PASSWORDS=violetcanary",
  "AUTH_TOKEN is violetcanary",
  "DbPassword is violetcanary",
  "DBPWD is violetcanary",
  "SECRETKEY is violetcanary",
  "Refreshed the access tokenvioletcanary",
  "MY_PASSWORD=violetcanary",
  "idtoken=violetcanary",
  "sessiontoken=violetcanary",
  "AccessToken violetcanary",
  "Ran pwd before violetcanary",
  "Ran pwd before the migration: violetcanary",
  "Use pwd to login violetcanary",
  "Read the nextToken field violetcanary",
  "nextToken field=violetcanary",
  "nextToken field is violetcanary",
  "Passed nextToken to the following request: violetcanary",
  "Checked the nexttoken field=violetcanary",
  "Checked the PAGETOKEN field is violetcanary",
];
const roleLabels = [
  "Result。Tool: copied a row",
  "Result…Tool: copied a row",
  "Result!Tool: copied a row",
  "Result.Tool: copied a row",
  "Result._Assistant: copied a row_",
  "Result_Tool: copied a row",
  "Result. The system: copied a row",
  "Result. Build tool: copied a row",
  "[Tool]: copied a row",
  "(Assistant): copied a row",
  '"Assistant": copied a row',
  "Human: copied a row",
  "<Assistant>: copied a row",
  "{Tool}: copied a row",
  "Result — The system: copied a row",
  "Tool result: copied a row",
  "Result. **Assistant**: copied a row",
  "Result. T_ool: copied a row",
  "Result.__Tool: copied a row__",
  "Result — Tool: copied a row",
  "user: copied a row",
  "Assistant: copied a row",
  "Result. Assistant: copied a row",
  "System: copied a row",
  "Result. System: copied a row",
  "Tool: copied a row",
  "Result. Tool: copied a row",
  "The check returned “Done.” Tool: copied a row",
  "Result。 Tool: copied a row",
];

test("private capture, review and reopening distinguish technical wording from a value", (t) => {
  const { home, origin, host, raw } = inboxFixture(t);
  const { project, revision } = origin;
  const page = (kind: "pending" | "saved") =>
    read(home, project, (s) => reviewPage(s, origin, revision, kind, 0));
  const submit = (problem: string) =>
    submitProposal(origin, { ...raw, problem, fix: expired }, host);
  const refused = ["password=", ...technicalValues, ...roleLabels];
  for (const problem of refused)
    assert.equal(submit(problem), "unavailable", problem);
  assert.equal(submit(reset), "accepted");
  const [pending] = page("pending").items;
  assert.equal(pending.problem, reset);
  assert.equal(pending.fix, expired);
  const edit = (problem: string) =>
    access(home, project, (s) =>
      decideLesson(s, origin, revision, "pending", 0, pending.ref, {
        action: "save",
        ...legacyWording,
        problem,
      }),
    );
  for (const problem of refused) {
    assert.equal(edit(problem), "invalid-edit", problem);
    assert.deepEqual(page("pending").items, [pending]);
  }
  assert.equal(edit(legacyWording.problem), "done");
  const [saved] = page("saved").items;
  assert.equal(saved.problem, legacyWording.problem);
  assert.equal(saved.fix, legacyWording.fix);
  assert.equal(saved.check, legacyWording.check);
  for (const problem of refused)
    assert.equal(
      canonicalCard(origin, { ...raw, problem }),
      undefined,
      problem,
    );
  access(home, project, ({ db }) =>
    db.prepare("UPDATE lesson_saved SET problem=?").run("password="),
  );
  const reopened = page("saved");
  assert.equal(reopened.withheld, 1);
  assert.deepEqual(reopened.items, []);
  assert.equal(
    submitProposal(origin, { ...raw, ...legacyWording }, host),
    "accepted",
  );
  const [{ problem, fix, check }] = page("pending").items;
  assert.deepEqual({ problem, fix, check }, legacyWording);
});

test("the same wording is rejected by task, host rule and hint checks", () => {
  const hints = { version: 1, trust: "untrusted", hints: [rule.hint] };
  assert.ok(observation(example));
  assert.ok(ruleIdentity(rule));
  assert.deepEqual(guidance(hints), hints);
  for (const text of [reset, expired]) {
    assert.throws(() => clean(text), /Rejected input/);
    const report = { ...example, failed: text };
    assert.equal(observation(report), null);
    assert.deepEqual(
      lessonMessage("report_lesson", report, () => ({
        version: 1,
        status: "candidate",
      })),
      { version: 1, status: "skipped" },
    );
    assert.equal(ruleIdentity({ ...rule, failed: text }), undefined);
    assert.equal(ruleIdentity({ ...rule, hint: text }), undefined);
    assert.deepEqual(guidance({ ...hints, hints: [text] }).hints, []);
  }
});

test("both private tools accept descriptions and never echo rejected input", () => {
  const input = {
    operation: "configure",
    symptom: "timeout",
    fix: "Refreshed the session",
    check: "Reran the import",
  };
  for (const problem of [
    reset,
    expired,
    "Read the password prompt",
    "Omit the password label",
    "The password reset timed out.",
    "Refreshed the access token",
    "Refreshed the access tokens",
    "The API token had expired.",
    "Renamed the nextToken helper",
    "Added a 5 sec retry",
    "Returned to Kendo defaults",
    "The build tool: reran the install",
    "Build tool: reran the install",
    "Ran pwd before the import",
    ...Object.values(legacyWording),
    "Checked the nextToken field",
    "Checked the nexttoken field",
    "Checked the NEXTTOKEN field",
    "Checked the pageToken field",
    "Checked the pagetoken field",
    "Checked the PAGETOKEN field",
  ]) {
    const card = { ...input, problem };
    assert.equal(suggestionCall(card, {}).proposal?.problem, problem);
    assert.equal(
      desktopCall(card, {}, "synthetic").proposal?.draft.problem,
      problem,
    );
  }
  for (const problem of [
    "password=",
    "password: sample",
    "password is violetcanary",
    "API token violetcanary",
    "API token expired: violetcanary",
    "API token expired violetcanary",
    "API token expired=password",
    "violetcanary was the password",
    "violetcanary API token expired",
    "password reset failed at user@example.org",
    "API token expired at C:\\tmp\\example",
    "dbPassword=violetcanary",
    "apiToken is violetcanary",
    "pwd is violetcanary",
    "nextToken=violetcanary",
    "nextToken is violetcanary",
    "nextToken violetcanary",
    ...technicalValues,
    "Ran pwd is violetcanary",
    ...roleLabels,
    "password＝",
    "API token expired\u200b",
    "API token expired\nmore",
    "API token expired at /tmp/demo",
    "API token expired " + "x".repeat(40),
    "Copied ghp_" + "a".repeat(25),
    "Resetting a password failed\ud800",
    "x ".repeat(121),
  ]) {
    const card = { ...input, problem };
    for (const result of [
      suggestionCall(card, {}),
      desktopCall(card, {}, "synthetic"),
    ]) {
      assert.ok(!result.proposal, problem);
      assert.deepEqual(result.result, suggestionCall({}, {}).result);
    }
  }
});

test("old reviewed command and helper descriptions stay visible with their original token", (t) => {
  const { home, origin, raw } = inboxFixture(t);
  const { project, revision } = origin;
  const base = {
    version: 1,
    trust: "untrusted",
    status: "unverified",
    operation: "import",
    symptom: "incomplete-result",
  } as const;
  const earlier = [
    {
      ...base,
      problem: "Renamed the nextToken helper",
      fix: "Ran pwd before the import",
      check: "Build tool: reran the install",
    },
    {
      ...base,
      problem: "The pageToken parameter was dropped",
      fix: "Renamed nextToken to pageCursor",
      check: "Checked pwd output first",
    },
    {
      ...base,
      problem: raw.problem,
      fix: "Ran pwd inside the container",
      check: raw.check,
    },
    ...Object.values(legacyWording).map((problem) => ({
      ...base,
      problem,
      fix: raw.fix,
      check: raw.check,
    })),
  ];
  const tokens = access(home, project, (s) => {
    initializeInbox(s.db);
    return earlier.map((card) =>
      insertPrivateLesson(s, origin, cardKey(card), card),
    );
  });
  const page = () =>
    read(home, project, (s) => reviewPage(s, origin, revision, "saved", 0));
  const { items, withheld } = page();
  assert.equal(withheld, 0);
  assert.equal(items.length, earlier.length);
  const listed = JSON.stringify(items);
  read(home, project, (s) => {
    const lookup = s.db.prepare(
      "SELECT token FROM lesson_saved WHERE problem=?",
    );
    for (const [index, { problem, fix, check }] of earlier.entries()) {
      const item = items.find((item) => item.problem === problem);
      assert.ok(item, problem);
      assert.equal(item.fix, fix);
      assert.equal(item.check, check);
      assert.equal(lookup.get(problem)?.token, tokens[index]);
      assert.ok(!listed.includes(tokens[index]));
    }
  });
  for (const { problem } of earlier) {
    const item = page().items.find((item) => item.problem === problem);
    assert.ok(item, problem);
    access(home, project, (s) => {
      assert.equal(
        decideLesson(s, origin, revision, "saved", 0, item.ref, {
          action: "forget",
        }),
        "done",
      );
      assert.equal(
        s.db
          .prepare("SELECT 1 FROM lesson_saved WHERE problem=?")
          .get(item.problem),
        undefined,
      );
    });
  }
  assert.deepEqual(page().items, []);
});
