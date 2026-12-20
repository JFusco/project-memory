import { clearGrants } from "./grants.ts";
import { access, policy, type Store } from "../store/access.ts";
import type { Identity } from "./identity.ts";
import { clean } from "../privacy/filter.ts";
export function configure(home: string, repo: Identity, events = false) {
  const name = clean(repo.name, 100);
  return access(
    home,
    repo.project,
    (s) => {
      s.db
        .prepare(
          "INSERT INTO project VALUES(?,?,1,?) ON CONFLICT(id) DO UPDATE SET enabled=1,events=excluded.events",
        )
        .run(repo.project, name, Number(events));
      if (!events) s.db.exec("UPDATE sessions SET active=0 WHERE active=2");
      return policy(s);
    },
    true,
  );
}
export function disable(s: Store) {
  clearGrants(s);
  s.db.exec(
    "UPDATE project SET enabled=0,events=0; UPDATE sessions SET active=0",
  );
  return policy(s);
}
