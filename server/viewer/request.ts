import { explorer } from "./explorer.ts";
import { projectRecords } from "../retrieval/project.ts";
import { review, refresh } from "../baseline/review.ts";
import { viewBaseline } from "../baseline/read.ts";
import { activity } from "./activity.ts";
import { tasks } from "./tasks.ts";
import { projects } from "./projects.ts";
import { access, policy } from "../store/access.ts";
import { pairedLessons } from "./lessons.ts";
import { fields, slug } from "../privacy/filter.ts";
import { disable } from "../projects/configure.ts";
import { selectedTask } from "./selected-task.ts";

export function request(home: string, data: unknown): unknown {
  if (
    data &&
    typeof data === "object" &&
    "action" in data &&
    (data.action === "lessonCheckouts" || data.action === "lessons")
  )
    return pairedLessons(home, data as Record<string, unknown>);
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
  if (action === "projects") return projects(home);
  if (
    typeof project !== "string" ||
    typeof action !== "string" ||
    ![
      "disable",
      "baseline",
      "explorer",
      "records",
      "review",
      "refresh",
      "tasks",
      "activity",
      "history",
      "preview",
      "claim",
      "correct",
      "forget",
    ].includes(action)
  )
    throw Error();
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
