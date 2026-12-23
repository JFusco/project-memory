import { randomUUID } from "node:crypto";
import { dirname } from "node:path";
import type { Store } from "../store/access.ts";
import { hasInbox } from "../store/inbox.ts";
import { learningEpoch } from "./learning.ts";
import {
  checkoutRevision,
  recipientKey,
  validRecipient,
  type ProposalRecipient,
} from "./proposal-recipient.ts";

export type ProposalWriter = ProposalRecipient & { stamp: string };
type Consent = { project: string; epoch: string };
export type ProposalRoster = Consent & {
  home: string;
  writers: readonly ProposalWriter[];
};
export type ProposalOrigin = ProposalWriter &
  Consent & { home: string; revision: string };

const uuid =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const where = "epoch=? AND tree=? AND root=? AND agent=? AND provider=?";

function current(s: Store, o: ProposalOrigin) {
  const file = s.db.location();
  return (
    !!file &&
    dirname(file) === o.home &&
    !!o.epoch &&
    learningEpoch(s, o.project) === o.epoch &&
    validRecipient(o) &&
    typeof o.stamp === "string" &&
    uuid.test(o.stamp)
  );
}

// A trusted configuration owner supplies the complete roster under the
// first write reservation. Never infer an approval from a submission.
export function initialWriters(
  s: Store,
  origin: ProposalOrigin,
  roster: ProposalRoster,
  deadline?: number,
): () => void {
  if (
    !current(s, origin) ||
    roster.home !== origin.home ||
    roster.project !== origin.project ||
    roster.epoch !== origin.epoch
  )
    throw Error("Approval unavailable");
  return prepareWriters(s, roster, origin, deadline);
}

// A human decision can initialize an empty roster without becoming a writer.
export function prepareWriters(
  s: Store,
  { home, project, epoch, writers: entries }: ProposalRoster,
  origin?: ProposalOrigin,
  deadline?: number,
) {
  const path = s.db.location();
  if (
    hasInbox(s.db) ||
    !path ||
    dirname(path) !== home ||
    !epoch ||
    learningEpoch(s, project) !== epoch ||
    !Array.isArray(entries)
  )
    throw Error("Approval unavailable");
  const seen = new Set<string>(),
    stamps = new Set<string>();
  const writers: ProposalWriter[] = [];
  const expected = origin && JSON.stringify(recipientKey(origin));
  let match = !origin;
  for (const { tree, root, agent, provider, stamp } of entries) {
    const writer = Object.freeze({ tree, root, agent, provider, stamp });
    const id = JSON.stringify(recipientKey(writer));
    if (
      !validRecipient(writer) ||
      typeof stamp !== "string" ||
      !uuid.test(stamp) ||
      seen.has(id) ||
      stamps.has(stamp)
    )
      throw Error("Invalid approval");
    seen.add(id);
    stamps.add(stamp);
    const revision = checkoutRevision(project, writer, deadline);
    if (
      origin &&
      stamp === origin.stamp &&
      id === expected &&
      origin.revision === revision
    )
      match = true;
    writers.push(writer);
  }
  if (!match) throw Error("Approval unavailable");
  Object.freeze(writers);
  return () => {
    if (
      !hasInbox(s.db) ||
      learningEpoch(s, project) !== epoch ||
      s.db
        .prepare("SELECT 1 FROM sqlite_sequence WHERE name='proposal_writers'")
        .get()
    )
      throw Error("Approval unavailable");
    for (const writer of writers) insert(s, epoch, writer);
  };
}

function insert(s: Store, epoch: string, writer: ProposalWriter) {
  s.db
    .prepare(
      `INSERT INTO proposal_writers(epoch,tree,root,agent,provider,stamp)
 VALUES(?,?,?,?,?,?)`,
    )
    .run(epoch, ...recipientKey(writer), writer.stamp);
}

// The host separately attests the current checkout, revision and client.
export function writerSerial(
  s: Store,
  origin: ProposalOrigin,
): number | undefined {
  if (!hasInbox(s.db) || !current(s, origin)) return;
  const serial = s.db
    .prepare(
      "SELECT serial FROM proposal_writers WHERE " + where + " AND stamp=?",
    )
    .get(origin.epoch, ...recipientKey(origin), origin.stamp)?.serial;
  if (typeof serial === "number" && Number.isSafeInteger(serial) && serial > 0)
    return serial;
}

// Administrative revocation must still work after a checkout disappears.
export function setProposalWriter(
  s: Store,
  writer: ProposalRecipient & Consent,
  enabled: boolean,
): string | undefined {
  const { project, epoch, tree, root, agent, provider } = writer;
  const recipient = { tree, root, agent, provider };
  if (
    !hasInbox(s.db) ||
    !epoch ||
    learningEpoch(s, project) !== epoch ||
    !validRecipient(recipient) ||
    typeof enabled !== "boolean"
  )
    throw Error("Approval unavailable");
  if (enabled) checkoutRevision(project, recipient);
  const args = [epoch, ...recipientKey(recipient)];
  const prior = s.db
    .prepare("SELECT stamp FROM proposal_writers WHERE " + where)
    .get(...args);
  if (prior) {
    s.db
      .prepare("DELETE FROM lesson_pending WHERE writer_stamp=?")
      .run(prior.stamp);
    s.db.prepare("DELETE FROM proposal_writers WHERE stamp=?").run(prior.stamp);
    s.db
      .prepare(
        `DELETE FROM lesson_dismissals WHERE epoch=? AND tree=? AND root=?
   AND NOT EXISTS (SELECT 1 FROM proposal_writers
   WHERE epoch=? AND tree=? AND root=? AND serial<=lesson_dismissals.through_serial)`,
      )
      .run(epoch, tree, root, epoch, tree, root);
  }
  if (!enabled) return;
  const stamp = randomUUID();
  insert(s, epoch, { ...recipient, stamp });
  return stamp;
}
