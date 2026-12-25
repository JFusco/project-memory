import { clean } from "../privacy/filter.ts";
import { recipients } from "../projects/recipient.ts";
import { visible } from "../retrieval/visible.ts";
import { policy, type Store } from "../store/access.ts";
import { read } from "../store/read.ts";
import { projectKeys } from "./projects.ts";
import { eventCounts } from "./event-counts.ts";

// SQLite can hold text in an integer column. Reject a damaged projection
// inside that project's read, before any field reaches the host.
function count(value: unknown) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    throw Error("Invalid activity");
  return value;
}

function projectCounts(s: Store) {
  const { totals, skipped } = eventCounts(s, true);
  if (!totals) throw Error("Missing totals");
  for (const value of Object.values(totals)) count(value);
  return { totals: { ...totals }, skipped: count(skipped) };
}

// No checkout has been selected. Group the retained events across the same
// worktrees as the Projects row, without reading task titles or event bodies.
function clientCounts({ db, now }: Store) {
  const rows = db
    .prepare(
      `SELECT s.agent, count(*) total, max(r.created) latest
    FROM sessions s JOIN records r ON r.session=s.id
    WHERE ${visible(now)} AND r.kind IN ('prompt','tool','stop')
    GROUP BY s.agent`,
    )
    .all();
  return recipients
    .filter((agent) => agent !== "codex-desktop")
    .map((agent) => {
      const item = rows.find((row) => row.agent === agent);
      if (!item) return { agent, total: 0, latest: null };
      return { agent, total: count(item.total), latest: count(item.latest) };
    });
}

export function captureOverview(
  home: string,
  clients: boolean,
  now = Date.now(),
) {
  const rows = [];
  let incomplete = false;
  for (const key of projectKeys(home)) {
    try {
      const row = read(
        home,
        key,
        (s) => {
          const project = policy(s);
          if (project.events !== 1) return;
          const name = clean(project.name, 100);
          if (/[\\/]/u.test(name)) throw Error("Invalid project name");
          return {
            name,
            value: clients ? clientCounts(s) : projectCounts(s),
          };
        },
        now,
        performance.now() + 500,
      );
      if (row) rows.push(row);
    } catch (error) {
      // Never identify an unreadable store, or mistake it for an empty project.
      if (!(error instanceof Error && error.message === "Disabled project"))
        incomplete = true;
    }
  }
  const result = { rows, incomplete };
  if (Buffer.byteLength(JSON.stringify(result)) > 1024 * 1024)
    throw Error("Too many projects");
  return result;
}
