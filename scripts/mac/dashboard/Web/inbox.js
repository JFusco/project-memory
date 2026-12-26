function inboxSource({ agents, sameRevision }) {
  const clients = agents.map((agent) =>
    agent === "codex"
      ? "Codex CLI"
      : agent === "grok"
        ? "Grok CLI (source unverified)"
        : Object.hasOwn(lessonClients, agent)
          ? lessonClients[agent]
          : "Unknown client",
  );
  let revision = "Commit unknown";
  if (sameRevision !== null)
    revision = sameRevision ? "Same commit" : "Different commit";
  return escapeText(clients.join(", ")) + " · " + revision;
}

function problemPreview(problem) {
  const sentence = problem.split(/(?<=[.!?])\s+/u, 1)[0];
  const letters = Array.from(sentence);
  return letters.length > 140
    ? letters.slice(0, 139).join("").trimEnd() + "…"
    : sentence;
}

function inboxPreview(item) {
  const { operation, symptom, agents, sameRevision } = item;
  const problem = problemPreview(item.problem);
  const blocked = item.blocked !== false;
  return { operation, symptom, problem, agents, sameRevision, blocked };
}

function inboxCard(item, index, pending) {
  const { operation, symptom, problem } = item;
  const blocked = item.blocked !== false;
  const warning = blocked
    ? `<br><span class="warn" id="lesson-hold-${index}">A matching copy is withheld. You can review this suggestion when the copy becomes available or is cleared after expiry.</span>`
    : "";
  const name =
    /^(import|export|query|build|test|render|configure|deploy)$/.test(operation)
      ? lessonLabel(operation)
      : "Other operation";
  const detail =
    /^(incomplete-result|duplicate-result|unexpected-value|invalid-format|missing-dependency|timeout)$/.test(
      symptom,
    )
      ? lessonLabel(symptom)
      : "Other symptom";
  return `<article class="lesson-card inbox-card panel block" data-topic="${name}" aria-labelledby="lesson-heading-${index}">
    <div class="inbox-heading"><h2 id="lesson-heading-${index}">${name} · ${detail}</h2>
    <span class="inbox-flag">${pending ? "Unverified" : "Open to check"}</span></div>
    <p class="inbox-summary" id="lesson-summary-${index}"><bdi>${escapeText(problemPreview(problem))}</bdi></p>
    <p class="inbox-byline">${pending ? inboxSource(item) : "Saved privately"}${warning}</p>
    <button class="btn${pending && !blocked ? " main" : ""}" ${blocked ? "disabled " : ""}data-action="lesson-open-${index}" aria-describedby="lesson-heading-${index} lesson-summary-${index}${blocked ? " lesson-hold-" + index : ""}">${pending ? "Review" : "View saved lesson"}</button>
  </article>`;
}

function inboxBody(result, { kind, page, outcome }) {
  const folderIssues = {
    missing: "Choose a saved tasks folder",
    unsupported: "Lesson inbox unsupported",
    "wrong-project": "Saved folder belongs to another project",
  };
  if (Object.hasOwn(folderIssues, result.state))
    return panel(
      folderIssues[result.state],
      result.state === "missing"
        ? btn("Choose saved tasks folder…", "saved")
        : btn("Setup", "3"),
      "<p>Choose a saved tasks folder that supports private lessons for this project.</p>",
    );
  if (result.state === "learning-off")
    return panel(
      "Learning is off",
      "",
      "<p>This project has no active learning permission in the selected folder.</p>",
    );
  if (result.state === "no-inbox")
    return panel(
      "No lesson inbox yet for this project",
      "",
      "<p>Learning is on. Project Memory creates the inbox when it accepts the first suggestion from an authorized client.</p>",
    );
  if (result.state === "needs-recovery") {
    const confirmed = confirmedLessonOutcome(outcome);
    const lead = confirmed ? "" : "The result of the last change is unknown. ";
    const status = confirmed
      ? ""
      : ' id="lesson-outcome" role="status" tabindex="-1"';
    return panel(
      "Saved tasks folder needs recovery",
      "",
      `<p${status} class="lesson-recovery">${lead}Preserve the folder and its journal. Follow “If a store is unavailable” in the Project Memory README to recover this folder. Then refresh and check For review and Saved before making another decision.</p>`,
    );
  }
  if (result.state || !result.value)
    return panel(
      "Lessons unavailable",
      "",
      issue(Object.hasOwn(reasons, result.state) ? result : null),
    );
  const { items, full, withheld, more } = result.value;
  const pending = kind === "pending";
  const warning = full
    ? '<p class="lesson-withheld" role="status">The project inbox is full. Drafts and dismissals across all checkouts count toward the limit. New suggestions must wait for space.</p>'
    : "";
  const cleanup = pending
    ? ""
    : " Only turning off learning can remove withheld saves. That clears all drafts and saved lessons across this project’s checkouts.";
  const hidden =
    Number.isSafeInteger(withheld) && withheld > 0
      ? `<p class="lesson-withheld" role="status">${withheld} ${withheld === 1 ? "item" : "items"} withheld for safety.${cleanup}</p>`
      : "";
  const paging =
    page > 0 || more
      ? `<div class="lesson-paging" role="group" aria-label="Lesson pages">
    ${page > 0 ? btn("Previous", "lesson-prev") : ""}
    <span>Page ${page + 1}</span>
    ${more ? btn("Next", "lesson-next") : ""}
  </div>`
      : "";
  const prefix = warning + hidden + paging;
  const cards = items.map((item, i) => inboxCard(item, i, pending));
  if (cards.length) return prefix + cards.join("");
  if (hidden || more || page > 0) {
    const hint = paging ? "<p>Try another page.</p>" : "";
    return prefix + panel("No visible lessons on this page", "", hint);
  }
  const title = pending
    ? "No suggestions for review in this checkout"
    : "No saved lessons";
  const text = pending
    ? "This list is for the selected project. Desktop drafts appear separately."
    : "Lessons you save from For review will appear here.";
  return (
    warning +
    panel(
      title,
      pending ? btn("Check client access", "2") : "",
      `<p>${text}</p>`,
    )
  );
}

