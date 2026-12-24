function clearSearchHint() {
  $("words").removeAttribute("aria-invalid");
  $("search-hint").textContent = "";
}
function changeFilter(action) {
  const [key, value, index] = action.split("-");
  if (key === "pane") {
    if (activity.tab === Number(value) && !snapshot.record) return true;
    activity.tab = Number(value);
  } else if (key === "scope") {
    const item = snapshot.explorer.value.links[Number(index)];
    const { tree, agent, task, worktree } = item;
    const filter =
      value === "tree"
        ? { tree }
        : value === "task"
          ? { tree, task }
          : { tree, task, agent };
    const scope =
      escapeText(worktree) +
      (value === "tree" ? "" : " / " + displayTask(item));
    activity = { ...initial(), graph: activity.graph, tab: 1, filter, scope };
  } else if (key === "records" || key === "graph") {
    const field = key === "graph" ? "graph" : "offset",
      size = field === "graph" ? 5 : 25;
    activity[field] =
      value === "first"
        ? 0
        : Math.max(0, activity[field] + (value === "next" ? size : -size));
  } else if (key === "record") {
    visit("record", 5, Number(value));
    return true;
  } else if (key === "find") {
    const words = $("words").value.trim();
    if (words && !/[\p{L}\p{N}]/u.test(words)) {
      $("kind").value = activity.kind;
      $("words").setAttribute("aria-invalid", "true");
      $("search-hint").textContent = "Enter at least one letter or number.";
      return true;
    }
    clearSearchHint();
    activity.query = words;
    activity.kind = $("kind").value;
    activity.offset = 0;
  } else if (key === "clear" || key === "whole") {
    if (key === "clear") clearSearchHint();
    activity = { ...initial(), tab: activity.tab, graph: activity.graph };
  } else return false;
  visit("view", 5);
  return true;
}
document.addEventListener("input", (e) => {
  if (e.target.id === "words") clearSearchHint();
});
document.addEventListener("keydown", (e) => {
  if (e.target.id === "words" && e.key === "Enter" && !e.isComposing)
    changeFilter("find");
});
document.addEventListener("change", (e) => {
  if (e.target.id === "kind") changeFilter("find");
});
