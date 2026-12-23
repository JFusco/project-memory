import { randomUUID } from "node:crypto";
import { learningEpoch } from "../../server/projects/learning.ts";
import { submitProposal } from "../../server/lessons/inbox/submit.ts";
import { reviewOnMac } from "../../server/agents/mac-review.ts";
import { read } from "../../server/store/read.ts";

// Disposable proofFixture only. The fake panel is a test dependency, never
// a CLI argument or an option supplied by the WebView.
export async function seedReview({ home, repo }, relay) {
  const { project, tree, root, revision } = repo;
  const epoch = read(home, project, (s) => learningEpoch(s, project));
  const writers = ["codex-desktop", "claude"].map((agent) => ({
    tree,
    root,
    agent,
    provider: "fixture",
    stamp: randomUUID(),
  }));
  function submit(i, raw) {
    if (relay) return relay(i, raw);
    const origin = { home, project, epoch, revision, ...writers[i] };
    const host = {
      current: () => origin,
      initial: () => ({ home, project, epoch, writers }),
    };
    if (submitProposal(origin, raw, host) !== "accepted")
      throw Error("Synthetic suggestion unavailable");
  }
  const cards = [
    {
      version: 1,
      operation: "import",
      symptom: "incomplete-result",
      problem:
        "The final row was skipped when the file ended without a line break.",
      fix: "Flush the last buffered row at the end of the file.",
      check: "Compared row counts with and without a trailing line break.",
    },
    {
      version: 1,
      operation: "test",
      symptom: "incomplete-result",
      problem: "The test run missed suites inside nested folders.",
      fix: "Select matching test files at every folder depth.",
      check: "Compared the selected files with the committed test inventory.",
    },
    {
      version: 1,
      operation: "render",
      symptom: "unexpected-value",
      problem: "Keyboard focus went back to the first result after filtering.",
      fix: "Keep the filter control in place while refreshing the list.",
      check:
        "Changed each filter with the keyboard and checked the active control.",
    },
  ];
  await submit(0, cards[2]);
  const request = {
    action: "list",
    checkout: root,
    source: home,
    kind: "pending",
    page: 0,
  };
  const { data } = await reviewOnMac(request);
  if (!data) throw Error("Synthetic list unavailable");
  const { binding, checkoutId, revisionId } = data;
  const { state } = await reviewOnMac(
    {
      ...request,
      action: "open",
      binding,
      checkoutId,
      revisionId,
      ref: data.value.items[0].ref,
    },
    ({ operation, symptom, problem, fix, check }) => ({
      action: "save",
      operation,
      symptom,
      problem,
      fix,
      check,
    }),
  );
  if (state !== "saved") throw Error("Synthetic decision unavailable");
  await submit(0, cards[0]);
  await submit(1, cards[0]);
  await submit(1, cards[1]);
}
