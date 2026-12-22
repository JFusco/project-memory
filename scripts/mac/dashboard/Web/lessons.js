const lessonEvidence = {
  reported: ["Reported", "dim"],
  verified: ["Independently verified", ""],
  disputed: ["Disputed", "warn"],
  unavailable: ["Check unavailable", "warn"],
};
const lessonClients = {
  codex: "Codex (Desktop or CLI)",
  "codex-desktop": "Codex Desktop",
  claude: "Claude Code",
  cursor: "Cursor",
  grok: "Grok CLI",
  "grok-build": "Grok Build",
  unknown: "Unknown client",
};
const lessonLabel = (code) =>
  escapeText(code[0].toUpperCase() + code.slice(1).replaceAll("-", " "));

function lessonCard(item) {
  const {
    operation,
    symptom,
    agent,
    created,
    evidence,
    sameRevision,
    checked,
    approvals,
  } = item;
  const revision =
    sameRevision === null
      ? "Unknown commit"
      : sameRevision
        ? "Same commit"
        : "Different commit";
  const fields = [
    ["Problem", item.failed],
    ["Fix tried", item.resolution],
    ["Reported check", item.reportedCheck],
  ];
  const check =
    checked !== null
      ? "Independent check " + when(checked)
      : evidence === "reported"
        ? "No independent check recorded"
        : "Check time unavailable";
  return `<article class="lesson-card panel block">
    <div class="row"><h2>${lessonLabel(operation)} · ${lessonLabel(symptom)}</h2>
    ${pill(...lessonEvidence[evidence])}</div>
    <p>${escapeText(lessonClients[agent])} · ${when(created)}</p>
    <dl>${fields.map(([name, value]) => `<dt>${name}</dt><dd>${escapeText(value)}</dd>`).join("")}</dl>
    <div class="lesson-meta"><span>${check}</span><span>${revision}</span>
    <span>Approval records currently retained · ${approvals}</span></div>
  </article>`;
}

function lessonResults(items, operation = "", evidence = "") {
  const visible = items.filter(
    (item) =>
      (!operation || item.operation === operation) &&
      (!evidence || item.evidence === evidence),
  );
  return (
    `<p class="lesson-count" role="status">${visible.length} of ${items.length} visible</p>` +
    (visible.length
      ? visible.map(lessonCard).join("")
      : panel(
          "No matching reports",
          "",
          "<p>Try another operation or evidence filter.</p>",
        ))
  );
}

function lessonSelect(id, label, all, entries) {
  const options = entries
    .map(
      ([value, name]) =>
        `<option value="${escapeText(value)}">${name}</option>`,
    )
    .join("");
  return `<label>${label}<select id="lesson-${id}"><option value="">${all}</option>${options}</select></label>`;
}

function lessonBody(result) {
  if (result.state === "missing")
    return panel(
      "Choose a saved tasks folder",
      btn("Setup", "3"),
      "<p>Choose the folder used for this project’s reviewed saves.</p>",
    );
  if (result.state === "unsupported")
    return panel(
      "Private reports unsupported",
      btn("Setup", "3"),
      "<p>This saved folder doesn’t support private reports for this project. Check the selected folder in Setup.</p>",
    );
  if (!result.value)
    return panel("Private reports unavailable", "", issue(result));
  const { learning, withheld, items } = result.value;
  if (!learning)
    return panel(
      "Learning is off",
      "",
      "<p>This project has no active learning permission in the selected folder.</p>",
    );
  const warning = withheld
    ? `<p class="lesson-withheld" role="status">${withheld} ${withheld === 1 ? "report" : "reports"} withheld for safety.</p>`
    : "";
  if (!items.length)
    return withheld
      ? panel("No retained reports can be shown safely", "", warning)
      : panel(
          "No retained reports",
          "",
          "<p>No private reports were found for this checkout in the last 30 days.</p>",
        );
  const operations = [...new Set(items.map((item) => item.operation))].sort();
  return `${warning}${lessonPatterns(items)}<div class="lesson-filters">
    ${lessonSelect(
      "operation",
      "Operation",
      "All operations",
      operations.map((key) => [key, lessonLabel(key)]),
    )}
    ${lessonSelect(
      "evidence",
      "Evidence",
      "All evidence",
      Object.entries(lessonEvidence).map(([key, [name]]) => [key, name]),
    )}
    </div><div id="lesson-results">${lessonResults(items)}</div>
    <p class="lesson-limits">Independent verification does not grant permission to share. Approval counts exclude revoked or replaced approvals. A retained record may no longer apply.</p>`;
}

function lessons(result) {
  const checkout = `Checkout · <bdi>${escapeText(labels.project)}</bdi>`;
  const tag = result.treeLabel ? " · " + escapeText(result.treeLabel) : "";
  return (
    title(
      `<span class="lesson-checkout">${checkout}${tag}</span>`,
      "Private reports",
      "Problems, fixes and independent checks on this Mac",
      btn("Setup", "3"),
    ) +
    `<div class="lesson-source">${ico("folder")}<span>Saved tasks · ${sourceName("saved")}</span><span>Last 30 days</span></div>` +
    lessonBody(result) +
    '<details class="lesson-limits"><summary>Why can the counts differ?</summary><p>Activity counts client events. A saved task alone doesn’t create a report. Office guidance comes from team work. Publishing to Brain is separate.</p></details>'
  );
}

document.addEventListener("change", ({ target }) => {
  if (
    page !== 6 ||
    !["lesson-operation", "lesson-evidence"].includes(target.id)
  )
    return;
  const items = snapshot.lessons?.value?.items;
  const results = $("lesson-results");
  if (items && results && screenRoot.contains(target))
    results.innerHTML = lessonResults(
      items,
      $("lesson-operation").value,
      $("lesson-evidence").value,
    );
});
