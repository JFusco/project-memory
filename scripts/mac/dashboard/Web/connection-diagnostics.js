// Only the signed reader can supply evidence for these four routes.
const diagnosticRoutes = ["claude", "codex", "grok", "codex-desktop"];
const lessonApprovals = new Map([
  ["approved", "Approved"],
  ["unapproved", "Not approved"],
  ["renew", "Renew approval"],
  ["unknown", "Approval unknown"],
]);
const draftPresence = new Map([
  ["present", "Draft present"],
  ["none", "No pending draft"],
  ["unknown", "Draft status unknown"],
]);

function validConnection(entry, route) {
  return (
    entry?.route === route &&
    Object.keys(entry).length === 6 &&
    entry.registration === "unknown" &&
    entry.reachability === "unknown" &&
    lessonApprovals.has(entry.authority) &&
    ["unconfirmed", "unknown"].includes(entry.delivery) &&
    draftPresence.has(entry.pending)
  );
}

function connectionStep({ route, authority, pending }) {
  const desktop = route === "codex-desktop";
  if (authority === "renew")
    return desktop
      ? "Open Lesson Sources → Desktop drafts → Renew Desktop approval."
      : "Open Lesson Sources → Renew updated client, then restart the client.";
  if (authority === "unapproved")
    return desktop
      ? "Review Lesson Sources → Desktop drafts → Allow Desktop drafts."
      : "Review Lesson Sources → Allow suggestions.";
  if (authority === "unknown")
    return "Check Lesson Sources, then choose Refresh.";
  if (pending === "present")
    return desktop
      ? "Open Desktop drafts in the sidebar."
      : "Open Lessons → For review.";
  return desktop
    ? "After approval or renewal, reconnect Desktop and check for prepare_lesson. Only submitted fixes create drafts."
    : "Check the client’s tools for suggest_lesson.";
}

function connectionRow(entry) {
  const delivery =
    entry.delivery === "unconfirmed"
      ? "Delivery unconfirmed"
      : "Delivery unknown";
  return row(
    clients.get(entry.route),
    delivery +
      " · " +
      draftPresence.get(entry.pending) +
      "<br>" +
      connectionStep(entry),
    lessonApprovals.get(entry.authority),
    entry.authority === "renew"
      ? "warn"
      : entry.authority === "approved"
        ? ""
        : "dim",
  );
}

function connectionStatusBody(result) {
  if (result?.state === "missing")
    return "<p>Choose a saved tasks folder to check lesson connections.</p>";
  if (result?.state === "checking" && result.epoch === epoch)
    return "<p>Checking lesson connections…</p>";
  const rows = result?.value;
  if (
    !Array.isArray(rows) ||
    Object.keys(result).length !== 1 ||
    rows.length !== diagnosticRoutes.length ||
    !diagnosticRoutes.every((route, i) => validConnection(rows[i], route))
  )
    return (
      '<div class="line row"><p>Lesson connections unavailable.</p>' +
      btn("Refresh", "refresh") +
      "</div>"
    );
  return (
    '<div class="sources">Registration unknown · Reachability unknown</div>' +
    rows.map(connectionRow).join("") +
    row(
      "Claude Desktop",
      "Shared Claude settings can’t verify this app.",
      "Not qualified",
      "dim",
    ) +
    note(
      "If the tool is missing, check whether Project Memory is registered in that app. An installation check, sample or earlier draft can’t confirm delivery from this version. Don’t resend a suggestion.",
    )
  );
}

async function readConnections(next, id) {
  const result = await query("connectionDiagnostics", "saved");
  if (epoch !== id) return;
  next.connectionDiagnostics = result;
  // Add client can replace this panel without leaving the current project.
  const target = $("lesson-connections");
  if (target) target.innerHTML = connectionStatusBody(result);
}
