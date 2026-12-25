const clients = new Map([
  ["claude", "Claude Code"],
  ["codex", "Codex CLI"],
  ["codex-desktop", "Codex Desktop"],
  ["cursor", "Cursor"],
  ["grok", "Grok CLI"],
  ["grok-build", "Grok Build"],
]);
function clientName(item) {
  return item.shared ? "Codex" : clients.get(item.agent) || "Other";
}

function clientTable(columns, rows) {
  return (
    "<table><thead><tr>" +
    columns.map((c) => '<th scope="col">' + c + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        ([name, ...cells]) =>
          '<tr><th scope="row">' +
          name +
          "</th><td>" +
          cells.join("</td><td>") +
          "</td></tr>",
      )
      .join("") +
    "</tbody></table>"
  );
}

function savedAccess(permissions) {
  const rows = Array.from(clients, ([agent, name]) => {
    const grant = permissions.value?.find((c) => c.agent === agent)?.approved;
    const text =
      grant == null
        ? "Unavailable"
        : grant === 0
          ? "No saved access"
          : grant + (grant === 1 ? " recipient" : " recipients");
    return [name, pill(text, grant ? "" : "dim")];
  });
  return clientTable(["Client", "Saved access"], rows);
}

// Activity combines the two Codex clients. Never attribute a shared time
// or count to an individual recipient in the permissions table.
function clientHealth(activity) {
  const rows = Array.from(clients)
    .filter(([id]) => id !== "codex-desktop")
    .map(([id, name]) => {
      const entry = activity.find((c) => c.agent === id);
      const latest = !entry
        ? "Unavailable"
        : entry.latest === null
          ? "No events recorded"
          : when(entry.latest);
      return [
        id === "codex" ? "Codex" : name,
        entry?.total ?? "—",
        entry?.skipped ?? "—",
        latest,
      ];
    });
  return (
    '<details id="client-health"><summary>Client health</summary>' +
    "<p>Events still on file and all skipped events. Codex Desktop and CLI share one activity total.</p>" +
    clientTable(["Client", "Events", "Skipped", "Last activity"], rows) +
    "</details>"
  );
}

function connections({ permissions, clientActivity, connectionDiagnostics }) {
  const missingSaved = permissions.state === "missing";
  const missingActivity = clientActivity.state === "missing";
  const missing =
    missingSaved && missingActivity
      ? "saved tasks and activity folders"
      : missingSaved
        ? "saved tasks folder"
        : missingActivity
          ? "activity folder"
          : "";
  const prompt = missing
    ? '<div class="row folder-prompt"><p>Choose the ' +
      missing +
      " to see the missing data.</p>" +
      link("Setup", "3") +
      "</div>"
    : "";
  const source = (label, key, title) => {
    const folder = distinctFolder(key, title);
    return folder ? "<span>" + label + " from " + folder + "</span>" : "";
  };
  const names =
    source("Saved access", "saved", "Saved tasks") +
    source("Last activity", "activity", "Activity");
  return (
    heading(
      "Client access",
      "Saved task access and lesson permissions are managed separately.",
      connectionActions(),
    ) +
    panel(
      "Clients",
      link("View activity", "5"),
      (names ? '<div class="sources">' + names + "</div>" : "") +
        prompt +
        (!permissions.value && !missingSaved ? issue(permissions) : "") +
        savedAccess(permissions) +
        (clientActivity.value
          ? clientHealth(clientActivity.value)
          : missingActivity
            ? ""
            : issue(clientActivity)) +
        note(
          "Past activity can’t confirm installation, a live connection or a saved lesson.",
        ),
    ) +
    panel(
      "Lesson connections",
      "",
      '<div id="lesson-connections" class="flow" aria-live="polite">' +
        connectionStatusBody(
          missingSaved ? permissions : connectionDiagnostics,
        ) +
        "</div>",
    )
  );
}
