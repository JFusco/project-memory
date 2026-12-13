import { clean } from "../privacy/filter.ts";
import { policy, type Store } from "../store/access.ts";
import { digest } from "../projects/identity.ts";
import type { Session } from "../sessions/bind.ts";
import { record } from "./record.ts";
const topics = new Set(
  "add change fix test tests review build deploy run search errors issue api form page header button mobile desktop color space layout cache version docs accessibility performance database query migration debug code patch config import export release branch regression restore update failed pass verify".split(
    " ",
  ),
);
export function observe(
  s: Store,
  user: Session,
  revision: string,
  event: Record<string, unknown>,
) {
  if (!policy(s).events || user.agent === "manual") return { captured: false };
  const skipped = () => {
    s.db
      .prepare("UPDATE sessions SET skipped=skipped+1 WHERE id=?")
      .run(user.id);
    return { captured: false };
  };
  if (
    event.agent !== user.agent ||
    event.mode !== "interactive" ||
    typeof event.native !== "string" ||
    digest(event.native) !== user.native ||
    typeof event.eventId !== "string" ||
    !event.eventId ||
    event.eventId.length > 128
  )
    return skipped();
  const { kind } = event;
  let summary = "";
  try {
    if (kind === "prompt") {
      const { prompt } = event;
      const words =
        clean(
          typeof prompt === "string"
            ? prompt.replace(/[\r\n\t]/g, " ")
            : prompt,
          2000,
        )
          .toLowerCase()
          .match(/[a-z]+/g) || [];
      summary = [...new Set(words.filter((word) => topics.has(word)))]
        .slice(0, 12)
        .join(" ");
    } else if (
      kind === "tool" &&
      typeof event.tool === "string" &&
      /^(?:Read|Write|Edit|Bash|Grep|Glob|Shell|ApplyPatch|apply_patch|exec_command|read_file|edit_file|shell_command)$/i.test(
        event.tool,
      )
    ) {
      summary = event.tool;
    } else if (kind === "stop") summary = "Turn ended";
  } catch {
    return skipped();
  }
  if (!summary) return skipped();
  const key = digest(JSON.stringify([user.id, kind, event.eventId]));
  if (
    !s.db
      .prepare("INSERT OR IGNORE INTO deliveries VALUES (?,?)")
      .run(key, s.now).changes
  )
    return { captured: false };
  record(s, user, revision, String(kind), JSON.stringify({ summary }));
  return { captured: true };
}
