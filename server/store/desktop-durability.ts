import type { DatabaseSync } from "node:sqlite";

// Reading journal_mode is deliberate. Changing WAL back to DELETE here would
// modify an unsupported file before a decision had even been admitted.
export function queueDurability(db: DatabaseSync, attached = false) {
  db.exec(
    "PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON; PRAGMA temp_store=MEMORY; PRAGMA fullfsync=ON; PRAGMA main.synchronous=EXTRA; PRAGMA main.secure_delete=ON",
  );
  if (attached)
    db.exec("PRAGMA queue.synchronous=EXTRA; PRAGMA queue.secure_delete=ON");
  checkDurability(db, attached);
}

export function checkDurability(db: DatabaseSync, attached: boolean) {
  for (const [key, wanted] of Object.entries({
    foreign_keys: 1,
    trusted_schema: 0,
    temp_store: 2,
    fullfsync: 1,
  })) {
    if (db.prepare("PRAGMA " + key).get()?.[key] !== wanted)
      throw Error("Unsafe storage");
  }
  for (const schema of attached ? ["main", "queue"] : ["main"]) {
    const get = (key: string) =>
      db.prepare(`PRAGMA ${schema}.${key}`).get()?.[key];
    if (
      get("synchronous") !== 3 ||
      get("secure_delete") !== 1 ||
      get("journal_mode") !== "delete"
    )
      throw Error("Unsafe storage");
  }
}
