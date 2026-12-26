import { lstatSync } from "node:fs";
import { isAbsolute } from "node:path";
import { fields } from "../privacy/filter.ts";
import { isolatedHome } from "../privacy/isolated.ts";
import { digest } from "../projects/identity.ts";
import { learningEpoch } from "../projects/learning.ts";
import { hasLearning } from "../store/learning.ts";
import type { Store } from "../store/access.ts";
import { storeFile } from "../store/file.ts";
import { checkoutIdentity } from "../projects/checkout.ts";

const fingerprint = (path: string) => {
  const { dev, ino, birthtimeNs } = lstatSync(path, { bigint: true });
  return [path, String(dev), String(ino), String(birthtimeNs)];
};
const hash = (p: unknown): p is string =>
  typeof p === "string" && /^[a-f0-9]{64}$/.test(p);

export function lessonSelection(raw: unknown) {
  const open = (raw as Record<string, unknown>)?.action === "open";
  const input = fields(raw, [
    "action",
    "checkout",
    "source",
    "kind",
    "page",
    "checkoutId",
    "revisionId",
    ...(open ? ["ref", "binding"] : []),
  ]);
  const {
    action,
    checkout,
    source,
    page,
    kind,
    ref,
    binding,
    checkoutId,
    revisionId,
  } = input;
  if (
    (!open && action !== "list") ||
    typeof checkout !== "string" ||
    typeof source !== "string" ||
    typeof page !== "number" ||
    !Number.isSafeInteger(page) ||
    page < 0 ||
    page > 100_000_000 ||
    (kind !== "pending" && kind !== "saved") ||
    (checkoutId !== undefined && !hash(checkoutId)) ||
    (revisionId !== undefined && !hash(revisionId)) ||
    (open && (!hash(ref) || !hash(binding) || !checkoutId || !revisionId))
  )
    throw Error("Invalid request");

  const target = lessonDestination(
    { checkout, source },
    { checkoutId, revisionId },
  );
  return {
    ...target,
    kind: kind as "pending" | "saved",
    page,
    ref: open ? (ref as string) : undefined,
    confirm(s: Store) {
      const result = target.confirm(s);
      if (open && binding !== result.anchor) throw Error("Stale");
      return { scope: result.scope, anchor: result.anchor };
    },
  };
}

// Hold the physical project and store identity independently of a page or a draft.
export function lessonDestination(
  { checkout, source }: { checkout: string; source: string },
  pin?: { checkoutId?: string; revisionId?: string },
) {
  if (
    !isAbsolute(checkout) ||
    !isAbsolute(source) ||
    isolatedHome(source) !== source
  )
    throw Error("Invalid request");
  const live = checkoutIdentity(checkout);
  const { repo } = live;
  if (
    repo.root !== checkout ||
    (pin?.checkoutId && pin.checkoutId !== live.checkoutId) ||
    (pin?.revisionId && pin.revisionId !== live.revisionId)
  )
    throw Error("Checkout changed");
  const { file, verify } = storeFile(source, repo.project, false);
  const physical = () =>
    digest(JSON.stringify([fingerprint(source), fingerprint(file)]));
  const start = physical();
  const expected = () => {
    verify();
    if (isolatedHome(source) !== source || physical() !== start)
      throw Error("Checkout changed");
  };
  const confirm = (s: Store) => {
    expected();
    if (
      s.db.location() !== file ||
      checkoutIdentity(checkout).revisionId !== live.revisionId
    )
      throw Error("Checkout changed");
    if (!hasLearning(s.db)) throw Error("Unsupported");
    const epoch = learningEpoch(s, repo.project);
    if (!epoch) throw Error("Learning off");
    const anchor = digest(JSON.stringify([live.revisionId, start, epoch]));

    return {
      scope: {
        home: source,
        project: repo.project,
        tree: repo.tree,
        root: checkout,
        epoch,
      },
      anchor,
      destinationId: digest(JSON.stringify([live.checkoutId, start, epoch])),
    };
  };
  return { confirm, expected, ...live, home: source, storeId: start };
}