// Both lists page visible groups. Withheld counts span the whole checkout.
function previousLessonPage(view, result) {
  const data = result?.value;
  return (
    view.page > 0 &&
    !view.position?.previous &&
    ["saved", "dismissed", "forgotten"].includes(view.outcome) &&
    !result?.state &&
    data?.items.length === 0 &&
    !data.more
  );
}

function lessonHeader() {
  return (
    '<div class="row lesson-header"><h1 tabindex="-1">Lessons</h1>' +
    '<button id="desktop-drafts" class="btn" data-action="lesson-desktop" aria-pressed="false">' +
    ico("monitor") +
    "Desktop draft preview</button>" +
    '</div><div id="remembered-list"></div>'
  );
}

function lessonWelcome(remembered) {
  if (remembered) return lessonHeader();
  return (
    lessonHeader() +
    '<div class="lesson-welcome">' +
    ico("book") +
    "<h2>Open a project’s lessons</h2><p>Capture activity and lessons are separate. Choose a Git folder and its saved tasks folder, then select Remember for counts. Unassigned Codex Desktop suggestions appear in Desktop drafts.</p>" +
    btn("Choose project folder…", "project", "btn main") +
    "</div>"
  );
}

function pageCount(result) {
  return result?.value && !result.state
    ? result.value.items.length + " on this page"
    : "";
}

function lessons(result, view) {
  const { kind } = view;
  const folder = sourceLabel("saved", "Saved tasks");
  const tag = result.treeLabel ? " · " + escapeText(result.treeLabel) : "";
  const project = `Checkout · <bdi>${escapeText(labels.project)}</bdi>`;
  if (kind === "reports")
    return (
      title(
        `<span class="lesson-checkout">${project}${tag}</span>`,
        "Task reports",
        lessonViews.reports[1],
        link("Saved tasks", "1"),
      ) +
      `<div class="lesson-source">${ico("folder")}<span>${folder}</span><span>${lessonViews.reports[2]}</span></div>` +
      lessonReports(result)
    );
  const checkout =
    "<bdi>" +
    escapeText(labels.project) +
    '</bdi><span id="tree-label">' +
    tag +
    "</span>";
  return (
    lessonHeader() +
    '<div class="row lesson-current"><div><div class="eyebrow">Open checkout</div><h2 class="lesson-checkout">' +
    checkout +
    "</h2>" +
    (labels.saved
      ? '<div class="inbox-folder">' +
        ico("folder") +
        "<span>" +
        folder +
        "</span></div>"
      : "") +
    "</div>" +
    (labels.saved ? btn("Remember for counts…", "pair-remember") : "") +
    btn(ico("folder") + "Change project", "project") +
    "</div>" +
    '<p id="pair-status" role="status"></p><div class="lesson-tools">' +
    segments(
      "lesson",
      "Lesson views",
      { pending: lessonViews.pending[0], saved: lessonViews.saved[0] },
      kind,
      "lesson-switch",
    ) +
    `<span id="page-count" role="status">${pageCount(result)}</span></div>
      <div id="lesson-panel" role="tabpanel" aria-labelledby="lesson-tab-${kind}" tabindex="0">` +
    lessonPane(result, view) +
    '</div><p id="retention">' +
    lessonViews[kind][2] +
    "</p>"
  );
}

function lessonPane(result, view) {
  const { kind, outcome } = view;
  let message = Object.hasOwn(lessonOutcomes, outcome)
    ? lessonOutcomes[outcome]
    : outcome
      ? lessonOutcomes.uncertain
      : "";
  if (result.interrupted === true && !confirmedLessonOutcome(outcome)) {
    const reason = ["stale", "blocked"].includes(outcome) ? message + " " : "";
    message =
      reason +
      "An earlier review ended before confirmation. Check For review and Saved in the original checkout before deciding again.";
  }
  const notice =
    message &&
    (result.state !== "needs-recovery" || confirmedLessonOutcome(outcome))
      ? `<p id="lesson-outcome" role="status" tabindex="-1">${message}</p>`
      : "";
  return notice + inboxBody(result, view);
}
