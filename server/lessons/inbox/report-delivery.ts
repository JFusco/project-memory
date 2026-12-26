import { roster } from "../../projects/proposal-registry.ts";
import { connectRetention, type RetentionSender } from "./retention.ts";
import { retainReport } from "./report.ts";

function published(body: string, stamp: string) {
  const member = roster(body).retention?.active.find(
    (item) => item.stamp === stamp,
  );
  if (member) return { ...member, active: true };
}

// The signed channel supplies the caller. No project, grant or receipt
// passes through the report's five client fields.
export function connectReports(
  directory: string,
  checkout: string,
  current: () => RetentionSender | undefined,
  joinUntil: number,
) {
  const deliver = connectRetention(
    directory,
    checkout,
    current,
    published,
    joinUntil,
  );
  return (raw: unknown, reserve: () => boolean, until: number) => {
    deliver(until, reserve, (s, origin, group) =>
      retainReport(s, origin, group, raw, until, Date.now),
    );
  };
}
