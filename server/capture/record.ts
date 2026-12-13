import { randomUUID } from "node:crypto";
import type { Store } from "../store/access.ts";
import type { Session } from "../sessions/bind.ts";
export function record(
  { db, now }: Store,
  user: Session,
  revision: string,
  kind: string,
  content: string,
  status = "observed",
) {
  const id = randomUUID();
  db.prepare(
    "INSERT INTO records(id,session,kind,content,revision,created,status,originalKind) VALUES(?,?,?,?,?,?,?,?)",
  ).run(id, user.id, kind, content, revision, now, status, kind);
  return { id, status };
}
