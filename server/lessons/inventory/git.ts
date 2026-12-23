import { execFileSync } from "node:child_process";
import { devNull } from "node:os";
import { isAbsolute } from "node:path";
import { manifests, manifestLimit } from "./manifests.ts";

const objectID = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;

// This reader has no ref, command or path inputs from the lesson. In
// particular, Apple Git can ignore GIT_NO_LAZY_FETCH on a partial clone.
export function inventoryGit(
  root: string,
  revision: string,
  active: () => boolean,
) {
  const deadline = performance.now() + 2000;
  if (!isAbsolute(root) || !objectID.test(revision)) throw Error();

  function remaining() {
    if (!active()) throw Error();
    const ms = Math.floor(deadline - performance.now());
    if (ms <= 0) throw Error();
    return ms;
  }
  function read(maxBuffer: number, args: string[], input?: string) {
    const data = execFileSync(
      "/usr/bin/git",
      [
        "--no-replace-objects",
        "-c",
        "core.hooksPath=" + devNull,
        "-c",
        "core.fsmonitor=false",
        "-c",
        "core.commitGraph=false",
        ...args,
      ],
      {
        cwd: root,
        input,
        stdio: [input ? "pipe" : "ignore", "pipe", "ignore"],
        timeout: remaining(),
        killSignal: "SIGKILL",
        maxBuffer,
        env: {
          PATH: "/usr/bin:/bin",
          GIT_CONFIG_NOSYSTEM: "1",
          GIT_CONFIG_GLOBAL: devNull,
          GIT_OPTIONAL_LOCKS: "0",
          GIT_GRAFT_FILE: devNull,
          GIT_TERMINAL_PROMPT: "0",
          GIT_NO_LAZY_FETCH: "1",
          GIT_ALLOW_PROTOCOL: "",
          GIT_LITERAL_PATHSPECS: "1",
        },
      },
    );
    remaining();
    return data;
  }
  function text(maxBuffer: number, ...args: string[]) {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      read(maxBuffer, args),
    );
  }
  function checkHead() {
    // ^@ expands the pinned commit's parents, including zero for a root.
    const row = text(
      8192,
      "rev-parse",
      "--show-toplevel",
      "--is-shallow-repository",
      revision + "^@",
      "HEAD^{commit}",
    );
    const [top, shallow, ...parents] = row.split("\n");
    if (
      top !== root ||
      shallow !== "false" ||
      parents.pop() !== "" ||
      parents.pop() !== revision ||
      parents.some(
        (p) =>
          p.length !== revision.length || !objectID.test(p) || p === revision,
      )
    )
      throw Error();
    if (parents.length === 1) return parents[0];
  }
  function packages(parent?: string) {
    const commits = parent ? [revision, parent] : [revision];
    const data = read(
      commits.length * (manifestLimit + 128),
      ["cat-file", "--batch"],
      commits.map((id) => id + ":package.json\n").join(""),
    );
    return manifests(data, commits);
  }
  function paths(id: string, pkg: ReturnType<typeof manifests>[number]) {
    const directory = pkg?.descriptor?.directory;
    const raw = text(
      2 * 1024 * 1024,
      "ls-tree",
      "-r",
      "-z",
      "--full-tree",
      id,
      "--",
      "package.json",
      ...(directory ? [directory] : []),
    );
    const rows = raw.split("\0");
    if (rows.pop() !== "" || rows.length > 20_000) throw Error();
    const paths = new Map<string, string>();
    for (const row of rows) {
      const match = /^100(?:644|755) blob ([0-9a-f]+)\t([^\p{Cc}\\]+)$/u.exec(
        row,
      );
      if (
        !match ||
        match[1].length !== revision.length ||
        paths.has(match[2]) ||
        match[2].length > 1024
      )
        throw Error();
      paths.set(match[2], match[1]);
    }
    if (paths.get("package.json") !== pkg?.blob) throw Error();
    paths.delete("package.json");
    return paths.keys();
  }
  return { checkHead, packages, paths };
}
