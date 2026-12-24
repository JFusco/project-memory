function inboxSource({ agents, sameRevision }) {
  const clients = agents.map((agent) =>
    agent === "codex"
      ? "Codex CLI"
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
  return `<article class="lesson-card inbox-card panel block" aria-labelledby="lesson-heading-${index}">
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
      btn("Setup", "3"),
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
    ? "Check Unassigned for Desktop drafts on this Mac."
    : "Lessons you save from For review will appear here.";
  return warning + panel(title, "", `<p>${text}</p>`);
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

function lessons(result, view) {
  const { kind, outcome } = view;
  const checkout = `Checkout · <bdi>${escapeText(labels.project)}</bdi>`;
  const tag = result.treeLabel ? " · " + escapeText(result.treeLabel) : "";
  const [, hint, retention] = lessonViews[kind];
  const reports = kind === "reports";
  const folder = `${ico("folder")}<span>Saved tasks · ${sourceName("saved")}</span>`;
  const buttons = Object.entries(lessonViews)
    .map(
      ([key, [label]]) =>
        `<button role="tab" id="lesson-tab-${key}" data-action="lesson-${key}" aria-selected="${kind === key}" aria-controls="lesson-panel" tabindex="${kind === key ? 0 : -1}">${label}</button>`,
    )
    .join("");
  let message = Object.hasOwn(lessonOutcomes, outcome)
    ? lessonOutcomes[outcome]
    : outcome
      ? lessonOutcomes.uncertain
      : "";
  if (result.interrupted === true && !reports && !confirmedLessonOutcome(outcome)) {
    const reason = ["stale", "blocked"].includes(outcome) ? message + " " : "";
    message = reason + "An earlier review ended before confirmation. Check For review and Saved in the original checkout before deciding again.";
  }
  const notice =
    message &&
    (result.state !== "needs-recovery" || confirmedLessonOutcome(outcome))
      ? `<p id="lesson-outcome" role="status" tabindex="-1">${message}</p>`
      : "";
  return (
    title(
      `<span class="lesson-checkout">${checkout}${tag}</span>`,
      "Lessons",
      hint,
      reports ? btn("Setup", "3") : `<div class="inbox-folder">${folder}</div>`,
    ) +
    `<div class="lesson-tools"><div class="lesson-switch" role="tablist" aria-label="Lesson views">${buttons}</div>
    ${kind === "pending" ? btn("Unassigned", "lesson-unassigned") : ""}
    ${reports ? "" : `<span>${retention}</span>`}</div>
    <div id="lesson-panel" role="tabpanel" aria-labelledby="lesson-tab-${kind}" tabindex="0">` +
    (reports
      ? `<div class="lesson-source">${folder}<span>${retention}</span></div>`
      : "") +
    notice +
    (reports ? lessonReports(result) : inboxBody(result, view)) +
    "</div>"
  );
}
