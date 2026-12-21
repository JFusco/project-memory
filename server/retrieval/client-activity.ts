import { recipients } from "../projects/recipient.ts";
import type { Identity } from "../projects/identity.ts";
import type { Store } from "../store/access.ts";
import { eligible, visible } from "./visible.ts";

// Event storage identifies Codex, but cannot always distinguish its launchers.
// Never turn a retained event or an unfinished session into a live status.
export function clientActivity({ db, now }: Store, repo: Identity) {
  const byClient = db.prepare(`SELECT count(*) total,max(r.created) latest
 FROM sessions s JOIN records r ON r.session=s.id
 WHERE ${visible(now)} AND s.tree=? AND s.root=? AND s.agent=?
 AND r.kind IN ('prompt','tool','stop')`);
  const skips = db.prepare(`SELECT coalesce(sum(s.skipped),0) skipped
  FROM sessions s WHERE ${eligible} AND s.tree=? AND s.root=? AND s.agent=?`);
  return recipients
    .filter((agent) => agent !== "codex-desktop")
    .map((agent) => {
      const args = [repo.tree, repo.root, agent];
      const row = byClient.get(...args);
      return {
        agent,
        total: row?.total,
        latest: row?.latest,
        skipped: skips.get(...args)?.skipped,
        shared: agent === "codex",
      };
    });
}
