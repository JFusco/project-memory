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
function connections({ permissions, clientActivity }, health = false) {
  const names = Array.from(clients);
  const activity = clientActivity.value;
  function last(item) {
    if (!item) return "Unavailable";
    if (item.latest === null) return "No events recorded";
    return when(item.latest);
  }
  const columns = health
    ? ["Client", "Events", "Skipped", "Last activity"]
    : ["Client", "Saved access", "Last activity"];
  const cells = names
    .map(([id, display]) => {
      const codex = id === "codex" || id === "codex-desktop";
      if (health && id === "codex-desktop") return "";
      const entry = activity?.find((c) => c.agent === (codex ? "codex" : id));
      const access = permissions?.value?.find((c) => c.agent === id);
      const grant = access?.approved;
      const accessText =
        grant == null
          ? "Unavailable"
          : grant === 0
            ? "No saved access"
            : grant + (grant === 1 ? " recipient" : " recipients");
      const shared = codex && !health;
      const tail =
        shared && id === "codex-desktop"
          ? ""
          : "<td" +
            (shared ? ' rowspan="2"' : "") +
            ">" +
            last(entry) +
            (shared ? "<small>Codex · app unknown</small>" : "") +
            "</td>";
      const body = health
        ? "<td>" +
          (entry?.total ?? "—") +
          "</td><td>" +
          (entry?.skipped ?? "—") +
          "</td>"
        : "<td>" + pill(accessText, grant ? "" : "dim") + "</td>";
      return (
        '<tr><th scope="row">' +
        (health && codex ? "Codex" : display) +
        "</th>" +
        body +
        tail +
        "</tr>"
      );
    })
    .join("");
  const table =
    "<table><thead><tr>" +
    columns.map((c) => '<th scope="col">' + c + "</th>").join("") +
    "</tr></thead><tbody>" +
    cells +
    "</tbody></table>";
  return (
    heading(
      health ? "Client health" : "Connections",
      health
        ? "Events still on file and all skipped events for this project folder."
        : "Saved access and past activity for this project folder.",
      health
        ? btn("Setup", "3")
        : '<div class="app-actions">' +
            btn("Setup", "3") +
            btn("Add client", "add-client", "btn main") +
            "</div>",
    ) +
    panel(
      health ? "Activity" : "Clients",
      health ? link("Connections", "2") : link("Client health", "4"),
      '<div class="sources">' +
        ("<span>Saved access from " + sourceName("saved") + "</span>") +
        "<span>Last activity from " +
        sourceName("activity") +
        "</span></div>" +
        (!permissions.value && permissions.state !== "missing"
          ? issue(permissions)
          : "") +
        (!activity && clientActivity.state !== "missing"
          ? issue(clientActivity)
          : "") +
        (permissions.state === "missing" || clientActivity.state === "missing"
          ? "<p>Use Setup to choose a folder for any missing data.</p>"
          : "") +
        (health && permissions.value
          ? "<p>Clients with saved access · " +
            (permissions.value
              .filter((c) => c.approved)
              .map((c) => clientName(c))
              .join(", ") || "None") +
            "</p>"
          : "") +
        table,
    ) +
    note(
      "Past activity can’t confirm installation, a live connection or the last delivery. Codex events may come from Desktop or the CLI.",
    )
  );
}
