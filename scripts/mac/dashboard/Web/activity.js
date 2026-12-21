const panes = ["Explore", "Timeline", "Daily", "Project facts"];
const initial = () => ({
  tab: 0,
  graph: 0,
  offset: 0,
  filter: {},
  query: "",
  kind: "",
  scope: "",
});
let activity = initial();
const omitLabels = new Map(
  Object.entries({
    noTopic: "No recognized topic",
    unsupportedTool: "Unrecognized tool",
    longPrompt: "Prompt too long",
    emptyPrompt: "Empty prompt",
    privacy: "Private content",
    invalidMetadata: "Missing or invalid fields",
  }),
);
const reason = (code) => omitLabels.get(code) || "Other";
const eventNames = new Map([
  ["prompt", "Prompt"],
  ["tool", "Tool"],
  ["stop", "Turn end"],
  ["checkpoint", "Checkpoint"],
]);
const displayTask = (item) =>
  item.automatic || /^auto-[a-z-]+-[0-9a-f]{12}$/.test(item.task)
    ? "Chat"
    : escapeText(item.task.charAt(0).toUpperCase() + item.task.slice(1));
const client = (agent) =>
  agent === "codex" ? "Codex" : escapeText(clients.get(agent) || agent);
function requests() {
  const { tab, graph, offset, filter, query: words, kind } = activity;
  const reads = { explorer: query("explorer", "activity", { offset: graph }) };
  if (tab === 1)
    reads.records = query("records", "activity", {
      offset,
      filter,
      ...(words ? { query: words } : {}),
      ...(kind ? { kind } : {}),
    });
  if (tab === 2)
    reads.daily = query(
      "daily",
      "activity",
      filter.task ? { tree: filter.tree, task: filter.task } : {},
    );
  if (tab === 3) reads.baseline = query("baseline", "activity");
  return reads;
}
function pageControls(offset, size, more, key) {
  if (!offset && !more) return "";
  return (
    '<div class="paging">' +
    (offset ? btn("Previous", key + "-prev") : "") +
    "<span>Page " +
    (offset / size + 1) +
    "</span>" +
    (more ? btn("Next", key + "-next") : "") +
    "</div>"
  );
}
function totals({ totals: t, skipped }) {
  const cell = (n, label) =>
    "<div><strong>" + n + "</strong><small>" + label + "</small></div>";
  return (
    '<div class="panel counts">' +
    cell(t.prompt, "Prompts") +
    cell(t.tool, "Tool calls") +
    cell(t.stop, "Turn ends") +
    cell(t.checkpoint, "Checkpoints") +
    cell(skipped, "Skipped · all time") +
    "</div>"
  );
}
function dashboard(data) {
  const { tab } = activity;
  const top = heading(
    "Activity",
    "Project totals · " + sourceName("activity"),
    btn("Setup", "3"),
  );
  if (!labels.activity)
    return (
      top +
      panel(
        "Choose an activity folder",
        btn("Setup", "3"),
        "<p>Choose the folder that holds recorded events.</p>",
      )
    );
  const tabs =
    '<div class="sections" aria-label="Activity views">' +
    panes
      .map(
        (t, i) =>
          '<button data-action="pane-' +
          i +
          '" aria-pressed="' +
          (tab === i) +
          '">' +
          t +
          "</button>",
      )
      .join("") +
    "</div>";
  const content = [
    () => explore(data.explorer),
    () => timeline(data.records, data.record),
    () => daily(data.daily),
    () => facts(data.baseline),
  ];
  return (
    top +
    (data.explorer.value ? totals(data.explorer.value) : issue(data.explorer)) +
    tabs +
    (tab || data.explorer.value ? content[tab]() : "")
  );
}
function explore({ value, available }) {
  const { links, more, skipped, skipReasons } = value;
  const groups = new Map();
  links.forEach((item, index) => {
    if (!groups.has(item.tree)) groups.set(item.tree, new Map());
    const tasks = groups.get(item.tree);
    if (!tasks.has(item.task)) tasks.set(item.task, []);
    tasks.get(item.task).push({ item, index });
  });
  const scope = (label, key, index) =>
    btn(label, "scope-" + key + "-" + index, "pick");
  let grid = "";
  for (const tasks of groups.values()) {
    const [{ item, index }] = tasks.values().next().value;
    const tree = scope(
      ico("folder") +
        escapeText(item.worktree) +
        "<small>" +
        escapeText(item.treeTotal) +
        " events</small>",
      "tree",
      index,
    );
    const list = Array.from(tasks.values(), (members) => {
      const first = members[0],
        e = first.item;
      const topics = e.topics
        ? "<small>" + escapeText(e.topics) + "</small>"
        : "";
      const task = scope(
        displayTask(e) +
          topics +
          (e.automatic ? "<small>" + when(e.latest) + "</small>" : ""),
        "task",
        first.index,
      );
      const agents = members
        .map((m) =>
          scope(
            client(m.item.agent) + "<small>" + m.item.records + "</small>",
            "agent",
            m.index,
          ),
        )
        .join("");
      return (
        '<div class="membership"><div>' +
        task +
        "</div><div>" +
        agents +
        "</div></div>"
      );
    }).join("");
    grid +=
      '<div class="worktree"><div>' +
      tree +
      "</div><div>" +
      list +
      "</div></div>";
  }
  const empty = activity.graph
    ? btn("First page", "graph-first")
    : row("No recorded events", "Saved tasks are listed separately.");
  const head =
    '<div class="map-head"><span>Worktrees</span><span>Tasks and chats</span><span>Clients</span></div>';
  const skips = available.reasons
    ? Object.entries(skipReasons)
        .map(([key, n]) => kv(reason(key), n))
        .join("") || "<p>No reasons recorded.</p>"
    : note(reasons.unsupported);
  return (
    panel(
      "Project activity",
      link("Timeline", "pane-1"),
      "<p>Choose a worktree, task or client to see its timeline.</p>" +
        (grid ? head + grid : empty) +
        pageControls(activity.graph, 5, more, "graph"),
    ) +
    '<details class="panel block"><summary>Skipped events · ' +
    skipped +
    " all time</summary>" +
    skips +
    "</details>"
  );
}
