import { readFileSync } from "node:fs";

// Print a project skill for the local desktop loader. Never install from here.
const skill = readFileSync(
  new URL("../skills/project-memory/SKILL.md", import.meta.url),
  "utf8",
);
if (!skill.startsWith("---\nname: project-memory\n"))
  throw Error("Unexpected skill metadata");
process.stdout.write(
  skill.replace("---\n", "---\ndisable-model-invocation: true\n"),
);
