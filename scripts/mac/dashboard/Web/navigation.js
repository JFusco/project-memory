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
side.innerHTML = screens
  .map(([name, key], i) => btn(ico(key) + name, i, "nav-item"))
  .join("");
function picker() {
  $("picker").innerHTML =
    ico("folder") +
    "<span>" +
    escapeText(labels.project || "Choose project") +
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
  labels.project ? menu($("projects").hidden) : visit("project", 3);
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".selector")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("projects").hidden) {
    menu(false);
    $("picker").focus();
  }
});
function render(html, move = false) {
  const before = takePosition();
  side
    .querySelectorAll("button")
    .forEach((b, i) => b.classList.toggle("on", page === i));
  screenRoot.innerHTML = '<div class="sheet">' + html + "</div>";
  screenRoot.parentElement.scrollTop = 0;
  showMotion(before, String(page));
  if (move) screenRoot.querySelector("h1")?.focus({ preventScroll: true });
}
async function query(action, key, extra = {}) {
  if (!labels[key]) return { state: "missing" };
  try {
    return await post(action, { generation, ...extra });
  } catch {
    return { state: "unavailable" };
  }
}
function failed(error) {
  snapshot = {};
  $("privacy").textContent = "Read stopped";
  render(
    heading(screens[page][0], "", btn("Setup", "3")) +
      panel("Couldn’t load this view", "", issue(error)),
    true,
  );
}
async function visit(action, where = page, index) {
  menu(false);
  const id = ++epoch,
    previous = snapshot;
  snapshot = {};
  page = where;
  stopMotion();
  $("privacy").textContent = "Loading…";
  screenRoot.replaceChildren();
  try {
    const next = {};
    if (index === undefined) {
      const response = await post(action);
      if (epoch !== id) return;
      ({ labels, generation } = response);
      picker();
      if (!labels.project && page !== 3) page = 0;
      if (labels.project && page !== 3) {
        const reads = {};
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
    } else {
      next.catalog = previous.catalog;
      next.detail = await query("handoff", "saved", { index });
    }
    if (epoch !== id) return;
    const changed = Object.values(next).find(
      (r) => r.state === "checkout-changed",
    );
    if (changed || (next.detail && !next.detail.value))
      return failed(changed || next.detail);
    snapshot = next;
    $("privacy").textContent = "Read only";
    const html =
      page === 3
        ? setup()
        : !labels.project || page === 0
          ? overview(next)
          : page === 1
            ? tasks(next, index)
            : connections(next, page === 4);
    render(html, epoch > 1);
  } catch {
    if (epoch === id) failed({ state: "unavailable" });
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;
  const a = b.dataset.action;
  if (a === "theme") {
    b.textContent = document.body.classList.toggle("light")
      ? "Dark mode"
      : "Light mode";
  } else if (/^\d+$/.test(a)) visit("view", Number(a));
  else if (a.startsWith("task-")) visit("task", page, Number(a.slice(5)));
  else visit(a, a === "close" ? 0 : a === "project" ? 3 : page);
});
visit("view");
