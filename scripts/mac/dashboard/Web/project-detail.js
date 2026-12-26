// Only the aggregate already visible to this window may be inspected here.
// A display name (including a duplicate suffix) never selects a checkout.
let directorySnapshot;
function inspectProject(action, button) {
  if (screenRoot.hasAttribute("aria-busy")) return;
  const rail = $("lesson-directory").contains(button);
  if (!rail && !screenRoot.contains(button)) return;
  const source = rail ? directorySnapshot : snapshot.projects;
  if (!source) return;
  const [, group] = action.split("-");
  if (
    !["automatic", "value"].includes(group) ||
    (rail && group !== "automatic")
  )
    return;
  const item = namedRows(source[group] ?? [], group).find(
    (r) => r.route === action,
  );
  if (!item) return;
  const detail = {
    item,
    custom: group === "value",
    origin: rail ? 0 : page,
    asOf: rail ? directorySnapshot.asOf : snapshot.asOf,
  };
  return visit("view", 7, undefined, undefined, detail);
}

function projectDetail({ item, custom, asOf }) {
  const { value } = item;
  const scope = custom
    ? "Custom activity folder · Selected checkout"
    : "Across all worktrees";
  const intro = title(
    "Recorded activity",
    escapeText(item.name),
    scope + " · As of " + when(asOf),
    btn("Open Git folder…", "project"),
  );
  let body;
  if (!value)
    body = panel("Activity unavailable", "", "<p>" + missing(item) + "</p>");
  else if (Array.isArray(value)) {
    const lines = value.map((entry) => [
      entry.agent === "codex"
        ? "Codex · CLI + Desktop"
        : sourceHeading(entry.agent),
      number(entry.total),
      entry.total ? when(entry.latest) : "—",
    ]);
    body =
      clientTable(["Client", "Events", "Last capture"], lines) +
      note(
        "Activity excludes checkpoints. Past events don’t confirm a live connection.",
      );
  } else body = totals(value);
  const open = labels.project
    ? "Lessons for " + escapeText(labels.project)
    : "Open Lessons";
  return (
    intro +
    body +
    panel(
      "Private tasks and lessons",
      btn(open, "6"),
      "<p>For private items, choose a remembered checkout in Lessons or open the Git folder and select its saved tasks folder.</p>",
    )
  );
}
