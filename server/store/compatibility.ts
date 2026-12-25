import { enableLocalDrafts, initializeDrafts } from "./drafts.ts";
import { initializeShares } from "./sharing.ts";
import { initializeProofs } from "./proof.ts";
import { initializeLearning } from "./learning.ts";
import { hasInbox, initializeInbox } from "./inbox.ts";
import { initializeOrigin } from "./origin.ts";
import { initializeProvenance } from "./provenance.ts";
import { initializeDiscovery } from "./discovery.ts";
import { DatabaseSync } from "node:sqlite";
import { initializeSelection, ensureSkipCounts, initialize } from "./schema.ts";

function catalog(db: DatabaseSync) {
  return db
    .prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY name")
    .all();
}

// SQLite also generates indexes and FTS shadow tables. Derive their exact
// definitions from our own DDL, once per process, away from the user's file.
function supportedLayouts() {
  const reference = new DatabaseSync(":memory:");
  try {
    initialize(reference);
    ensureSkipCounts(reference);
    const rows = catalog(reference);
    const layouts = new Set<string>();
    // Each shipped v1 addition followed the previous one.
    for (const missing of [
      [],
      ["baseline"],
      ["baseline", "capture_activity"],
      ["baseline", "capture_activity", "skip_counts"],
    ]) {
      layouts.add(
        JSON.stringify(
          rows.filter((row) => !missing.includes(String(row.tbl_name))),
        ),
      );
    }
    const versions = new Map<number, Set<string>>();
    const remember = (version: number) => {
      const allowed = new Set<string>();
      function draftVariants() {
        allowed.add(JSON.stringify(catalog(reference)));
        if (version < 4) return;
        reference.exec("SAVEPOINT drafts");
        initializeDrafts(reference);
        allowed.add(JSON.stringify(catalog(reference)));
        enableLocalDrafts(reference);
        allowed.add(JSON.stringify(catalog(reference)));
        reference.exec("ROLLBACK TO drafts; RELEASE drafts");
      }
      draftVariants();
      if (hasInbox(reference)) {
        reference.exec("SAVEPOINT origin");
        initializeOrigin(reference);
        draftVariants();
        reference.exec("ROLLBACK TO origin; RELEASE origin");
      }
      versions.set(version, allowed);
    };
    initializeSelection(reference);
    remember(3);
    initializeDiscovery(reference);
    remember(4);
    initializeLearning(reference);
    remember(5);
    // Branch from the learning layout, then roll back all inbox DDL
    // (including SQLite's sequence table) for the original proof path.
    reference.exec("BEGIN");
    initializeInbox(reference);
    remember(8);
    reference.exec("SAVEPOINT associated");
    initializeProvenance(reference);
    remember(11);
    initializeProofs(reference);
    remember(12);
    initializeShares(reference);
    remember(13);
    reference.exec("ROLLBACK TO associated; RELEASE associated");
    initializeProofs(reference);
    remember(9);
    initializeShares(reference);
    remember(10);
    reference.exec("ROLLBACK");
    reference.exec("BEGIN");
    initializeProofs(reference);
    remember(6);
    initializeShares(reference);
    remember(7);
    reference.exec("COMMIT");
    return { original: layouts, versions };
  } finally {
    reference.close();
  }
}

let layouts: ReturnType<typeof supportedLayouts> | undefined;

export function checkCompatibility(
  db: DatabaseSync,
  id: string,
  fresh: boolean,
) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  if (
    db.prepare("PRAGMA application_id").get()?.application_id !== 0 ||
    db.prepare("PRAGMA journal_mode").get()?.journal_mode !== "delete"
  )
    throw Error("Incompatible store");
  if (fresh) {
    if (version !== 0 || catalog(db).length) throw Error("Store changed");
    return;
  }

  layouts ??= supportedLayouts();
  const schema = JSON.stringify(catalog(db));
  if (
    version === 1
      ? !layouts.original.has(schema)
      : typeof version !== "number" ||
        !layouts.versions.get(version)?.has(schema)
  )
    throw Error("Incompatible store");
  const rows = db.prepare("SELECT id FROM project LIMIT 2").all();
  if (rows.length !== 1 || rows[0].id !== id) throw Error("Wrong project");
  if (
    db.prepare("SELECT v FROM lookup_config WHERE k='secure-delete'").get()
      ?.v !== 1
  )
    throw Error("Incompatible store");
}
