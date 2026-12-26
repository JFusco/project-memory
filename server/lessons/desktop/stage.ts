import { createHmac, randomUUID } from "node:crypto";
import { changed } from "../../retention/desktop.ts";
import type { Queue } from "../../store/desktop-queue.ts";
import type { submissionCard } from "../inbox/submission-card.ts";
import { capacity } from "./capacity.ts";

export function fingerprint(q: Queue, stamp: string, key: string) {
  return createHmac("sha256", q.salt)
    .update(JSON.stringify([stamp, key]))
    .digest("hex");
}

// Every eligible attempt including a repeat uses one hourly admission.
export function stage(
  q: Queue,
  stamp: string,
  revision: string,
  result: NonNullable<ReturnType<typeof submissionCard>>,
  now: number,
) {
  if (capacity(q, stamp) !== "available") return;
  const { version, operation, symptom, problem, fix, check } = result.card;
  q.db.prepare("INSERT INTO desktop_rate VALUES(?,?)").run(stamp, now);
  q.db
    .prepare(
      `INSERT INTO desktop_drafts
    (ref,stamp,created,fingerprint,state,revision,version,operation,symptom,problem,fix,"check")
    VALUES(?,?,?,?,'draft',?,?,?,?,?,?,?) ON CONFLICT(stamp,fingerprint) DO NOTHING`,
    )
    .run(
      randomUUID(),
      stamp,
      now,
      fingerprint(q, stamp, result.key),
      revision,
      version,
      operation,
      symptom,
      problem,
      fix,
      check,
    );
  changed(q);
}
