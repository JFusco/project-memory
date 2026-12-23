import { checkoutIdentity } from "../../projects/checkout.ts";
import { digest } from "../../projects/identity.ts";
import type { Registration } from "../../projects/proposal-registry.ts";
import {
  localProvider,
  supportedSender,
} from "../../projects/proposal-routes.ts";
import { writerSerial } from "../../projects/proposal-writers.ts";
import type { Store } from "../../store/access.ts";
import { hasProvenance, initializeProvenance } from "../../store/provenance.ts";
import type { Membership } from "./pending.ts";
import type { InboxScope } from "./scope.ts";

export const inventoryClaim = "node-test-inventory/v1";
export const inventoryHintClaim = "node-test-inventory-hint/v1";
export type InventoryClaim = typeof inventoryClaim | typeof inventoryHintClaim;
export function isInventoryClaim(value: unknown): value is InventoryClaim {
  return value === inventoryClaim || value === inventoryHintClaim;
}
type Contributor = Omit<Membership["members"][number], "token">;

// A group contains at most 200 copies. Each permitted tuple is under 256
// ASCII bytes including its delimiter. Do not load oversized SQLite text.
const maxBytes = 200 * 256 + 1;
function encode(contributors: readonly Contributor[]) {
  const tuples = contributors.map(({ agent, provider, stamp, revision }) =>
    JSON.stringify([agent, provider, stamp, revision]),
  );
  return "[" + tuples.sort().join(",") + "]";
}

// Detect incomplete or transplanted records. A consistent record is still
// untrusted and requires installation approval and an independent check.
function checksum(
  { project, tree, root, epoch }: InboxScope,
  token: string,
  checkoutId: string,
  claim: InventoryClaim,
  encoded: string,
) {
  return digest(
    JSON.stringify([
      "private-provenance-v1",
      token,
      project,
      epoch,
      tree,
      root,
      checkoutId,
      claim,
      encoded,
    ]),
  );
}

function decode(s: Store, scope: InboxScope, encoded: string) {
  let tuples: unknown;
  try {
    tuples = JSON.parse(encoded);
  } catch {
    return;
  }
  if (!Array.isArray(tuples) || !tuples.length || tuples.length > 200) return;
  const contributors: Contributor[] = [];
  const stamps = new Set<string>();
  for (const tuple of tuples) {
    if (!Array.isArray(tuple) || tuple.length !== 4) return;
    const [agent, provider, stamp, revision] = tuple;
    if (
      typeof agent !== "string" ||
      typeof provider !== "string" ||
      typeof stamp !== "string" ||
      stamps.has(stamp) ||
      typeof revision !== "string" ||
      (contributors.length > 0 && revision !== contributors[0].revision) ||
      !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision)
    )
      return;
    const writer = { agent, provider, stamp, revision };
    // The scoped grant is unique by stamp and also by agent and provider.
    if (!writerSerial(s, { ...scope, ...writer })) return;
    contributors.push(writer);
    stamps.add(stamp);
  }
  if (encoded === encode(contributors)) return contributors;
}

// Only after savedPage validates the final card and its token. Missing
// associations include legacy saves. Invalid associations never hide a card.
export function savedProvenance(s: Store, scope: InboxScope, token: string) {
  if (!hasProvenance(s.db)) return;
  const { epoch, tree, root } = scope;
  const row = s.db
    .prepare(
      `
    SELECT CASE WHEN octet_length(checkout_id)=64 THEN checkout_id END AS checkoutId,
      CASE WHEN octet_length(checksum)=64 THEN checksum END AS checksum,
      CASE WHEN octet_length(contributors)<=? AND instr(contributors,char(0))=0
        THEN contributors END AS encoded,
      CASE WHEN octet_length(claim)<=64 AND instr(claim,char(0))=0 THEN claim END AS claim,
      epoch=? AND tree=? AND root=? AND operation='test'
        AND symptom='incomplete-result' AS eligible
    FROM lesson_provenance LEFT JOIN lesson_saved USING(token)
    WHERE token=?`,
    )
    .get(maxBytes, epoch, tree, root, token);
  if (!row) return;
  const { checkoutId, encoded, claim } = row;
  if (
    row.eligible !== 1 ||
    !isInventoryClaim(claim) ||
    typeof checkoutId !== "string" ||
    !/^[a-f0-9]{64}$/.test(checkoutId) ||
    typeof encoded !== "string" ||
    row.checksum !== checksum(scope, token, checkoutId, claim, encoded)
  )
    return null;
  const contributors = decode(s, scope, encoded);
  if (!contributors) return null;
  return { claim, checkoutId, contributors } as const;
}

// Database grants alone do not survive a published installation denial.
export function currentContributors(
  entry: Registration,
  proof: NonNullable<ReturnType<typeof savedProvenance>>,
) {
  return (
    proof.checkoutId === entry.checkoutId &&
    proof.contributors.every(
      (source) =>
        supportedSender(source.agent) &&
        source.provider === localProvider(source.agent) &&
        entry.writers.some(
          (w) => w.route === source.agent && w.stamp === source.stamp,
        ),
    )
  );
}

export function recordProvenance(
  s: Store,
  scope: InboxScope,
  token: string,
  claim: InventoryClaim,
  contributors: readonly Contributor[],
) {
  const { repo, checkoutId } = checkoutIdentity(scope.root);
  if (
    repo.project !== scope.project ||
    repo.tree !== scope.tree ||
    repo.root !== scope.root ||
    contributors.some((c) => c.revision !== repo.revision)
  )
    throw Error("Checkout changed");
  initializeProvenance(s.db);
  const encoded = encode(contributors);
  s.db
    .prepare(
      `INSERT INTO lesson_provenance
    (token,checkout_id,claim,contributors,checksum) VALUES(?,?,?,?,?)`,
    )
    .run(
      token,
      checkoutId,
      claim,
      encoded,
      checksum(scope, token, checkoutId, claim, encoded),
    );
  if (!savedProvenance(s, scope, token)) throw Error("Save unavailable");
}
