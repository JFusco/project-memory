import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { connectWriter } from "../../../server/lessons/inbox/delivery.ts";
import {
  manageWriters,
  type EnrollmentRequest,
} from "../../../server/projects/proposal-enrollment.ts";
import { hasInbox } from "../../../server/store/inbox.ts";
import { read } from "../../../server/store/read.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

export function enrollment(t: TestContext) {
  const f = inboxFixture(t);
  const { home, repo, root } = f;
  const directory = join(root, "installation");
  mkdirSync(directory, { mode: 0o700 });
  const builds: Record<string, string> = {
    claude: "a".repeat(64),
    grok: "b".repeat(64),
  };
  function manage(
    action: EnrollmentRequest["action"],
    agents: string[] = [],
    checkout = repo.root,
    expected?: string,
  ) {
    return manageWriters(
      directory,
      { home, action, agents, checkout, setup: repo.root, builds, expected },
      () => true,
    );
  }
  const status = (path = repo.root) => manage("status", [], path);
  const change = (
    action: EnrollmentRequest["action"],
    agents: string[] = [],
    path = repo.root,
  ) => manage(action, agents, path, status(path).token);
  const connect = (route = "claude", checkout = repo.root) =>
    connectWriter(directory, checkout, route, builds[route]);
  const stored = (project = repo.project) =>
    read(home, project, ({ db }) => ({
      installed: hasInbox(db),
      writers: hasInbox(db)
        ? db.prepare("SELECT * FROM proposal_writers ORDER BY serial").all()
        : [],
      copies: hasInbox(db)
        ? db
            .prepare(
              "SELECT writer_stamp,token,revision FROM lesson_pending ORDER BY rowid",
            )
            .all()
        : [],
      sentinel: !!db
        .prepare("SELECT 1 FROM deliveries WHERE key='sentinel'")
        .get(),
    }));
  return { ...f, directory, builds, manage, status, change, connect, stored };
}
