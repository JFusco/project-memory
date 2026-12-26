const post = (action, fields = {}) =>
  window.webkit.messageHandlers.dashboard.postMessage({ action, ...fields });
let labels = {},
  epoch = 0,
  generation,
  page = 0,
  snapshot = {};
const side = $("side"),
  screenRoot = $("screen");
document.querySelector(".brand").innerHTML =
  ico("mark") + "<b>Project Memory</b>";
$("primary").innerHTML = [0, 4, 6]
  .map((i) => btn(ico(screens[i][1]) + screens[i][0], i, "nav-item"))
  .join("");
side.innerHTML = [5, 1, 2]
  .map((i) => btn(ico(screens[i][1]) + screens[i][0], i, "nav-item"))
  .join("");
$("draft-inbox").innerHTML = ico("monitor") + "Desktop drafts";
$("source-settings").innerHTML = ico("shield") + "Lesson sources";
function picker() {
  $("picker").innerHTML = labels.project
    ? ico("folder") +
      "<span>" +
      escapeText(labels.project) +
      "</span>" +
      ico("down")
    : ico("folder") + "<span>Open other folder…</span>";
  if (labels.project) $("picker").setAttribute("aria-expanded", "false");
  else $("picker").removeAttribute("aria-expanded");
  $("projects").innerHTML =
    btn(labels.project ? "Change project" : "Choose project", "project", "") +
    (labels.project
      ? btn("Project settings", "3", "") + btn("Close project", "close", "")
      : "");
}
function menu(open) {
  $("projects").hidden = !open;
  if (labels.project) $("picker").setAttribute("aria-expanded", String(open));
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
    reports: page === 6 && snapshot.lessonView?.kind === "reports",
  };
  const global = page === 0 || page === 4;
  const inbox = page === 6 && !route.reports;
  $("rail").hidden = false;
  $("lesson-directory").hidden = false;
  showLessonTotals(inbox);
  if (!inbox) directoryLoaded = false;
  $("workspace").setAttribute("data-layout", global ? "overview" : "detail");
  $("primary")
    .querySelectorAll("button")
    .forEach((b) => {
      const current =
        Number(b.dataset.action) ===
        (inbox
          ? 6
          : page === 4 || page === 2 || snapshot.aggregate?.origin === 4
            ? 4
            : 0);
      if (current)
        b.setAttribute("aria-current", global || inbox ? "page" : "location");
      else b.removeAttribute("aria-current");
    });
  side.querySelectorAll("button").forEach((b) => {
    const owner = snapshot.lessonView?.kind === "reports" ? 1 : page;
    const current = owner === Number(b.dataset.action);
    b.classList.toggle("on", current);
    if (current) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  stopMotion();
  return { route };
}
// Client cards and Back replace the sheet synchronously, without a bridge read.
function clientTransition() {
  const fromList = $("client-search");
  return begin("client", fromList ? (clientReturn ? "card" : "list") : "apps");
}
function render(html, move = false, change = clientTransition()) {
  const { route } = change;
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
  showMotion(screenRoot.firstElementChild);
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
  snapshot =
    page === 6
      ? { lessonView: snapshot.lessonView, failed: true }
      : { failed: true };
  if (page === 7) page = 0;
  $("workspace").removeAttribute("data-desktop-section");
  $("privacy").textContent = "Read stopped";
  const reports = snapshot.lessonView?.kind === "reports";
  const notice =
    page === 6 &&
    !reports &&
    (confirmedLessonOutcome(outcome) ||
      ["uncertain", "needs-recovery"].includes(outcome))
      ? `<p id="lesson-outcome" role="status" tabindex="-1">${lessonOutcomes[outcome]}</p>`
      : "";
  render(
    heading(
      reports ? "Task reports" : screens[page][0],
      "",
      reports ? link("Saved tasks", "1") : "",
    ) +
      notice +
      panel(
        "Couldn’t load this view",
        page === 6 && !reports
          ? btn("Open Desktop drafts", "lesson-unassigned")
          : "",
        issue(error),
      ),
    !notice,
    begin("error"),
  );
  if (notice)
    screenRoot.querySelector("#lesson-outcome")?.focus({ preventScroll: true });
}
async function visit(action, where = page, index, lessonTarget, aggregate) {
  // Back and Forward already perform a fresh read. Let that read restore
  // its position and direction even if Refresh is pressed in the meantime.
  if (action === "refresh" && restoring) return;
  if (restoring && restoring.epoch !== epoch + 1) {
    restoring.from.push(restoring.target);
    restoring.to?.pop();
    restoring = undefined;
  }
  if (!restoring) rememberPosition();
  if (where === 7 && !aggregate) {
    if (action === "refresh") where = snapshot.aggregate.origin;
    else aggregate = snapshot.aggregate;
  }
  menu(false);
  $("trail").innerHTML = "";
  const fromLessons = page === 6 && snapshot.lessonView?.kind !== "reports";
  const was = page,
    oldLabels = labels;
  const id = ++epoch,
    previous = snapshot;
  if (!$("loading").hidden) $("privacy").textContent = "Read only";
  stopLoading();
  const clientView =
    action === "project" &&
    [2, 4].includes(page) &&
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
  const priorView = action === "close" ? undefined : previous.lessonView;
  snapshot = where === 6 ? { lessonView: lessonTarget ?? priorView } : {};
  if (where !== 5 || page !== 5 || action === "close") activity = initial();
  if (restoring?.state.activity) activity = { ...restoring.state.activity };
  if (action === "refresh") activity = { ...initial(), tab: activity.tab };
  page = where;
  if (where === 7) snapshot.aggregate = aggregate;
  const selected =
    where === 6 && lessonTarget && !lessonTarget.outcome
      ? "lesson-" + lessonTarget.kind
      : where === 5
        ? "pane-" + activity.tab
        : null;
  const tab =
    selected &&
    was === where &&
    action === "view" &&
    screenRoot.querySelector('.segments [data-action="' + selected + '"]');
  let change = begin(action, index === undefined ? "list" : action, index);
  let panel, cancelledClient;
  if (tab) panel = startPane(tab);
  else screenRoot.replaceChildren();
  try {
    if (["view", "refresh", "task", "record"].includes(action))
      startLoading(id, change.route);
    const next = {};
    if (index === undefined) {
      const response = await post(action);
      if (epoch !== id) return;
      ({ labels, generation } = response);
      $("workspace").removeAttribute("data-desktop-section");
      if (
        panel &&
        ["project", "activity", "saved"].some(
          (key) => oldLabels[key] !== labels[key],
        )
      ) {
        panel = null;
        screenRoot.replaceChildren();
        change = begin(action);
      }
      if (!response.cancelled && !["view", "refresh"].includes(action))
        resetJourney();
      picker();
      if (response.cancelled && clientView) {
        cancelledClient = currentView?.state.client;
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
        if (page === 0 || page === 4 || page === 7) page = 3;
        else if (page !== 3) page = 6;
        snapshot = {};
        activity = initial();
        change = begin(action);
      }
      if (
        page === 6 &&
        !change.route.reports &&
        (!fromLessons || action === "refresh" || !directoryLoaded)
      ) {
        startLoading(id, change.route);
        await readDirectory(id);
        if (epoch !== id) return;
      }
      if (page === 0 || (page === 6 && !change.route.reports)) {
        if (response.remembered?.length) next.remembered = response.remembered;
        if (response.rememberedUnavailable) next.rememberedUnavailable = true;
      }
      if (page === 0 || page === 4) {
        startLoading(id, change.route);
        next.projects = await post(
          page === 0 ? "projectTotals" : "projectClients",
          { generation },
        );
        if (epoch !== id) return;
        next.asOf = Date.now();
        showDirectory(next.projects);
      } else if (page === 7) {
        next.aggregate = aggregate;
      } else if (labels.project && page !== 3) {
        if (action !== "close") startLoading(id, change.route);
        const reads = page === 5 ? requests() : {};
        if (page === 6) {
          next.lessonView = lessonTarget ?? {
            kind: snapshot.lessonView?.kind ?? "pending",
            page: 0,
          };
          reads.lessons = lessonRead(next.lessonView);
        }
        if (page === 1) reads.catalog = query("catalog", "saved");
        if (page === 2) reads.permissions = query("permissions", "saved");
        if (page === 2)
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
    // The permissions read binds the revision after Refresh. Activity alone
    // cannot establish that the selected saved tasks folder was readable.
    if (
      page === 2 &&
      !next.permissions?.state &&
      Array.isArray(next.permissions?.value)
    )
      next.connectionDiagnostics = { state: "checking", epoch: id };
    snapshot = next;
    if (page === 6 && !change.route.reports)
      showLessonTotals(true, next.lessons);
    $("privacy").textContent =
      next.lessons?.value &&
      !next.lessons.state &&
      next.lessonView.kind !== "reports"
        ? "Review on Mac"
        : "Read only";
    if (panel) {
      updatePane(panel, next);
      if (next.remembered || next.rememberedUnavailable)
        refreshRemembered(next, id);
      showDesktopSection(id);
      if (returning) restoreRecord(returning, next.records);
      return;
    }
    const html =
      page === 7
        ? projectDetail(next.aggregate)
        : page === 0 || page === 4
          ? comparison(next, page === 4) +
            (page === 0 ? '<div id="remembered-list"></div>' : "")
          : page === 3
            ? setup()
            : !labels.project
              ? page === 6
                ? lessonWelcome(next.remembered?.length)
                : welcome(page)
              : page === 1
                ? tasks(next, index)
                : page === 5
                  ? dashboard(next)
                  : page === 6
                    ? lessons(next.lessons, next.lessonView)
                    : connections(next);
    const restoreTab = lessonTarget && next.lessonView?.kind !== "reports";
    render(html, epoch > 1 && !restoreTab, change);
    if (next.remembered || next.rememberedUnavailable)
      refreshRemembered(next, id);
    showDesktopSection(id);
    if (next.connectionDiagnostics) {
      stopLoading();
      await readConnections(next, id);
    }
    if (restoreTab && next.lessonView)
      restoreLesson(next.lessonView, next.lessons);
    if (returning) restoreRecord(returning, next.records);
  } catch {
    if (epoch === id) failed({ state: "unavailable" }, lessonTarget?.outcome);
  } finally {
    if (epoch === id) {
      stopLoading();
      if (cancelledClient) {
        currentView.epoch = epoch;
        breadcrumbs(cancelledClient);
      } else finishJourney(action);
    }
  }
}
document.addEventListener("click", (e) => {
  const b =
    e.target.closest("button[data-action]") ||
    e.target.closest("tr")?.querySelector(".project-link");
  if (!b) return;
  const a = b.dataset.action;
  if (a.startsWith("overview-")) return inspectProject(a, b);
  if (a === "draft-inbox") return openDraftInbox(b);
  if (
    [2, 4].includes(page) &&
    b.classList.contains("app-choice") &&
    appNames.has(a.slice(7))
  ) {
    clientReturn = { key: a.slice(7), top: screenRoot.parentElement.scrollTop };
  }
  if (a.startsWith("pair-")) return pairAction(b);
  if (a === "lesson-desktop") return toggleDesktop(b);
  if (a === "lesson-sources") return openSources(b);
  if (a === "lesson-reports" && page === 1)
    return visit("view", 6, undefined, { kind: "reports", page: 0 });
  if (a.startsWith("lesson-")) return lessonAction(b);
  if (page === 4 && (a === "by-client" || a === "by-project")) {
    rememberPosition();
    byClient = a === "by-client";
    render(comparison(snapshot, true), false, begin("group"));
    finishJourney("group");
    screenRoot.querySelector('[data-action="' + a + '"]')?.focus();
    return;
  }
  if (a === "5" && b.classList.contains("crumb")) activity = initial();
  if (
    a === "6" &&
    (snapshot.lessonView?.kind === "reports" || b.classList.contains("crumb"))
  )
    visit("view", 6, undefined, { kind: "pending", page: 0 });
  else if (["0", "1", "2", "3", "4", "5", "6"].includes(a))
    visit("view", Number(a));
  else if (a.startsWith("task-")) visit("task", page, Number(a.slice(5)));
  else if ([2, 4].includes(page) && clientAction(a)) return;
  else if (page === 5 && changeFilter(a) !== false) return;
  else visit(a, a === "close" ? 6 : page);
});
visit("view");
