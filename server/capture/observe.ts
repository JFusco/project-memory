import { countActivity } from "./activity.ts";
import { skip } from "./skip.ts";
import { summarize } from "./summarize.ts";
import { policy, type Store } from "../store/access.ts";
import { digest } from "../projects/identity.ts";
import type { Session } from "../sessions/bind.ts";
import { record } from "./record.ts";
export function observe(
  s: Store,
  user: Session,
  revision: string,
  event: Record<string, unknown>,
) {
  if (!policy(s).events || user.agent === "manual") return { captured: false };
  if (
    event.agent !== user.agent ||
    event.mode !== "interactive" ||
    typeof event.native !== "string" ||
    digest(event.native) !== user.native ||
    typeof event.eventId !== "string" ||
    !event.eventId ||
    event.eventId.length > 128
  )
    return skip(s, user.id, "invalidMetadata", event);
  const result = summarize(event);
  if ("reason" in result) return skip(s, user.id, result.reason, event);
  const { summary } = result;
  const { kind } = event;
  const key = digest(JSON.stringify([user.id, kind, event.eventId]));
  if (
    !s.db
      .prepare("INSERT OR IGNORE INTO deliveries VALUES (?,?)")
      .run(key, s.now).changes
  )
    return { captured: false };
  countActivity(s, user.id, event, "saved");
  record(s, user, revision, String(kind), JSON.stringify({ summary }));
  return { captured: true };
}
