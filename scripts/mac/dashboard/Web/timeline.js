function timeline(result, record) {
  const { filter, query, kind, offset, scope } = activity;
  const choices = [["", "All events"], ...eventNames];
  const options = choices
    .map(
      ([value, label]) =>
        '<option value="' +
        value +
        '" ' +
        (kind === value ? "selected" : "") +
        ">" +
        label +
        "</option>",
    )
    .join("");
  const tools =
    '<div class="search"><input type="search" id="words" placeholder="Search events" aria-label="Search events" aria-describedby="search-hint" maxlength="120" value="' +
    escapeText(query) +
    '"><select aria-label="Event type" id="kind">' +
    options +
    "</select>" +
    btn("Search", "find", "btn main") +
    btn("Clear", "clear") +
    '</div><p id="search-hint" class="warnText" role="status"></p>';
  const label = filter.agent ? scope + " / " + client(filter.agent) : scope;
  const scopeBar =
    '<div class="scope">' +
    (label
      ? label + " · " + link("Change", "pane-0")
      : link("Filter by worktree, task or client", "pane-0")) +
    (filter.task ? link("Daily counts", "pane-2") : "") +
    "</div>";
  const intro =
    tools +
    scopeBar +
    '<p class="fine">New activity can move events between pages.</p>';
  if (!result.value) return panel("Timeline", "", intro + issue(result));
  const { items, more } = result.value;
  if (record) {
    if (!record.value)
      return panel(
        "Event",
        btn("Back to timeline", "pane-1"),
        record.state === "stale-selection"
          ? note("This event is no longer available. Refresh the timeline.")
          : issue(record),
      );
    const r = record.value;
    const details = [
      ["summary", "Summary"],
      ["decision", "Decision"],
      ["evidence", "Evidence"],
      ["verification", "Reported checks"],
      ["failed", "Tried without success"],
      ["question", "Question"],
      ["next", "Next step"],
    ];
    return panel(
      eventNames.get(r.kind) || "Event",
      btn("Back to timeline", "pane-1"),
      row(
        escapeText(r.worktree) + " / " + displayTask(r),
        client(r.agent) + " · " + when(r.created),
        escapeText(r.status),
        "dim",
      ) +
        details
          .map(([key, label]) =>
            r.details[key] ? row(label, escapeText(r.details[key])) : "",
          )
          .join("") +
        (r.corrected ? row("Corrected", when(r.corrected)) : "") +
        row("Revision", escapeText(r.revision.slice(0, 12))),
    );
  }
  const list = items
    .map((r, i) =>
      btn(
        "<span><b>" +
          (eventNames.get(r.kind) || "Event") +
          "</b><small>" +
          client(r.agent) +
          "</small></span>" +
          "<span>" +
          escapeText(r.details.summary || r.details.next || "No preview") +
          "<small>" +
          escapeText(r.worktree) +
          " / " +
          displayTask(r) +
          "</small></span>" +
          "<small>" +
          when(r.created) +
          "</small>" +
          ico("arrow"),
        "record-" + i,
        "event",
      ),
    )
    .join("");
  return panel(
    "Timeline",
    "",
    intro +
      (list ||
        row("No matching events", "Try another search or clear the filters.")) +
      (offset && !items.length
        ? btn("First page", "records-first")
        : pageControls(offset, 25, more, "records")),
  );
}
function daily(result) {
  const { filter, scope } = activity;
  const label = filter.task ? scope + " · All clients" : "All worktrees";
  const header = filter.task
    ? btn("Whole project", "whole")
    : link("Choose a task", "pane-0");
  const caption = "<p>" + label + " · Last 30 local days</p>";
  if (!result.value)
    return panel("Daily counts", header, caption + issue(result));
  if (result.available?.daily === false)
    return panel("Daily counts", header, caption + issue({ state: "unsupported" }));
  const bands = new Map([
    ["upTo2k", "0–2,000"],
    ["to8k", "2,001–8,000"],
    ["to16k", "8,001–16,000"],
    ["over16k", "Over 16,000"],
  ]);
  const lines = result.value
    .map(
      (r) =>
        '<tr><th scope="row">' +
        escapeText(r.day) +
        "</th><td>" +
        r.collector +
        "</td><td>" +
        (r.outcome === "saved"
          ? "Prompts saved"
          : "Skipped · " + reason(r.outcome)) +
        "</td><td>" +
        (bands.get(r.band) || "—") +
        "</td><td>" +
        r.total +
        "</td></tr>",
    )
    .join("");
  const table =
    '<table class="daily"><thead><tr><th>Date</th><th>Version</th><th>Result</th><th>Prompt size</th><th>Count</th></tr></thead><tbody>' +
    lines +
    "</tbody></table>";
  return panel(
    "Daily counts",
    header,
    caption +
      (lines
        ? table
        : row(
            "No counts for this period",
            "No prompts or skips were counted.",
          )) +
      '<p class="fine">Version identifies the recording rules. Prompt size is measured in characters.</p>',
  );
}
function facts(result) {
  const why = new Map([
    ["changed", "Source changed"],
    ["history", "Couldn’t verify the earlier revision"],
    ["state", "A newer revision is available"],
    ["missing", "Source unavailable"],
  ]);
  const caption =
    "<p>Approved project facts for " + sourceName("project") + ".</p>";
  if (!result.value) return panel("Project facts", "", caption + issue(result));
  if (result.available?.baseline === false)
    return panel("Project facts", "", caption + issue({ state: "unsupported" }));
  return panel(
    "Project facts",
    "",
    caption +
      (result.value
        .map((r) =>
          row(
            escapeText(r.section[0].toUpperCase() + r.section.slice(1)),
            escapeText(r.source) +
              " · " +
              escapeText(r.revision) +
              "\n" +
              (r.current
                ? escapeText(r.text)
                : why.get(r.reason) || "Needs review"),
            r.current ? "Current" : "Needs review",
            r.current ? "" : "warn",
          ),
        )
        .join("") ||
        row(
          "No approved facts",
          "There are no project facts for this folder.",
        )),
  );
}
