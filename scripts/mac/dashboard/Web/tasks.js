function tasks({ catalog, detail }, index) {
  const head = heading(
    "Saved tasks",
    distinctFolder("saved", "Saved tasks"),
    link("Task reports", "lesson-reports"),
  );
  if (!catalog?.value) return head + panel("Tasks", "", issue(catalog));
  if (!catalog.value.length)
    return (
      head +
      panel(
        "No tasks yet",
        "",
        row(
          "Start from a chat",
          "Save a task in a chat, then refresh this list.",
        ),
      )
    );
  const rows = catalog.value
    .map((name, i) =>
      btn(
        escapeText(name) + ico("arrow"),
        "task-" + i,
        "task" + (index === i ? " current" : ""),
      ),
    )
    .join("");
  let text = row("Choose a task", "Open a title to see the latest save.");
  const task = detail?.value;
  if (task) {
    const fields = [
      ["Decision", task.done.decision],
      ["Evidence", task.done.evidence],
      ["Reported checks", task.checked.reported],
      ["Tried without success", task.blocked.failed],
      ["Open question", task.blocked.question],
      ["Next step", task.next],
    ];
    const warnings = new Map([
      ["interrupted", "The save was interrupted."],
      ["revision changed", "The project has changed since this save."],
      ["worktree unknown", "Unsaved changes weren’t checked."],
      ["worktree dirty", "There are local changes."],
    ]);
    text =
      "<small>" +
      (task.correctedAt ? "Corrected " : "Saved ") +
      when(task.correctedAt || task.savedAt) +
      "</small>" +
      fields
        .filter(([, value]) => value)
        .map(([key, value]) => row(key, escapeText(value)))
        .join("") +
      (task.warnings.length
        ? note(
            task.warnings
              .map((item) => warnings.get(item) || escapeText(item))
              .join(" "),
            true,
          )
        : "");
  }
  return (
    head +
    '<div class="task-grid">' +
    panel("Tasks", "", rows) +
    panel(escapeText(catalog.value[index] ?? "Details"), "", text) +
    "</div>"
  );
}
