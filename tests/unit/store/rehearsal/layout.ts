import type { DatabaseSync } from "node:sqlite";
import { initializeOrigin } from "../../../../server/store/origin.ts";
import { initializeDiscovery } from "../../../../server/store/discovery.ts";
import {
  enableLocalDrafts,
  initializeDrafts,
} from "../../../../server/store/drafts.ts";
import { initializeInbox } from "../../../../server/store/inbox.ts";
import { initializeLearning } from "../../../../server/store/learning.ts";
import { initializeProofs } from "../../../../server/store/proof.ts";
import { initializeProvenance } from "../../../../server/store/provenance.ts";
import { initializeSelection } from "../../../../server/store/schema.ts";
import { initializeShares } from "../../../../server/store/sharing.ts";

const drafts = ["absent", "grant", "local"];
const versions = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const legacy = ["baseline", "capture_activity", "skip_counts"];

export function layout(
  db: DatabaseSync,
  version: number,
  variant: string,
  origin = false,
) {
  if (version === 1) {
    for (const table of legacy.slice(0, Number(variant)))
      db.exec("DROP TABLE " + table);
    return;
  }
  const base =
    version >= 11 ? version - 6 : version >= 8 ? version - 3 : version;
  if (base === 3) initializeSelection(db);
  if (base === 4) initializeDiscovery(db);
  if (base >= 5) initializeLearning(db);
  if (base >= 6) initializeProofs(db);
  if (base === 7) initializeShares(db);
  if (version >= 8) initializeInbox(db);
  if (version >= 11) initializeProvenance(db);
  if (variant !== "absent") initializeDrafts(db);
  if (variant === "local") enableLocalDrafts(db);
  if (origin) initializeOrigin(db);
}

export function* layouts() {
  const matrix = new Map([
    [1, ["0", "1", "2", "3"]],
    [3, ["absent"]],
  ]);
  for (const v of versions) matrix.set(v, drafts);
  for (const [version, variants] of matrix)
    for (const variant of variants)
      for (const origin of version >= 8 ? [false, true] : [false])
        yield {
          version,
          variant,
          origin,
          id: version + "-" + variant + (origin ? "-origin" : ""),
        };
}
