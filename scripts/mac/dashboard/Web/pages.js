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
  missing: "Choose a folder in Project settings.",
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
  unavailable:
    "Can’t read this folder. Check the project and folder in Project settings.",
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
function distinctFolder(key, title) {
  const name = labels[key];
  return name && name.trim().toLowerCase() !== title.toLowerCase()
    ? escapeText(name)
    : "";
}
function sourceLabel(key, title) {
  const name = distinctFolder(key, title);
  return name ? title + " · " + name : title;
}
function connectionActions() {
  return (
    '<div class="app-actions">' +
    link("Lesson Sources", "lesson-sources") +
    btn("Add client", "add-client", "btn main") +
    "</div>"
  );
}
function welcome(page) {
  const hint = {
    1: "See what you saved and where to pick up next.",
    2: "Try a connection without sharing a project.",
    5: "Browse recorded work by task, client or date.",
    6: "Choose a project to review suggestions and read saved lessons.",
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
      page === 2 ? connectionActions() : "",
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
function setup() {
  const pick = (key, label, help) =>
    '<div class="row line"><div><h3>' +
    label +
    "</h3><p>" +
    (distinctFolder(key, label) ||
      (labels[key] ? "Selected" : "No folder selected")) +
    "</p><small>" +
    help +
    "</small></div>" +
    btn(labels[key] ? "Change folder" : "Choose folder", key) +
    "</div>";
  return (
    heading(
      "Project settings",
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
            "Holds your handoffs, lessons and client access.",
          ) +
            (labels.saved
              ? '<div class="bar">' +
                btn("Remember for counts…", "pair-remember") +
                '</div><p id="pair-status" role="status"></p>'
              : "") +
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
      "Browsing is read-only. In Lessons you choose what to save, dismiss or forget. Closing clears the current selection. Forget remembered folders in Lessons to stop automatic counts.",
    )
  );
}
