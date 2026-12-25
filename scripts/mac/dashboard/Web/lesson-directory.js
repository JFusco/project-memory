let directoryLoaded = false;
// A directory row has no checkout handle. Never join it to the current
// selection by name, even if the two display names happen to be identical.
function directoryBody(data) {
  const rows = namedRows(data?.automatic ?? []);
  const partial = !Array.isArray(data?.automatic) || data.incomplete;
  const note = partial
    ? "<p role='status'>Some activity couldn’t be read. Refresh to try again.</p>"
    : "";
  if (!rows.length)
    return (
      note ||
      "<p>No projects with capture enabled in the default activity folder.</p>"
    );
  const list = rows.map(({ name, value }) => {
    const t = value.totals;
    const detail = eventKinds
      .map((key, i) => eventLabels[i] + " " + number(t[key]))
      .join(", ");
    return (
      "<li><span>" +
      ico("folder") +
      "<bdi>" +
      escapeText(name) +
      '</bdi></span><div title="' +
      detail +
      '">' +
      (t.total ? mix(t) : "") +
      "</div><strong>" +
      number(t.total) +
      "</strong></li>"
    );
  });
  return (
    "<label>" +
    ico("search") +
    '<input type="search" id="directory-filter" aria-label="Find a project" placeholder="Find a project" autocomplete="off" spellcheck="false"></label>' +
    '<div class="row eyebrow">Project<span>Events</span></div><ul tabindex="0" aria-label="Events by project">' +
    list.join("") +
    '</ul><p hidden id="no-project-match">No matching projects.</p>' +
    note +
    "<p>Events include all worktrees. Lessons belong to the checkout you open.</p>"
  );
}

async function readDirectory(id) {
  const directory = $("lesson-directory");
  directoryLoaded = false;
  directory.innerHTML = '<p role="status">Reading projects…</p>';
  let data;
  try {
    data = await post("projectDirectory", { generation });
  } catch {
    // An unavailable directory must never block an independent lesson read.
  }
  if (id !== epoch) return;
  directoryLoaded = true;
  const count = data?.automatic?.length ?? 0;
  directory.innerHTML =
    '<div class="row"><h2>Capture enabled</h2><small id="directory-count" role="status" aria-label="Projects shown">' +
    (count ? number(count) : "") +
    "</small></div>" +
    directoryBody(data);
}

document.addEventListener("input", ({ target }) => {
  if (target.id !== "directory-filter") return;
  const filter = target.value.trim().toLocaleLowerCase();
  let visible = 0;
  for (const row of $("lesson-directory").querySelectorAll("li")) {
    row.hidden = !row
      .querySelector("bdi")
      .textContent.toLocaleLowerCase()
      .includes(filter);
    if (!row.hidden) visible++;
  }
  $("directory-count").textContent = number(visible);
  $("no-project-match").hidden = visible !== 0;
});
