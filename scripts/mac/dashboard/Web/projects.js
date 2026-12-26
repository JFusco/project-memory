const digits = new Intl.NumberFormat("en-US");
const number = (n) => digits.format(n);
const eventKinds = ["prompt", "tool", "stop", "checkpoint"];
const eventLabels = ["Prompts", "Tool calls", "Turn ends", "Checkpoints"];
function mix(t) {
  if (!t.total) return "<small>No events</small>";
  return (
    '<span class="mix" aria-hidden="true">' +
    eventKinds
      .map((k) => '<i class="' + k + '" style="flex-grow:' + t[k] + '"></i>')
      .join("") +
    "</span>"
  );
}
function totals({ totals: t, skipped }) {
  const cells = eventKinds.map((k, i) => {
    const share = t.total ? (t[k] / t.total) * 100 : 0;
    const percent = share && share < 0.1 ? "&lt;0.1" : Number(share.toFixed(1));
    return `<span class="${k}" tabindex="0"><small>${eventLabels[i]}</small><strong>${number(t[k])}</strong><em>${percent}%</em></span>`;
  });
  return `<section class="composition"><div class="row"><h2>${number(t.total)} on file</h2>
    <small>${number(skipped)} skipped · all time</small></div>
    <div class="legend">${cells.join("")}</div>${mix(t)}</section>`;
}
function folderName(row) {
  const label = ico("folder") + "<bdi>" + escapeText(row.name) + "</bdi>";
  return '<th scope="row">' + btn(label, row.route, "project-link") + "</th>";
}
function tableOf(caption, headers, body, foot = "") {
  return `<div class="comparison" tabindex="0" role="region" aria-label="${caption}">
    <table aria-label="${caption}"><thead><tr>${headers
      .map((label) => '<th scope="col">' + label + "</th>")
      .join("")}</tr></thead>
    <tbody>${body}</tbody>${foot ? "<tfoot>" + foot + "</tfoot>" : ""}</table></div>`;
}
function unavailable(row, count) {
  const summary = {
    missing: "Choose activity folder",
    "checkout-changed": "Folder changed",
    "local-only": "Local folder required",
    disabled: "Access off",
    busy: "Busy",
    "wrong-project": "Wrong project",
  };
  return (
    '<td class="unread" colspan="' +
    count +
    '">' +
    (summary[row.state] || "Unavailable") +
    '</td><td aria-label="Unavailable">—</td>'
  );
}
function projectList(rows) {
  const header = [
    "Project",
    "Event mix",
    ...eventLabels.map(
      (name, i) => '<span class="' + eventKinds[i] + '">' + name + "</span>",
    ),
    "On file",
    "Skipped",
  ];
  const body = rows
    .map((row) => {
      const key = "<tr>" + folderName(row);
      if (!row.value) return key + unavailable(row, 6) + "</tr>";
      const { totals: t, skipped } = row.value;
      return (
        key +
        '<td class="distribution">' +
        mix(t) +
        "</td>" +
        eventKinds
          .map((k) => '<td class="' + k + '">' + number(t[k]) + "</td>")
          .join("") +
        "<td><b>" +
        number(t.total) +
        "</b></td><td><small>" +
        number(skipped) +
        "</small></td></tr>"
      );
    })
    .join("");
  return (
    tableOf("Recorded events by project", header, body) +
    '<div class="row key"><small>Each bar shows the event mix across all worktrees. Worktrees can share totals.</small><small>All-time skips are excluded from events on file.</small></div>'
  );
}
function namedRows(items, source = "automatic") {
  // Use the original position within this specific read, even for duplicate labels.
  const rows = items
    .map((row, index) => ({
      ...row,
      route: "overview-" + source + "-" + index,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const counts = new Map();
  for (const row of rows) counts.set(row.name, (counts.get(row.name) || 0) + 1);
  const seen = new Map();
  return rows.map((row) => {
    if (counts.get(row.name) === 1) return row;
    seen.set(row.name, (seen.get(row.name) || 0) + 1);
    return { ...row, name: row.name + " · " + seen.get(row.name) };
  });
}

function comparison(data, connectionsPage) {
  const { automatic = [], value, incomplete } = data.projects;
  const enabled = namedRows(automatic);
  const custom = namedRows(value, "value");
  const choose = btn(ico("folder") + "Open other folder…", "project", "btn");
  const count =
    enabled.length === 1 ? "1 project" : enabled.length + " projects";
  const top = title(
    "",
    connectionsPage ? "Connections" : "All projects",
    (incomplete ? count + " loaded" : count + " with capture enabled") +
      " · Across all worktrees" +
      (connectionsPage ? " · Excludes checkpoints" : ""),
    connectionsPage ? connectionActions() : choose,
  );
  const message = incomplete
    ? '<div class="read-warning" role="status">' +
      ico("warn") +
      "Some activity couldn’t be read. The project list may be incomplete." +
      btn("Retry", "refresh", "link") +
      "</div>"
    : !enabled.length && !custom.length
      ? panel(
          "No capture-enabled projects",
          connectionsPage ? choose : "",
          "<p>Projects appear automatically when capture is enabled in the default activity folder. Choose a folder to view a custom source.</p>",
        )
      : "";
  const render = (rows) =>
    connectionsPage ? matrix(rows, data.asOf) : projectList(rows);
  const controls =
    connectionsPage && (enabled.length || custom.length)
      ? matrixControls([...enabled, ...custom], data.asOf)
      : "";
  const extra = custom.length
    ? "<h2>Custom folders</h2><p class='key'>Open in this window" +
      (connectionsPage ? " · Selected checkouts only" : "") +
      "</p>" +
      render(custom)
    : "";
  return (
    top +
    message +
    controls +
    (enabled.length ? render(enabled) : "") +
    extra +
    '<div class="row key">' +
    (labels.project
      ? link(
          escapeText(labels.project) +
            (connectionsPage ? " · Client access" : " · Capture"),
          connectionsPage ? "2" : "5",
        )
      : link("Saved tasks", "1")) +
    (connectionsPage
      ? "<small>Past events don’t confirm a live connection.</small>"
      : link("Lessons", "6")) +
    "</div>"
  );
}
