import { randomUUID } from "node:crypto";
import type { Queue } from "../store/desktop-queue.ts";
import { cutoff } from "./expire.ts";

export function queueTime(clock: () => number) {
  const now = clock();
  if (!Number.isSafeInteger(now) || now < 0) throw Error("Invalid clock");
  return now;
}

export function changed(q: Queue) {
  if (!Number.isSafeInteger(++q.serial)) throw Error("Invalid counter");
  q.db
    .prepare(`UPDATE ${q.schema}.desktop_clock SET serial=? WHERE id=1`)
    .run(q.serial);
}

export function maintain(q: Queue, now: number) {
  if (now < q.latest) throw Error("Clock moved backward");
  const expired = q.db
    .prepare(`DELETE FROM ${q.schema}.desktop_drafts WHERE created<=?`)
    .run(cutoff(now));
  const released = q.db
    .prepare(`DELETE FROM ${q.schema}.desktop_rate WHERE at<=?`)
    .run(now - 3600000);
  if (expired.changes || released.changes) changed(q);
  q.db
    .prepare(`UPDATE ${q.schema}.desktop_clock SET latest=? WHERE id=1`)
    .run(now);
  q.latest = now;
}

// Called only after the operator confirms the current recovery preview.
// Keep grants, invalidate every outstanding snapshot and connection.
export function resetQueue(q: Queue, now: number) {
  if (now >= q.latest) throw Error("Clock recovered");
  q.generation = randomUUID();
  q.db.exec("DELETE FROM desktop_drafts; DELETE FROM desktop_rate");
  q.db
    .prepare("UPDATE desktop_clock SET generation=?, latest=? WHERE id=1")
    .run(q.generation, now);
  q.latest = now;
  changed(q);
}
