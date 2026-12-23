import type { TestContext } from "node:test";
import { enrollment } from "../../projects/proposal-fixture.ts";
import { manageDesktop } from "../../../../server/projects/desktop-enrollment.ts";
import { connectDesktop } from "../../../../server/lessons/desktop/admit.ts";
import { withQueue } from "../../../../server/store/desktop-queue.ts";

export const yes = () => true;
export function staging(t: TestContext) {
  const f = enrollment(t);
  const { home, directory, repo, raw } = f;
  const time = { now: Date.now() };
  const clock = () => time.now;
  const build = "f".repeat(64);
  const subject = { home, checkout: repo.root, build };
  const { operation, symptom, problem, fix, check } = raw;
  const card = { operation, symptom, problem, fix, check };
  const run = (request: unknown, live = yes) =>
    manageDesktop(directory, request, live, clock);
  const preview = (input: object = subject) =>
    run({ ...input, action: "status" });
  const decide = (action: string, input: object = subject, stamp?: string) =>
    run({
      ...input,
      action,
      expected: preview(input).token,
      stamp,
    });
  function sender(b = build) {
    const call = connectDesktop(directory, b, clock);
    return (
      item: unknown = card,
      root = repo.root,
      live = yes,
      accept = yes,
      until = performance.now() + 2500,
    ) => call(root, item, live, accept, until);
  }
  const inspect = () =>
    withQueue(directory, { readOnly: true }, ({ db }) => ({
      rows: db.prepare("SELECT * FROM desktop_drafts ORDER BY rowid").all(),
      rate: db.prepare("SELECT at FROM desktop_rate ORDER BY rowid").all(),
      grants: db
        .prepare("SELECT stamp,root,build FROM desktop_sources ORDER BY root")
        .all(),
    }));
  return {
    ...f,
    subject,
    card,
    time,
    clock,
    run,
    preview,
    decide,
    sender,
    inspect,
  };
}
