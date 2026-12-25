import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { publish } from "./publish-client-guides.mjs";
import { setupCapabilities } from "../server/agents/setup-capabilities.ts";

const code = (name) => "`" + name + "`";

function summary(rows) {
  return [
    "## Choose a client",
    "",
    "Check the [setup instructions and tested versions](wiki/topics/client-setup.md) for the app you use. A listed tool grants no access. Filtered events, task access and lesson drafts each need separate approval.",
    "",
    "| Client | Setup | Optional event hooks | Lesson draft tool |",
    "| --- | --- | --- | --- |",
    ...rows.map((r) => {
      let hooks = r.hooks.length ? "Yes" : "None";
      if (r.id === "codex-desktop") hooks = "Shared with Codex CLI";
      return `| ${r.name} | ${r.connection} | ${hooks} | ${r.draft ? code(r.draft) : "None"} |`;
    }),
  ];
}

function tools(rows, field) {
  const grouped = new Map();
  for (const row of rows) {
    const values = field === "draft" ? [row.draft].filter(Boolean) : row[field];
    if (!values.length) continue;
    const names = values.map(code).join(", ");
    if (!grouped.has(names)) grouped.set(names, []);
    grouped.get(names).push(row.name);
  }
  return [...grouped].map(
    ([names, clients]) => `| ${clients.join(", ")} | ${names} |`,
  );
}

function instructions(rows) {
  return [
    "| Client | Binding and host format | Verification boundary |",
    "| --- | --- | --- |",
    ...rows.map((r) => `| ${r.name} | ${r.instructions} | ${r.verification} |`),
    "",
    "## Check what each connection offers",
    "",
    "Check the client and checkout before enabling filtered activity. These events can record a timeline. Codex hooks registered for an approved checkout also record eligible Codex Desktop activity there under the shared Codex entry. They grant no task access and cannot save a lesson.",
    "",
    "| Client | Optional filtered events |",
    "| --- | --- |",
    ...tools(rows, "hooks"),
    "",
    "For Codex Desktop progress drafts, choose one saved handoff. On your Mac, **Send and allow drafts** sends the selected handoff once to the requesting chat and its model. The approval permits subsequent private progress drafts on that connection without granting further access to saved text. Review an update before saving it. Stop drafting when you switch tasks.",
    "",
    "| Client | Optional progress tools |",
    "| --- | --- |",
    ...tools(rows, "progress"),
    "",
    "Approve [lesson sources](lessons.md#lesson-sources-on-this-mac) separately. A lesson draft tool can propose a repair for review. It cannot read saved text or retain a lesson. Choose **Save privately** on the Mac to keep a reviewed lesson.",
    "",
    "| Client | Lesson draft tool |",
    "| --- | --- |",
    ...tools(rows, "draft"),
    "",
    "Keep explicit task access separate. In Codex Desktop, review the selected task on your Mac before sharing or saving a handoff. For a session bound with `project_memory bind`, restrict the MCP configuration to that session.",
    "",
    "| Client | Explicit task tools |",
    "| --- | --- |",
    ...tools(rows, "tasks"),
  ];
}

function replace(source, lines, file) {
  const [start, end, extra] = source.matchAll(
    /^.*<!--[ \t]*client-setup.*$/gim,
  );
  if (
    start?.[0] !== "<!-- client-setup:start -->" ||
    end?.[0] !== "<!-- client-setup:end -->" ||
    extra
  )
    throw Error("Invalid client setup markers in " + file);
  const from = start.index + start[0].length;
  const newline = source.startsWith("\r\n", from) ? "\r\n" : "\n";
  return (
    source.slice(0, from) +
    ["", "", ...lines, "", ""].join(newline) +
    source.slice(end.index)
  );
}

export function updateDocs(root, args = []) {
  if (args.length && (args.length !== 1 || args[0] !== "--write"))
    throw Error("Usage: node scripts/client-setup.mjs [--write]");
  const rows = setupCapabilities();
  const sections = [
    ["README.md", summary(rows)],
    ["wiki/topics/client-setup.md", instructions(rows)],
  ];
  // Validate both destinations before replacing either section.
  const changes = [];
  for (const [file, lines] of sections) {
    const path = join(realpathSync(root), file);
    const stat = lstatSync(path);
    if (!stat.isFile() || stat.nlink !== 1 || realpathSync(path) !== path)
      throw Error("Expected a regular file in this checkout: " + file);
    const source = readFileSync(path, "utf8");
    const text = replace(source, lines, file);
    if (source !== text) changes.push({ path, text, file, source, stat });
  }
  if (!args.length && changes.length)
    throw Error(
      "Outdated client setup in " +
        changes.map((c) => c.file).join(", ") +
        ". Run node scripts/client-setup.mjs --write",
    );
  if (changes.length) publish(changes);
}

if (import.meta.main) {
  try {
    updateDocs(resolve(import.meta.dirname, ".."), process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
