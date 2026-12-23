import type { Queue } from "../../store/desktop-queue.ts";

// Count every row, including future and withheld records. Expiry runs first.
export function capacity({ db }: Queue, stamp?: string) {
  const total = db.prepare("SELECT COUNT(*) AS n FROM desktop_drafts").get();
  if (Number(total?.n) >= 4000) return "installation";
  if (stamp) {
    const counts = db
      .prepare(
        `SELECT count(*) AS n, sum(state='draft') AS pending
      FROM desktop_drafts WHERE stamp=?`,
      )
      .get(stamp);
    if (Number(counts?.n) >= 400) return "combined";
    if (Number(counts?.pending) >= 200) return "pending";
    const rate = db
      .prepare("SELECT COUNT(*) AS n FROM desktop_rate WHERE stamp=?")
      .get(stamp);
    if (Number(rate?.n) >= 4) return "rate";
  }
  return "available";
}
