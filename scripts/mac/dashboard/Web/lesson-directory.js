let directoryLoaded = false;
// A directory row has no checkout handle. Never join it to the current
// selection by name, even if the two display names happen to be identical.
function directoryBody(data) {
  const rows = namedRows(data?.automatic ?? []);
  const partial = !Array.isArray(data?.automatic) || data.incomplete;
  const note = partial
    ? "<p role='status'>Some projects couldn’t be read. Refresh to try again.</p>"
    : "";
  if (!rows.length)
    return (
      note ||
      "<p>No projects with capture enabled in the default activity folder.</p>"
    );
  const list = rows.map(
    ({ name }) =>
      "<li>" + ico("folder") + "<bdi>" + escapeText(name) + "</bdi></li>",
  );
  return (
    "<label>" +
    ico("search") +
    '<input type="search" id="directory-filter" aria-label="Find a project" placeholder="Find a project" autocomplete="off" spellcheck="false"></label>' +
    '<ul tabindex="0" aria-label="Capture-enabled projects">' +
    list.join("") +
    '</ul><p hidden id="no-project-match">No matching projects.</p>' +
    note
  );
}

async function readDirectory(id, remembered) {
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
    '<details id="capture-list"' +
    (remembered && data?.automatic && !data.incomplete ? "" : " open") +
    '><summary>Capture enabled <small id="directory-count" role="status" aria-label="Projects shown">' +
    (count ? number(count) : "") +
    "</small></summary>" +
    directoryBody(data) +
    "</details>";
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

// Keep counts beside the checkout picker, separate from capture names.
function showLessonTotals(inbox, result) {
  const region = $("lesson-totals");
  region.hidden = !inbox || !labels.project;
  if (!inbox) {
    region.innerHTML = "";
    return;
  }
  const totals = !result?.state && result?.value?.totals;
  function metric(kind, label) {
    const count = totals?.[kind];
    const value =
      Number.isSafeInteger(count) && count >= 0
        ? '<strong class="' + kind + '">' + number(count) + "</strong>"
        : '<strong aria-label="Unavailable">—</strong>';
    return "<div><span>" + label + "</span>" + value + "</div>";
  }
  region.innerHTML = metric("pending", "For review") + metric("saved", "Saved");
}
