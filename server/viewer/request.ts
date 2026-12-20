import { explorer } from "./explorer.ts";
import { projectRecords } from "../retrieval/project.ts";
import { review, refresh } from "../baseline/review.ts";
import { viewBaseline } from "../baseline/read.ts";
import { activity } from "./activity.ts";
import { tasks } from "./tasks.ts";
import { readdirSync, existsSync } from "node:fs";
import { access, policy } from "../store/access.ts";
import { storage } from "../privacy/storage.ts";
import { fields, slug } from "../privacy/filter.ts";
import { disable } from "../projects/configure.ts";
import { selectedTask } from "./selected-task.ts";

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
    return selectedTask(s, project, scope, input);
  });
}
