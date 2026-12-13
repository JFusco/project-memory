import { execFileSync } from "node:child_process";
import { globSync } from "node:fs";
const sha = execFileSync(
  "git",
  ["rev-parse", "--verify", "--end-of-options", process.argv[2] + "^{commit}"],
  { encoding: "utf8" },
).trim();
const changes = execFileSync(
  "git",
  ["diff", "--no-renames", "--name-only", "-z", sha + "...HEAD"],
  { encoding: "utf8" },
)
  .split("\0")
  .filter(Boolean);
const all = globSync("tests/unit/**/*.test.ts");
const selected =
  changes.every((f) => all.includes(f)) && changes.length ? changes : all;
if (!selected.length) throw Error("Missing tests");
execFileSync(process.execPath, ["--test", ...selected], { stdio: "inherit" });
