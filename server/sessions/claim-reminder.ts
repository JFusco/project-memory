import { digest } from "../projects/identity.ts";
import type { Store } from "../store/access.ts";

// The observer already owns the transaction. Reuse delivery expiry without
// changing activity counts or keeping the session and turn identifiers.
export function claimReminder(
  { db, now }: Store,
  tree: string,
  agent: string,
  session: string,
  turn: string,
) {
  const key = digest(
    JSON.stringify(["draft-reminder-v1", tree, agent, session, turn]),
  );
  return (
    db.prepare("INSERT OR IGNORE INTO deliveries VALUES (?,?)").run(key, now)
      .changes === 1
  );
}
