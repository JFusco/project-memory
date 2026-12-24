const lessonViews = {
  pending: [
    "For review",
    "Open a suggestion to review the problem, fix and check.",
    "Drafts expire after 30 days",
  ],
  saved: [
    "Saved",
    "Open a private lesson to see the fix and how it was checked.",
    "Kept until forgotten or learning is turned off",
  ],
  reports: [
    "Reports",
    "Private reports and independent checks for this checkout",
    "Last 30 days",
  ],
};

const lessonOutcomes = {
  saved: "Lesson saved privately. Find it in Saved.",
  dismissed: "Matching suggestions in this checkout are hidden for 30 days.",
  forgotten: "Lesson forgotten. You may see the suggestion again.",
  cancelled: "Review cancelled.",
  blocked: "Review paused. A matching copy is withheld.",
  stale: "The list changed. Check the current lesson before trying again.",
  "invalid-edit":
    "The edited lesson couldn’t be saved. Review the text and try again.",
  busy: "The folder is busy. Check the list before trying again.",
  unavailable:
    "Review is unavailable. Check the selected folder in Project settings.",
  "wrong-project":
    "Choose this project’s saved tasks folder in Project settings.",
  unsupported: "This saved folder doesn’t support the lesson inbox.",
  "no-inbox": "This project has no lesson inbox yet.",
  "needs-recovery":
    "Result unknown. Recover the folder before checking the current lesson.",
  "learning-off": "Learning is off for this project.",
  "checkout-changed":
    "The checkout changed. Check the selected project before reviewing.",
  disabled: "Access is off for this project.",
  missing: "Choose the saved tasks folder in Project settings.",
  "local-only": "Choose a folder on a local disk, outside cloud storage.",
  incompatible: "This app can’t read this version of the data.",
  uncertain:
    "Result unknown. Refresh and check both For review and Saved before trying again.",
};

function confirmedLessonOutcome(outcome) {
  return ["saved", "dismissed", "forgotten"].includes(outcome);
}

async function lessonRead({ kind, page }) {
  if (kind === "reports") return query("lessons", "saved");
  const result = await query("lessonList", "saved", { kind, page });
  const failure = { state: "unavailable" };
  if (!result || typeof result !== "object") return failure;
  const keys = Reflect.ownKeys(result);
  if (keys.length === 1 && keys[0] === "state")
    return typeof result.state === "string" ? result : failure;
  const interrupted = result?.interrupted === true;
  if (
    !keys.includes("value") ||
    !keys.includes("treeLabel") ||
    (interrupted && !keys.includes("interrupted")) ||
    keys.length !== (interrupted ? 3 : 2) ||
    typeof result.treeLabel !== "string" ||
    !result.value
  )
    return failure;
  const { items, more, full, withheld } = result.value;
  return {
    treeLabel: result.treeLabel,
    interrupted,
    value: { items: items.map(inboxPreview), more, full, withheld },
  };
}

// Arrow keys move focus only. A tab change replaces the current list and
// cancels any native review, so it requires deliberate activation.
document.addEventListener("keydown", (event) => {
  const { key, target, altKey, metaKey, ctrlKey, isComposing } = event;
  if (altKey || metaKey || ctrlKey || isComposing) return;
  if (!target.matches?.(".segments [role=tab]") || !screenRoot.contains(target))
    return;
  if (key === "Enter" || key === " ") {
    event.preventDefault();
    if (!event.repeat) target.click();
    return;
  }
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(key)) return;
  const tabs = [...target.parentElement.querySelectorAll("[role=tab]")];
  const index = tabs.indexOf(target);
  if (index < 0) return;
  event.preventDefault();
  const next = {
    Home: 0,
    End: tabs.length - 1,
    ArrowRight: (index + 1) % tabs.length,
    ArrowLeft: (index + tabs.length - 1) % tabs.length,
  };
  tabs[next[key]].focus();
});

