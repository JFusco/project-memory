import { randomUUID } from "node:crypto";
import type { Queue } from "../store/desktop-queue.ts";
import { changed } from "../retention/desktop.ts";
import { digest } from "./identity.ts";
import { canonicalPath } from "./proposal-registry.ts";
import { hash } from "./proposal-routes.ts";

export function safeDesktopPath(value: string) {
  return (
    canonicalPath(value) &&
    value.isWellFormed() &&
    Buffer.byteLength(value) <= 4096 &&
    !/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value)
  );
}
export const validStamp = (v: unknown): v is string =>
  typeof v === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
    v,
  );
export type DesktopTarget = {
  root: string;
  home: string;
  project: string;
  tree: string;
  checkoutId: string;
  physical: string;
  epoch: string;
};
export type DesktopSource = DesktopTarget & {
  stamp: string;
  build: string;
  qualification: string;
};

function binding(t: DesktopTarget) {
  return [t.root, t.home, t.project, t.tree, t.checkoutId, t.physical, t.epoch];
}
export function sourceId(t: DesktopTarget) {
  return digest(JSON.stringify(binding(t)));
}

function seal(q: Queue, e: DesktopSource) {
  return digest(
    JSON.stringify([
      q.location,
      ...binding(e),
      e.stamp,
      e.build,
      e.qualification,
    ]),
  );
}

export function sources(q: Queue) {
  const rows = q.db
    .prepare(
      `SELECT * FROM ${q.schema}.desktop_sources ORDER BY root LIMIT 201`,
    )
    .all();
  if (rows.length > 200) throw Error("Invalid grants");
  const grants = rows.map((row) => {
    const {
      stamp,
      root,
      home,
      project,
      tree,
      checkoutId,
      physical,
      epoch,
      build,
      qualification,
    } = row;
    if (
      !validStamp(stamp) ||
      typeof root !== "string" ||
      !safeDesktopPath(root) ||
      typeof home !== "string" ||
      !safeDesktopPath(home) ||
      !hash(project) ||
      !hash(tree) ||
      !hash(checkoutId) ||
      !hash(physical) ||
      !validStamp(epoch) ||
      !validStamp(qualification) ||
      !hash(build)
    )
      throw Error("Invalid grant");
    const entry = {
      stamp,
      root,
      home,
      project,
      tree,
      checkoutId,
      physical,
      epoch,
      build,
      qualification,
    };
    if (seal(q, entry) !== row.seal) throw Error("Replaced grant");
    return entry;
  });
  const entries = grants.map(({ stamp, root: checkout, home }) => ({
    stamp,
    checkout,
    home,
  }));
  if (Buffer.byteLength(JSON.stringify(entries)) > 48000)
    throw Error("Too many sources");
  return { grants, entries };
}

export function enroll(
  q: Queue,
  target: DesktopTarget,
  build: string,
  prior?: DesktopSource,
) {
  if (!hash(build)) throw Error("Unsupported build");
  const grant = {
    ...target,
    build,
    qualification: randomUUID(),
    stamp: prior?.stamp ?? randomUUID(),
  };
  if (prior) {
    if (sourceId(prior) !== sourceId(grant) || build === prior.build)
      throw Error("Source changed");
    const write = q.db
      .prepare(
        "UPDATE desktop_sources SET build=?, qualification=?, seal=? WHERE stamp=? AND seal=?",
      )
      .run(
        build,
        grant.qualification,
        seal(q, grant),
        prior.stamp,
        seal(q, prior),
      );
    if (write.changes !== 1) throw Error("Source changed");
  } else {
    q.db
      .prepare("INSERT INTO desktop_sources VALUES(?,?,?,?,?,?,?,?,?,?,?)")
      .run(
        grant.stamp,
        ...binding(grant),
        build,
        grant.qualification,
        seal(q, grant),
      );
  }
  changed(q);
  sources(q);
}

export function revokeDesktop(q: Queue, stamp: string) {
  const write = q.db
    .prepare("DELETE FROM desktop_sources WHERE stamp=?")
    .run(stamp);
  if (write.changes !== 1) throw Error("Unknown source");
  changed(q);
}
