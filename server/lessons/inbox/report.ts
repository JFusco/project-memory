import { learningEpoch } from "../../projects/learning.ts";
import {
  members,
  present,
  type Registration,
} from "../../projects/proposal-registry.ts";
import {
  initialWriters,
  writerSerial,
  type ProposalOrigin,
} from "../../projects/proposal-writers.ts";
import { reservationTimeout } from "../../projects/reservation-timeout.ts";
import type { Store } from "../../store/access.ts";
import { hasInbox, initializeInbox } from "../../store/inbox.ts";
import { hasOrigin } from "../../store/origin.ts";
import { inboxFull } from "./capacity.ts";
import { savedId } from "./card.ts";
import { dismissed } from "./dismiss.ts";
import { awaitingReview } from "./pending.ts";
import { alreadySaved, insertPrivateLesson } from "./save.ts";
import { containsSavedText } from "./saved.ts";
import { decisionTime } from "./scope.ts";
import { submissionCard } from "./submission-card.ts";

// Only inside the authorized terminal reservation. The caller rechecks
// publication and the sender before committing, even on first installation.
export function retainReport(
  s: Store,
  origin: ProposalOrigin,
  group: Registration[],
  raw: unknown,
  deadline: number,
  clock: () => number = () => s.now,
) {
  const { db } = s;
  const { project, epoch, home, revision } = origin;
  if (!epoch || learningEpoch(s, project) !== epoch)
    throw Error("Learning off");
  const result = submissionCard(origin, raw);
  if (!result) throw Error("Invalid report");
  const { card, key } = result;
  const now = decisionTime(s, clock);
  const current = { db, now };
  const first = !hasInbox(db);
  if (first) {
    const install = initialWriters(
      s,
      origin,
      { project, epoch, home, writers: members(group) },
      deadline,
    );
    initializeInbox(db);
    install();
  }
  const serial = writerSerial(s, origin);
  if (!serial) throw Error("Writer unavailable");
  if (
    alreadySaved(s, origin, key) ||
    dismissed(s, origin, key, serial) ||
    awaitingReview(current, origin, key) ||
    containsSavedText(current, origin, revision, new Set([key]))
  )
    return;
  if (
    hasOrigin(db) &&
    db
      .prepare("SELECT 1 FROM lesson_suppression WHERE id=?")
      .get(savedId(origin, key))
  )
    throw Error("Report unavailable");
  if (inboxFull(db, now)) throw Error("Inbox full");
  insertPrivateLesson(current, origin, key, card, "reported");
  if (
    first &&
    group.some(
      (entry) =>
        entry.writers.length &&
        entry.root !== origin.root &&
        !present(entry, deadline),
    )
  )
    throw Error("Approval unavailable");
  reservationTimeout(deadline);
}
