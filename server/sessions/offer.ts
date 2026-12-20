import { randomUUID } from "node:crypto";
import { permission } from "../projects/grants.ts";
import type { Store } from "../store/access.ts";
import { catalog } from "./catalog.ts";
import { requireConnection, type Connection } from "./connection.ts";

export function authorize(s: Store, c: Connection, stamp: string | undefined) {
  requireConnection(s, c);
  if (!stamp || permission(s, c) !== stamp)
    throw Error("Permission unavailable");
}

// One offer belongs to one launcher connection. Only its projection crosses
// the pipe. Keep the exact eligible set and versions for atomic validation.
export function offer(
  s: Store,
  c: Connection,
  stamp: string | undefined,
  clock = () => performance.now(),
) {
  authorize(s, c, stamp);
  const rows = catalog(s, c);
  const choices = rows.map(({ title }) => ({ title, choice: randomUUID() }));
  const start = randomUUID();
  const issued = clock();
  let used = false;
  return {
    view: {
      complete: true,
      untrusted: true,
      choices: choices.map((item) => ({ ...item })),
      start,
    },
    consume(store: Store, source: Connection, choice: string) {
      if (used || c !== source) throw Error();
      used = true;
      authorize(store, c, stamp);
      if (
        clock() - issued >= 120000 ||
        JSON.stringify(rows) !== JSON.stringify(catalog(store, c))
      )
        throw Error("Stale offer");
      if (choice === start) return null;
      const entry = rows[choices.findIndex((item) => item.choice === choice)];
      if (!entry) throw Error("Unknown choice");
      return entry;
    },
  };
}
