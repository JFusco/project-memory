import { randomUUID } from "node:crypto";
import { learningEpoch } from "../../projects/learning.ts";
import {
  initialWriters,
  writerSerial,
  type ProposalOrigin,
} from "../../projects/proposal-writers.ts";
import { access } from "../../store/access.ts";
import { hasInbox, initializeInbox } from "../../store/inbox.ts";
import { alreadySaved } from "./save.ts";
import { inboxFull } from "./capacity.ts";
import { inboxCard } from "./card.ts";
import {
  attested,
  decisionTime,
  sample,
  selected,
  type ProposalHost,
} from "./scope.ts";

// Operator result only. Never relay availability or remaining space to a client.
export function submitProposal(
  source: ProposalOrigin,
  raw: unknown,
  host: ProposalHost,
  clock: () => number = Date.now,
): "accepted" | "unavailable" | "full" {
  try {
    const origin = { ...source };
    const result = inboxCard(origin, raw);
    if (!result) return "unavailable";
    const { key, card } = result;
    const { project, epoch, tree, root, revision, stamp } = origin;
    return access(
      selected(origin),
      project,
      (s) => {
        const { db } = s;
        if (
          learningEpoch(s, project) !== epoch ||
          !attested(origin, host.current())
        )
          return "unavailable";
        let now;
        if (!hasInbox(db)) {
          // The configuration owner must serialize its complete approval snapshot
          // with this first write. Once installed, even an empty roster is final.
          const roster = host.initial();
          if (!roster) return "unavailable";
          const installWriters = initialWriters(s, origin, roster);
          if (!attested(origin, host.current())) return "unavailable";
          now = decisionTime(s, clock);
          initializeInbox(db);
          installWriters();
          if (!writerSerial(s, origin)) throw Error("Writer unavailable");
        } else {
          const serial = writerSerial(s, origin);
          if (!serial) return "unavailable";
          now = decisionTime(s, clock);
          if (
            alreadySaved(s, origin, key) ||
            db
              .prepare(
                `SELECT 1 FROM lesson_dismissals WHERE epoch=? AND tree=? AND root=?
     AND duplicate_key=? AND through_serial>=?`,
              )
              .get(epoch, tree, root, key, serial) ||
            db
              .prepare(
                "SELECT 1 FROM lesson_pending WHERE writer_stamp=? AND duplicate_key=?",
              )
              .get(stamp, key)
          )
            return "accepted";
          if (inboxFull(db, now)) return "full";
        }
        const write = db
          .prepare(
            `INSERT INTO lesson_pending
      (writer_stamp,duplicate_key,revision,created,token,version,operation,symptom,problem,fix,"check")
      VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
          )
          .run(
            stamp,
            key,
            revision,
            now,
            randomUUID(),
            card.version,
            card.operation,
            card.symptom,
            card.problem,
            card.fix,
            card.check,
          );
        if (write.changes !== 1) throw Error("Proposal unavailable");
        return "accepted";
      },
      false,
      sample(clock),
    );
  } catch {
    return "unavailable";
  }
}
