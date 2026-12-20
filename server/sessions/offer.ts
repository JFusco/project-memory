import { choices } from "./choices.ts";
import { permission } from "../projects/grants.ts";
import type { Store } from "../store/access.ts";
import { catalog } from "./catalog.ts";
import { requireConnection, type Connection } from "./connection.ts";

export function authorize(
  s: Store,
  c: Connection,
  stamp: string | undefined,
  task: string | null = null,
) {
  requireConnection(s, c, task);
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
  return choices(
    s,
    c,
    (store) => {
      authorize(store, c, stamp);
      return catalog(store, c);
    },
    clock,
  );
}
