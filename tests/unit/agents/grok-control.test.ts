import assert from "node:assert/strict";
import { test } from "node:test";
import { confirmGrok } from "../../../server/agents/grok/confirm.ts";
import { proposalSession } from "../../../server/agents/proposal-session.ts";
import { draft } from "../mcp/proposal-pipe.ts";

test("only a Grok join with exactly the expected fields may request confirmation", () => {
  for (const bad of [{ agent: "claude" }, { other: true }, { mode: "other" }]) {
    assert.throws(
      () =>
        proposalSession(
          "",
          "",
          () => true,
          (message) => ({
            nonce: (message as { nonce: string }).nonce,
            agent: "grok",
            build: "b".repeat(64),
            mode: "grok-confirm",
            ...bad,
          }),
        ),
      /No client/,
    );
  }
});

test("an expired, stale or ambiguous reply cannot authorize another draft", (t) => {
  const preview = { ...draft, checkout: "/checkout", home: "/saved" };
  let stale = "",
    time = 0;
  t.mock.method(performance, "now", () => time);
  assert.equal(
    confirmGrok(preview, (m) => {
      stale = (m as { nonce: string }).nonce;
      return { nonce: stale, confirmed: "yes" };
    }),
    true,
  );
  for (const bad of [
    { confirmed: true },
    { confirmed: "yes", denied: "true" },
    { confirmed: "yes", nonce: stale },
    { unrelated: "yes" },
  ]) {
    assert.throws(() =>
      confirmGrok(preview, (m) => ({
        nonce: (m as { nonce: string }).nonce,
        ...bad,
      })),
    );
  }
  assert.throws(() =>
    confirmGrok(preview, (m) => {
      time += 95_000;
      return { nonce: (m as { nonce: string }).nonce, confirmed: "yes" };
    }),
  );
});
