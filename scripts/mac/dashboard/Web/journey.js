// Window-local destinations only. Never keep a rendered page, a writer
// offer, a task index, a record index or lesson contents in history.
const pastViews = [],
  futureViews = [];
let currentView,
  restoring,
  navigationRevision = 0;
// Keep sideways scrolling local to a wide table until it reaches the edge.
function panRoom(table) {
  if (!table) return [false, false];
  const end = table.scrollWidth - table.clientWidth;
  return [table.scrollLeft > 0.5, table.scrollLeft < end - 0.5];
}
let pan = [false, false];
function updatePan() {
  if (!window.webkit.messageHandlers.journey) return;
  const next = panRoom(document.querySelector(".comparison:hover"));
  if (next[0] === pan[0] && next[1] === pan[1]) return;
  pan = next;
  navigationState();
}
document.addEventListener("pointerover", updatePan);
document.addEventListener("scroll", updatePan, true);
function navigationState() {
  const handler = window.webkit.messageHandlers.journey;
  if (!handler) return;
  handler.postMessage([
    ++navigationRevision,
    pastViews.length > 0,
    futureViews.length > 0,
    ...pan,
  ]);
}
function resetJourney() {
  currentView = undefined;
  pastViews.length = futureViews.length = 0;
  restoring = undefined;
  navigationState();
}
function rememberPosition() {
  if (!currentView || currentView.epoch !== epoch) return;
  if ($("client-search")) currentView.clientSearch = $("client-search").value;
  currentView.top = screenRoot.parentElement.scrollTop;
  currentView.search = $("directory-filter")?.value || "";
  currentView.rail = $("lesson-directory").querySelector("ul")?.scrollTop || 0;
  currentView.left = screenRoot.querySelector(".comparison")?.scrollLeft || 0;
}
function destination() {
  const lesson = snapshot.lessonView;
  const state = {
    page,
    byClient: (page === 4 || snapshot.aggregate?.origin === 4) && byClient,
    detail: snapshot.aggregate,
    privateDetail: !!(snapshot.detail || snapshot.record),
  };
  if (lesson) state.lessons = { kind: lesson.kind, page: lesson.page };
  if (page === 5) state.activity = { ...activity };
  return state;
}
function breadcrumbs(client) {
  const trail = $("trail");
  const path = [];
  const add = (name, action) =>
    path.push(btn(escapeText(name), action, "crumb"));
  let active = screens[page][0];
  if (client) {
    add(screens[page][0], String(page));
    if (client !== "list") add("Add client", "add-client");
    active = appNames.get(client) || "Add client";
  } else if (page === 7 && snapshot.aggregate) {
    const { origin, item } = snapshot.aggregate;
    add(screens[origin][0], String(origin));
    if (origin === 4) add(byClient ? "By client" : "By project", "4");
    active = item.name;
  } else if (page === 4) {
    add("Connections", "4");
    active = byClient ? "By client" : "By project";
  } else if (page !== 0) {
    if (labels.project) {
      add("Projects", "0");
      if (page !== 3) add(labels.project, "3");
      else active = labels.project + " · Settings";
    }
    if (snapshot.lessonView?.kind === "reports") {
      add("Saved tasks", "1");
      active = "Task reports";
    } else if (snapshot.detail) {
      add("Saved tasks", "1");
      active = "Task details";
    } else if (page === 5 && labels.project) {
      add("Capture", "5");
      active = panes[activity.tab];
    } else if (page === 6 && snapshot.lessonView) {
      add("Lessons", "6");
      active = lessonViews[snapshot.lessonView.kind][0];
    }
  }
  path.push('<span aria-current="page">' + escapeText(active) + "</span>");
  trail.innerHTML = path.join('<span aria-hidden="true">/</span>');
}
function finishJourney(action, client) {
  const next = destination();
  if (client) next.client = client;
  const key = JSON.stringify(next);
  if (
    currentView &&
    !restoring &&
    currentView.key !== key &&
    (action !== "refresh" || currentView.epoch !== epoch - 1)
  ) {
    // Keep the parent list, never replay a task or record index.
    if (!currentView.state.privateDetail) pastViews.push(currentView);
    if (pastViews.length > 32) pastViews.shift();
    futureViews.length = 0;
  }
  if (!restoring) {
    if (pastViews.at(-1)?.key === key) pastViews.pop();
    if (futureViews.at(-1)?.key === key) futureViews.pop();
  }
  currentView = { key, state: next, epoch };
  breadcrumbs(client);
  pan = panRoom(document.querySelector(".comparison:hover"));
  navigationState();
}
async function moveDashboard(forward, revision = navigationRevision) {
  const stack = forward ? futureViews : pastViews;
  if (
    revision !== navigationRevision ||
    restoring ||
    !stack.length ||
    screenRoot.hasAttribute("aria-busy") ||
    openingEpoch === epoch
  )
    return;
  rememberPosition();
  const target = stack.pop();
  const state = target.state;
  const opposite = currentView.state.privateDetail
    ? null
    : forward
      ? pastViews
      : futureViews;
  opposite?.push(currentView);
  restoring = { state, from: stack, to: opposite, target };
  restoring.epoch = epoch + 1;
  try {
    if (state.page === 4 || state.detail?.origin === 4)
      byClient = state.byClient;
    await visit("view", state.page, undefined, state.lessons, state.detail);
    if (restoring?.target !== target || page !== state.page) return;
    if (state.client && !snapshot.failed) {
      showApps(target.clientSearch || "");
      if (appNames.has(state.client)) showClient(state.client);
    }
    const search = $("directory-filter");
    if (search) {
      search.value = target.search || "";
      filterDirectory(search);
    }
    const list = $("lesson-directory").querySelector("ul");
    if (list) list.scrollTop = target.rail || 0;
    const table = screenRoot.querySelector(".comparison");
    if (table) table.scrollLeft = target.left || 0;
    screenRoot.parentElement.scrollTop = target.top || 0;
  } finally {
    if (restoring?.target === target) restoring = undefined;
  }
}
