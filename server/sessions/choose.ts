import type { Store } from "../store/access.ts";
import type { Identity } from "../projects/identity.ts";
import { resumeFor } from "../handoffs/resume.ts";
import { assign, type Connection } from "./connection.ts";
import type { offer } from "./offer.ts";

export function choose(
  s: Store,
  repo: Identity,
  c: Connection,
  pending: ReturnType<typeof offer>,
  choice: string,
) {
  const entry = pending.consume(s, c, choice);
  if (!entry) return { task: null, result: { version: 0, handoff: null } };
  const { task } = entry;
  assign(s, c, task);
  const result = resumeFor(s, repo, { ...c, task });
  if (!result.handoff || result.version !== entry.version)
    throw Error("Selection changed");
  return { task, result };
}
