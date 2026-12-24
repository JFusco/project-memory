function loadingCaption({ action, page, tab, reports }) {
  if (reports) return "Loading task reports…";
  if (action === "task") return "Loading task…";
  if (action === "record") return "Loading event…";
  if (page === 5 && labels.project) {
    return [
      "Loading activity…",
      "Loading timeline…",
      "Loading daily counts…",
      "Loading project facts…",
    ][tab];
  }
  return "Loading " + screens[page][0].toLowerCase() + "…";
}

let loadingTimer;
function startLoading(id, route) {
  // Keep one deadline across the initial reply and any follow-up reads.
  if (loadingTimer !== undefined) return;
  screenRoot.setAttribute("aria-busy", "true");
  loadingTimer = setTimeout(() => {
    if (epoch !== id || loadingTimer === undefined) return;
    const caption = loadingCaption(route);
    $("loading-label").textContent = caption;
    $("loading").hidden = false;
    $("privacy").textContent = caption;
  }, 180);
}

function stopLoading() {
  clearTimeout(loadingTimer);
  loadingTimer = undefined;
  $("loading").hidden = true;
  $("loading-label").textContent = "";
  screenRoot.removeAttribute("aria-busy");
}
