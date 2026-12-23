import { DatabaseSync } from "node:sqlite";
import { reservationTimeout } from "../projects/reservation-timeout.ts";
import { policy, type Store } from "./access.ts";
import { checkCompatibility } from "./compatibility.ts";
import { storeFile } from "./file.ts";
import { hasDiscoveryLayout } from "./discovery.ts";

function capabilities(db: DatabaseSync) {
  const has = db.prepare(
    "SELECT 1 FROM sqlite_schema WHERE type='table' AND name=?",
  );
  return {
    catalog: hasDiscoveryLayout(db),
    baseline: !!has.get("baseline"),
    daily: !!has.get("capture_activity"),
    reasons: !!has.get("skip_counts"),
  };
}
export type Snapshot = Store & { available: ReturnType<typeof capabilities> };

// The reader must never run access() maintenance, including on legacy layouts.
export function read<T>(
  home: string,
  project: string,
  projectView: (s: Snapshot) => T,
  now = Date.now(),
  deadline?: number,
) {
  const { file, verify } = storeFile(home, project, false);
  const db = new DatabaseSync(file, {
    readOnly: true,
    timeout: reservationTimeout(deadline),
  });
  try {
    db.exec("PRAGMA temp_store=MEMORY; PRAGMA query_only=ON; BEGIN");
    db.prepare("SELECT 1 FROM sqlite_schema LIMIT 1").get();
    verify();
    checkCompatibility(db, project, false);
    const store = { db, now, available: capabilities(db) };
    if (policy(store).enabled !== 1) throw Error("Disabled project");
    const result = projectView(store);
    verify();
    db.exec("COMMIT");
    return result;
  } finally {
    db.close();
  }
}
