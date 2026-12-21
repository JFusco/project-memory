import { selected } from "./selected.ts";
import { randomUUID } from "node:crypto";
import type { Store } from "../store/access.ts";
import type { Connection } from "./connection.ts";
import type { catalog } from "./catalog.ts";

export function choices(
  s: Store,
  c: Connection,
  eligible: (store: Store) => ReturnType<typeof catalog>,
  clock: () => number,
) {
  const rows = eligible(s);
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
      const elapsed = clock() - issued;
      if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= 120000)
        throw Error("Stale offer");
      return selected(
        rows,
        eligible(store),
        choice === start
          ? "new"
          : choices.findIndex((item) => item.choice === choice),
      );
    },
  };
}