// One open per rendered list. Navigation invalidates its native offer even
// when the old panel has not yet replied.
let openingEpoch;

async function lessonAction(button) {
  if (page !== 6 || !screenRoot.contains(button) || button.disabled) return;
  const action = button.dataset.action.slice("lesson-".length);
  if (action === "unassigned") {
    if (openingEpoch === epoch) return;
    const current = epoch;
    openingEpoch = current;
    // The native pane owns all results, including empty and failed checks.
    const dark = !document.body.classList.contains("light");
    try {
      // A changed checkout retires the previous generation.
      const token = snapshot.failed
        ? (await post("view")).generation
        : generation;
      if (current === epoch && screenRoot.contains(button))
        await post("lessonUnassigned", { generation: token, dark });
    } catch {
      // Navigation can retire this request before the pane opens.
    } finally {
      if (openingEpoch === current) openingEpoch = undefined;
    }
    return;
  }
  const view = snapshot.lessonView;
  if (!view) return;
  const select = (kind, page) => visit("view", 6, undefined, { kind, page });
  if (action === "pending" || action === "saved") {
    if (action !== view.kind) return select(action, 0);
    return;
  }
  const result = snapshot.lessons?.value;
  if (view.kind === "reports" || snapshot.lessons?.state || !result) return;
  if (action === "next" && result.more) return select(view.kind, view.page + 1);
  if (action === "prev" && view.page > 0)
    return select(view.kind, view.page - 1);
  const match = /^open-(\d|1\d)$/.exec(action);
  if (!match || openingEpoch === epoch) return;
  const index = Number(match[1]);
  if (result.items[index]?.blocked !== false || button.disabled) return;
  const request = epoch;
  const top = screenRoot.parentElement.scrollTop;
  const position = { index, top, offset: button.offsetTop };
  openingEpoch = request;
  document.querySelector('[data-action="theme"]').disabled = true;
  button.disabled = true;
  button.textContent = "Opening…";
  let outcome = "uncertain";
  try {
    // Native code owns the choice, any edits, and the one-use offer.
    const dark = !document.body.classList.contains("light");
    const reply = await post("lessonOpen", { generation, index, dark });
    const state =
      reply && Object.getOwnPropertyDescriptor(reply, "state")?.value;
    if (
      typeof state === "string" &&
      Reflect.ownKeys(reply).length === 1 &&
      Object.hasOwn(lessonOutcomes, state) &&
      !(view.kind === "saved"
        ? ["saved", "dismissed", "invalid-edit", "blocked"].includes(state)
        : state === "forgotten")
    )
      outcome = state;
  } catch {
    // A lost reply never justifies replaying a decision.
  }
  if (epoch === request)
    return visit("view", 6, undefined, { ...view, outcome, position });
}

function restoreLesson(view, result) {
  const { outcome, position } = view;
  const items = result?.value?.items;
  if (
    !result?.state &&
    position &&
    items?.length &&
    ["cancelled", "saved", "dismissed", "forgotten", "blocked"].includes(
      outcome,
    )
  ) {
    const index = Math.min(position.index, items.length - 1);
    const neighbors = items
      .map((_, i) => i)
      .sort((a, b) => Math.abs(a - index) - Math.abs(b - index));
    for (const neighbor of neighbors) {
      const button = screenRoot.querySelector(
        `[data-action="lesson-open-${neighbor}"]`,
      );
      if (!button || button.disabled) continue;
      const scroll = screenRoot.parentElement;
      if (!position.previous && position.top > 0)
        scroll.scrollTop = position.top + button.offsetTop - position.offset;
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: "nearest" });
      return;
    }
  }
  const status =
    outcome || result?.interrupted
      ? screenRoot.querySelector("#lesson-outcome")
      : null;
  (
    status ?? screenRoot.querySelector(".lesson-switch [aria-selected=true]")
  )?.focus({
    preventScroll: true,
  });
}
