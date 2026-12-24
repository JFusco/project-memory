const link = (text, action) => btn(text + " " + ico("arrow"), action, "link");
const panel = (heading, action, body) =>
  '<section class="panel block"><div class="row panel-title"><h2>' +
  heading +
  "</h2>" +
  action +
  "</div>" +
  body +
  "</section>";
const escapeText = (text) =>
  String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const when = (value) =>
  escapeText(
    new Date(value).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }),
  );
const reasons = {
  "local-only": "Choose a folder on a local disk, outside cloud storage.",
  missing: "Choose a folder in Setup.",
  unsupported: "Not recorded by this store version",
  "needs-recovery":
    "This folder needs repair. Use Project Memory to recover it before trying again.",
  disabled: "Access is off for this project.",
  "wrong-project": "Choose the folder for this project.",
  busy: "The folder is busy. Try again in a moment.",
  incompatible: "This app can’t read this version of the data.",
  "too-many": "There are too many tasks to show a complete list.",
  incomplete:
    "Some tasks can’t be identified. Check their titles before trying again.",
  "stale-selection":
    "The saved tasks changed. Refresh and choose a task again.",
  "checkout-changed":
    "The project changed. Refresh to read the latest version. If you replaced the folder, choose it again.",
  unavailable: "Can’t read this folder. Check the project and folder in Setup.",
};
function missing(result) {
  return reasons[result?.state] || reasons.unavailable;
}
function issue(result) {
  const busy = result?.state === "busy";
  return (
    '<div class="row line"><p>' +
    missing(result) +
    "</p>" +
    (result?.state === "missing"
      ? btn("Setup", "3")
      : btn(busy ? "Retry" : "Refresh", "refresh")) +
    "</div>"
  );
}
function heading(name, hint, action = "") {
  return title(escapeText(labels.project || "This Mac"), name, hint, action);
}
function sourceName(key) {
  return escapeText(labels[key] || "No folder selected");
}
function sources() {
  return (
    row(
      "Saved tasks",
      sourceName("saved"),
      labels.saved ? "Selected" : "Choose folder",
      labels.saved ? "" : "dim",
    ) +
    row(
      "Activity",
      sourceName("activity"),
      labels.activity ? "Selected" : "Choose folder",
      labels.activity ? "" : "dim",
    )
  );
}
function welcome(page) {
  const hint = {
    0: "Open a project to see saved tasks and activity.",
    1: "See what you saved and where to pick up next.",
    2: "Try a connection without sharing a project.",
    4: "Check saved access and recorded activity for each client.",
    5: "Browse recorded work by task, client or date.",
    6: "Review Desktop drafts in Unassigned, or choose a project to see its lessons.",
  };
  const folder =
    page === 1 || page === 6
      ? "Then select your saved tasks folder."
      : page === 5
        ? "Then select your activity folder."
        : "Then select the folders that hold saved tasks and recorded activity.";
  return (
    heading(
      screens[page][0],
      hint[page],
      page === 2
        ? btn("Add client", "add-client", "btn main")
        : page === 6
          ? btn("Unassigned", "lesson-unassigned")
          : "",
    ) +
    panel(
      "Open a project",
      btn("Choose project", "project", page === 2 ? "btn" : "btn main"),
      row("Choose a Git folder", folder) +
        row(
          "Your choices stay in this window",
          "Closing the project clears the view. Opening a folder won’t turn on recording.",
        ),
    )
  );
}
function overview({ catalog, permissions, clientActivity }) {
  const approved = permissions.value?.filter((c) => c.approved > 0);
  const observed = clientActivity.value
    ?.filter((c) => c.latest !== null)
    .sort((a, b) => b.latest - a.latest);
  const summary = (n, one, many) =>
    n == null ? "—" : n + " " + (n === 1 ? one : many);
  const recent = observed
    ?.slice(0, 3)
    .map((c) =>
      row(clientName(c), when(c.latest), summary(c.total, "event", "events")),
    )
    .join("");
  return (
    heading(
      "Overview",
      "This project folder on your Mac",
      btn("Saved tasks", "1", "btn main"),
    ) +
    '<div class="panel band">' +
    metric(
      "folder",
      "",
      summary(catalog.value?.length, "task", "tasks"),
      "Saved tasks",
    ) +
    metric(
      "link",
      "blue",
      summary(approved?.length, "client", "clients"),
      "With saved access",
    ) +
    metric(
      "clock",
      "amber",
      summary(
        observed?.reduce((n, c) => n + c.total, 0),
        "event",
        "events",
      ),
      "Recorded activity",
    ) +
    "</div>" +
    '<div class="split">' +
    panel(
      "Last activity",
      link("Activity", "5"),
      recent ||
        (observed
          ? row(
              "No recent activity",
              "There are no events on file for this folder.",
            )
          : issue(clientActivity)),
    ) +
    panel(
      "Folders",
      link("Setup", "3"),
      sources() + link("Client health", "4"),
    ) +
    "</div>" +
    (!catalog.value || !permissions.value
      ? note("Saved tasks · " + missing(!catalog.value ? catalog : permissions))
      : "")
  );
}
function setup() {
  const pick = (key, label, help) =>
    '<div class="row line"><div><h3>' +
    label +
    "</h3><p>" +
    sourceName(key) +
    "</p><small>" +
    help +
    "</small></div>" +
    btn(labels[key] ? "Change folder" : "Choose folder", key) +
    "</div>";
  return (
    heading(
      "Setup",
      "Choose private folders on a local disk. Avoid synced or shared folders.",
    ) +
    panel(
      "Project",
      btn(
        labels.project ? "Change project" : "Choose project",
        "project",
        "btn main",
      ),
      labels.project
        ? row("Git folder", sourceName("project"))
        : row("No project selected", "Choose your working folder first."),
    ) +
    (labels.project
      ? panel(
          "Folders",
          "",
          pick(
            "saved",
            "Saved tasks",
            "Use the folder for saved tasks, lessons and access.",
          ) +
            pick(
              "activity",
              "Activity",
              "Use the folder for recorded events.",
            ) +
            '<div class="bar">' +
            (labels.saved ? btn("Use saved tasks folder", "same") : "") +
            btn("Use default activity folder", "default") +
            "</div>" +
            (labels.same ? note("Both views use the same folder.") : ""),
        )
      : "") +
    note(
      "Browsing is read-only. In Lessons you choose what to save, dismiss or forget. Closing the project clears your folder choices.",
    )
  );
}
