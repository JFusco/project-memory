import { hash, supportedSender } from "./proposal-routes.ts";

export type Approval = {
  route: string;
  build: string;
  stamp: string;
  intake?: {
    generation: string;
    paused: boolean;
    retention?: { group: string; audience: "terminal" | "primary" };
  };
};

export const uuid = (s: string) =>
  typeof s === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
    s,
  );

// A legacy writer can suggest drafts but never grant itself retention.
export function validApproval(writer: Approval, legacy: boolean) {
  if (!hash(writer.build) || !uuid(writer.stamp)) return false;
  const { intake } = writer;
  const fields = Object.keys(writer).length;
  if (intake === undefined) return fields === 3;
  if (legacy || fields !== 4 || !supportedSender(writer.route)) return false;
  if (!uuid(intake.generation) || typeof intake.paused !== "boolean")
    return false;
  const { retention } = intake;
  if (retention === undefined) return Object.keys(intake).length === 2;
  return (
    Object.keys(intake).length === 3 &&
    Object.keys(retention).length === 2 &&
    uuid(retention.group) &&
    (retention.audience === "terminal" || retention.audience === "primary")
  );
}
