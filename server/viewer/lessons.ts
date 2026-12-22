import { fields } from "../privacy/filter.ts";
import { identity } from "../projects/identity.ts";
import { read } from "../store/read.ts";
import { lessonSummaries } from "../lessons/summaries.ts";
import { checkoutName, lessonCheckouts } from "../lessons/checkouts.ts";

function digest(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

export function pairedLessons(home: string, input: Record<string, unknown>) {
  const { action, version, project, tree } = input;
  const listing = action === "lessonCheckouts";
  const keys = listing
    ? ["action", "version", "project"]
    : ["action", "version", "project", "tree"];
  fields(input, keys);
  if (
    keys.some((key) => !Object.hasOwn(input, key)) ||
    version !== 1 ||
    !digest(project) ||
    (!listing && (action !== "lessons" || !digest(tree)))
  )
    throw Error();
  return read(home, project, (snapshot) => {
    const s = { ...snapshot, now: Date.now() };
    const roots = lessonCheckouts(s, project);
    if (listing) {
      const checkouts = Array.from(roots, ([tree, root]) => ({
        tree,
        name: checkoutName(root),
      }));
      return { version, checkouts };
    }
    if (!digest(tree)) throw Error();
    const root = roots.get(tree);
    if (!root) throw Error();
    function current(path: string) {
      const here = identity(path);
      if (here.project !== project || here.tree !== tree || here.root !== path)
        throw Error();
      return here;
    }
    const repo = current(root);
    const { learning, items, withheld } = lessonSummaries(s, repo);
    if (!learning || current(root).revision !== repo.revision) throw Error();
    const rows = items.map(
      ({
        operation,
        symptom,
        agent,
        created,
        evidence,
        checked,
        sameRevision,
      }) => ({
        operation,
        symptom,
        client: agent,
        reportedAt: created,
        evidence,
        checkedAt: checked,
        freshness:
          sameRevision === null
            ? "unknown"
            : sameRevision
              ? "same"
              : "different",
      }),
    );
    return { version, rows, withheld };
  });
}
