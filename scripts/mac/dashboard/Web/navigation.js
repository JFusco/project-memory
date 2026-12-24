const post = (action, fields = {}) =>
  window.webkit.messageHandlers.dashboard.postMessage({ action, ...fields });
let labels = {},
  epoch = 0,
  generation,
  page = 0,
  snapshot = {};
const side = $("side"),
  screenRoot = $("screen");
document.querySelector(".brand").innerHTML = ico("mark") + "<b>Memory</b>";
side.innerHTML = [0, 1, 5, 6, 2, 4, 3]
  .map((i) => btn(ico(screens[i][1]) + screens[i][0], i, "nav-item"))
  .join("");
function picker() {
  $("picker").innerHTML =
    ico("folder") +
    "<span>" +
    escapeText(labels.project || "Projects") +
    "</span>" +
    ico("down");
  $("projects").innerHTML =
    btn(labels.project ? "Change project" : "Choose project", "project", "") +
    (labels.project ? btn("Close project", "close", "") : "");
  $("close").hidden = !labels.project;
}
function menu(open) {
  $("projects").hidden = !open;
  $("picker").setAttribute("aria-expanded", String(open));
  if (open) $("projects").firstElementChild.focus();
}
$("picker").onclick = () =>
  labels.project ? menu($("projects").hidden) : visit("project");
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".selector")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("projects").hidden) {
    menu(false);
    $("picker").focus();
  }
});
let clientReturn, timelineReturn;
function begin(action, kind = "list", index) {
  const route = {
    action,
    page,
    kind,
    index,
    tab: page === 5 ? activity.tab : 0,
  };
  side.querySelectorAll("button").forEach((b) => {
    const current = page === Number(b.dataset.action);
    b.classList.toggle("on", current);
    if (current) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  return { route, before: takePosition(route) };
}
// Client cards and Back replace the sheet synchronously, without a bridge read.
function clientTransition() {
  const fromList = $("client-search");
  return begin("client", fromList ? (clientReturn ? "card" : "list") : "apps");
}
function render(html, move = false, change = clientTransition()) {
  const { route, before } = change;
  screenRoot.innerHTML = '<div class="sheet">' + html + "</div>";
  const scroll = screenRoot.parentElement;
  scroll.scrollTop = 0;
  if (route.action === "client") {
    if (screenRoot.querySelector('[data-action="client-back"]'))
      route.kind = "card";
    else {
      const field = $("client-search"),
        prior = clientReturn;
      clientReturn = undefined;
      route.kind = field ? "apps" : "list";
      if (field && prior) {
        Promise.resolve().then(() => {
          if ($("client-search") !== field) return;
          const choice = screenRoot.querySelector(
            '[data-action="client-' + prior.key + '"]',
          );
          if (choice && !choice.hidden) scroll.scrollTop = prior.top;
        });
      }
    }
  }
  showMotion(before, route);
  if (move) screenRoot.querySelector("h1")?.focus({ preventScroll: true });
}
function restoreRecord(prior, records) {
  const i = records?.value?.items.findIndex((row) => row.id === prior.id);
  if (i == null || i < 0) return;
  screenRoot.parentElement.scrollTop = prior.top;
  screenRoot
    .querySelector('[data-action="record-' + i + '"]')
    ?.focus({ preventScroll: true });
}
async function query(action, key, extra = {}) {
  if (!labels[key]) return { state: "missing" };
  try {
    return await post(action, { generation, ...extra });
  } catch {
    return { state: "unavailable" };
  }
}
function failed(error, outcome) {
  stopMotion();
  clientReturn = timelineReturn = undefined;
  snapshot = page === 6 ? { lessonView: snapshot.lessonView, failed: true } : {};
  $("privacy").textContent = "Read stopped";
  const notice =
    page === 6 &&
    (confirmedLessonOutcome(outcome) ||
      ["uncertain", "needs-recovery"].includes(outcome))
      ? `<p id="lesson-outcome" role="status" tabindex="-1">${lessonOutcomes[outcome]}</p>`
      : "";
  render(
    heading(screens[page][0], "", btn("Setup", "3")) +
      notice +
      panel(
        "Couldn’t load this view",
        page === 6 ? btn("Unassigned", "lesson-unassigned") : "",
        issue(error),
      ),
    !notice,
    begin("error"),
  );
  if (notice)
    screenRoot.querySelector("#lesson-outcome")?.focus({ preventScroll: true });
}
async function visit(action, where = page, index, lessonTarget) {
  menu(false);
  if (page === 6 && openingEpoch === epoch)
    document.querySelector('[data-action="theme"]').disabled = false;
  const id = ++epoch,
    previous = snapshot;
  if (!$("loading").hidden) $("privacy").textContent = "Read only";
  stopLoading();
  const clientView =
    action === "project" &&
    page === 2 &&
    screenRoot.querySelector('[data-action="client-done"]')
      ? screenRoot.firstElementChild
      : null;
  const scrollTop = screenRoot.parentElement.scrollTop;
  if (!clientView) clientReturn = undefined;
  const returning =
    action === "view" && where === 5 && activity.tab === 1 && previous.record
      ? timelineReturn
      : undefined;
  const row = action === "record" && previous.records?.value?.items[index];
  timelineReturn = row?.id ? { id: row.id, top: scrollTop } : undefined;
  snapshot =
    where === 6 ? { lessonView: lessonTarget ?? previous.lessonView } : {};
  if (where !== 5 || page !== 5 || action === "close") activity = initial();
  if (action === "refresh") activity = { ...initial(), tab: activity.tab };
  page = where;
  let change = begin(action, index === undefined ? "list" : action, index);
  screenRoot.replaceChildren();
  try {
    if (["view", "refresh", "task", "record"].includes(action))
      startLoading(id, change.route);
    const next = {};
    if (index === undefined) {
      const response = await post(action);
      if (epoch !== id) return;
      ({ labels, generation } = response);
      picker();
      if (response.cancelled && clientView) {
        snapshot = previous;
        screenRoot.replaceChildren(clientView);
        screenRoot.parentElement.scrollTop = scrollTop;
        $("privacy").textContent = "Read only";
        $("picker").focus();
        return;
      }
      clientReturn = undefined;
      if (response.cancelled) change.route.action = "cancelled";
      if (action === "project" && labels.project && !response.cancelled) {
        page = 3;
        activity = initial();
        change = begin(action);
      }
      if (labels.project && page !== 3) {
        if (action !== "close") startLoading(id, change.route);
        const reads = page === 5 ? requests() : {};
        if (page === 6) {
          next.lessonView = lessonTarget ?? {
            kind: previous.lessonView?.kind ?? "pending",
            page: 0,
          };
          reads.lessons = lessonRead(next.lessonView);
        }
        if (page === 0 || page === 1) reads.catalog = query("catalog", "saved");
        if ([0, 2, 4].includes(page))
          reads.permissions = query("permissions", "saved");
        if ([0, 2, 4].includes(page))
          reads.clientActivity = query("clientActivity", "activity");
        await Promise.all(
          Object.keys(reads).map(async (k) => {
            next[k] = await reads[k];
          }),
        );
      }
    } else if (action === "record") {
      next.explorer = previous.explorer;
      next.records = previous.records;
      next.record = await query("record", "activity", { index });
    } else {
      next.catalog = previous.catalog;
      next.detail = await query("handoff", "saved", { index });
    }
    if (epoch !== id) return;
    const changed = Object.values(next).find(
      (r) => r.state === "checkout-changed",
    );
    if (changed || (next.detail && !next.detail.value))
      return failed(changed || next.detail, lessonTarget?.outcome);
    if (
      lessonTarget &&
      next.lessonView &&
      previousLessonPage(lessonTarget, next.lessons)
    ) {
      return visit("view", 6, undefined, {
        ...lessonTarget,
        page: lessonTarget.page - 1,
        position: { index: 19, previous: true },
      });
    }
    snapshot = next;
    $("privacy").textContent =
      next.lessons?.value &&
      !next.lessons.state &&
      next.lessonView.kind !== "reports"
        ? "Review on Mac"
        : "Read only";
    const html =
      page === 3
        ? setup()
        : !labels.project
          ? welcome(page)
          : page === 0
            ? overview(next)
            : page === 1
              ? tasks(next, index)
              : page === 5
                ? dashboard(next)
                : page === 6
                  ? lessons(next.lessons, next.lessonView)
                  : connections(next, page === 4);
    const restoreTab =
      lessonTarget ||
      (action === "refresh" && next.lessonView?.kind === "reports");
    render(html, epoch > 1 && !restoreTab, change);
    if (restoreTab && next.lessonView)
      restoreLesson(next.lessonView, next.lessons);
    if (returning) restoreRecord(returning, next.records);
  } catch {
    if (epoch === id) failed({ state: "unavailable" }, lessonTarget?.outcome);
  } finally {
    if (epoch === id) stopLoading();
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;
  const a = b.dataset.action;
  if (
    page === 2 &&
    b.classList.contains("app-choice") &&
    appNames.has(a.slice(7))
  ) {
    clientReturn = { key: a.slice(7), top: screenRoot.parentElement.scrollTop };
  }
  if (a.startsWith("lesson-")) return lessonAction(b);
  if (a === "theme") {
    if (b.disabled) return;
    b.textContent = document.body.classList.toggle("light")
      ? "Dark mode"
      : "Light mode";
  } else if (/^\d+$/.test(a)) visit("view", Number(a));
  else if (a.startsWith("task-")) visit("task", page, Number(a.slice(5)));
  else if (page === 2 && clientAction(a)) return;
  else if (page === 5 && changeFilter(a) !== false) return;
  else visit(a, a === "close" ? 0 : page);
});
visit("view");
