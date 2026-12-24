import { randomBytes, randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

const tables = [
  `CREATE TABLE desktop_clock(
    id INTEGER PRIMARY KEY CHECK(id=1), location TEXT NOT NULL, generation TEXT NOT NULL,
    latest INTEGER NOT NULL CHECK(latest>=0), serial INTEGER NOT NULL CHECK(serial>=0),
    salt TEXT NOT NULL
  ) STRICT`,
  `CREATE TABLE desktop_sources(
    stamp TEXT PRIMARY KEY, root TEXT NOT NULL UNIQUE, home TEXT NOT NULL,
    project TEXT NOT NULL, tree TEXT NOT NULL, checkoutId TEXT NOT NULL,
    physical TEXT NOT NULL, epoch TEXT NOT NULL, build TEXT NOT NULL,
    qualification TEXT NOT NULL, seal TEXT NOT NULL
  ) STRICT`,
  `CREATE TABLE desktop_drafts(
    ref TEXT PRIMARY KEY, stamp TEXT NOT NULL REFERENCES desktop_sources(stamp) ON DELETE CASCADE,
    created INTEGER NOT NULL CHECK(created>=0), fingerprint TEXT NOT NULL,
    state TEXT NOT NULL CHECK(state IN ('draft','dismissed','saved')),
    revision TEXT, version INTEGER, operation TEXT, symptom TEXT, problem TEXT, fix TEXT, "check" TEXT,
    UNIQUE(stamp,fingerprint),
    CHECK((state='draft' AND revision IS NOT NULL AND version IS NOT NULL AND operation IS NOT NULL
      AND symptom IS NOT NULL AND problem IS NOT NULL AND fix IS NOT NULL AND "check" IS NOT NULL)
      OR (state!='draft' AND revision IS NULL AND version IS NULL AND operation IS NULL
      AND symptom IS NULL AND problem IS NULL AND fix IS NULL AND "check" IS NULL))
  ) STRICT`,
  `CREATE TABLE desktop_rate(
    stamp TEXT NOT NULL REFERENCES desktop_sources(stamp) ON DELETE CASCADE,
    at INTEGER NOT NULL CHECK(at>=0)
  ) STRICT`,
];

export function initializeDesktop(db: DatabaseSync, location: string) {
  db.exec("BEGIN IMMEDIATE");
  for (const table of tables) db.exec(table);
  db.prepare("INSERT INTO desktop_clock VALUES(1,?,?,0,0,?)").run(
    location,
    randomUUID(),
    randomBytes(32).toString("hex"),
  );
  db.exec("PRAGMA user_version=1; COMMIT");
}

export function checkDesktop(
  db: DatabaseSync,
  location: string,
  schema: "main" | "queue" = "main",
) {
  const rows = db
    .prepare(
      `SELECT sql FROM ${schema}.sqlite_schema WHERE sql IS NOT NULL ORDER BY rowid LIMIT 5`,
    )
    .all();
  if (
    db.prepare(`PRAGMA ${schema}.application_id`).get()?.application_id !== 0 ||
    db.prepare(`PRAGMA ${schema}.user_version`).get()?.user_version !== 1 ||
    rows.length !== tables.length ||
    rows.some((row, i) => row.sql !== tables[i]) ||
    db.prepare(`PRAGMA ${schema}.foreign_key_check`).get()
  )
    throw Error("Invalid local inbox");
  const state = db
    .prepare(`SELECT * FROM ${schema}.desktop_clock WHERE id=1`)
    .get();
  if (
    !state ||
    state.location !== location ||
    typeof state.generation !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
      state.generation,
    ) ||
    typeof state.latest !== "number" ||
    !Number.isSafeInteger(state.latest) ||
    state.latest < 0 ||
    typeof state.serial !== "number" ||
    !Number.isSafeInteger(state.serial) ||
    state.serial < 0 ||
    typeof state.salt !== "string" ||
    !/^[0-9a-f]{64}$/.test(state.salt)
  )
    throw Error("Invalid local clock");
  return {
    schema,
    generation: state.generation,
    latest: state.latest,
    serial: state.serial,
    salt: state.salt,
  };
}
