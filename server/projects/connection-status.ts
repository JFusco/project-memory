import type { Approval, Registration } from "./proposal-registry.ts";

type Grant = Approval & Pick<Registration, "checkoutId">;
type Observation = Grant & { kind: "received" | "shared" | "sample" };

// The reader checks project, physical destination, learning and membership
// before supplying a grant. Missing or failed reads stay undefined. A null
// grant or empty list is a successful read with no matching record.
type Evidence = {
  checkoutId: string;
  route: string;
  build?: string;
  registration?: boolean;
  grant?: Grant | null;
  reachable?: boolean;
  delivery?: readonly Observation[];
};

function authority({ grant, route, checkoutId, build }: Evidence) {
  if (grant === undefined || !route || !checkoutId) return "unknown";
  if (!grant || grant.route !== route || grant.checkoutId !== checkoutId)
    return "unapproved";
  if (!build || !grant.build || !grant.stamp) return "unknown";
  return grant.build === build ? "approved" : "renew";
}

// Event totals and setup checks cannot prove receipt. A historical receipt
// can remain attributable while a client is currently unreachable.
export function connectionStatus(input: Evidence) {
  const { registration, reachable, delivery, grant } = input;
  const current = authority(input);
  const confirmed =
    current === "approved" &&
    delivery?.some(
      (item) =>
        item.kind === "received" &&
        item.route === input.route &&
        item.checkoutId === input.checkoutId &&
        item.build === input.build &&
        item.stamp === grant?.stamp,
    );
  return {
    registration:
      registration === undefined
        ? "unknown"
        : registration
          ? "configured"
          : "absent",
    authority: current,
    reachability:
      reachable === undefined
        ? "unknown"
        : reachable
          ? "reachable"
          : "unreachable",
    delivery:
      !delivery || (delivery.length > 0 && current === "unknown")
        ? "unknown"
        : confirmed
          ? "confirmed"
          : "unconfirmed",
  } as const;
}
