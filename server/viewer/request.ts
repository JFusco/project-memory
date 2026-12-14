import { explorer } from "./explorer.ts";
import { projectRecords } from "../retrieval/project.ts";
import { review, refresh } from "../baseline/review.ts";
import { viewBaseline } from "../baseline/read.ts";
import { activity } from "./activity.ts";
import { tasks } from "./tasks.ts";
import { readdirSync, existsSync } from "node:fs";
import { access, policy } from "../store/access.ts";
import { identity } from "../projects/identity.ts";
import { storage } from "../privacy/storage.ts";
import { fields, slug } from "../privacy/filter.ts";
import { disable } from "../projects/configure.ts";
import { history, preview } from "../retrieval/history.ts";
import { claim } from "../handoffs/claim.ts";
import { correct } from "../decisions/correct.ts";
import { forget } from "../retention/forget.ts";

export function request(home: string, data: unknown): unknown {
  const input = fields(data, [
    "action",
    "project",
    "tree",
    "root",
    "task",
    "query",
    "kind",
    "offset",
    "id",
    "details",
  ]);
  const { action, project, tree, task, id } = input;
  if (action === "projects") {
    if (!existsSync(home)) return [];
    return readdirSync(storage(home))
      .filter((file) => /^[0-9a-f]{64}\.sqlite$/.test(file))
      .flatMap((file) => {
        const key = file.split(".")[0];
        return access(home, key, (s) => {
          const p = policy(s);
          return p.enabled
            ? [
                {
                  key,
                  name: p.name,
                  events: Boolean(p.events),
                  baselineAvailable: true,
                  explorerAvailable: true,
                },
              ]
            : [];
        });
      });
  }
  if (typeof project !== "string") throw Error();
  return access<unknown>(home, project, (s) => {
    if (!policy(s).enabled) throw Error();
    if (action === "disable") return disable(s);
    if (action === "baseline") return viewBaseline(s, project);
    if (action === "explorer") return explorer(s, input.offset);
    if (action === "records")
      return projectRecords(s, input.details, input.offset);
    if (action === "review") return review(s, project, id);
    if (action === "refresh") return refresh(s, project, id, input.details);
    if (action === "tasks") return tasks(s, input.offset);
    if (typeof tree !== "string") throw Error();
    const scope = { tree, task: slug(task) };
    if (action === "activity") return activity(s, scope, input.root);
    const row = s.db
      .prepare("SELECT root FROM sessions WHERE tree=? AND task=? LIMIT 1")
      .get(tree, scope.task);
    if (!row) throw Error();
    if (action === "forget") return forget(s, scope, id);
    if (action === "history" && !existsSync(String(row.root)))
      return history(
        s,
        scope,
        "",
        input.query,
        id,
        input.kind,
        Number(input.offset ?? 0),
      );
    const repo = identity(String(row.root));
    if (repo.project !== project || repo.tree !== tree) throw Error();
    switch (action) {
      case "history":
        return history(
          s,
          scope,
          repo.revision,
          input.query,
          id,
          input.kind,
          Number(input.offset ?? 0),
        );
      case "preview":
        return preview(s, scope, repo.revision, id);
      case "claim":
        return claim(s, scope, repo.revision, id, "viewer");
      case "correct":
        return correct(s, scope, repo.revision, id, input.details);
      default:
        throw Error();
    }
  });
}
