// Capture names have no authority here. Each row addresses a native snapshot
// by generation and index, including when both folder names are identical.
function rememberedTable(pairs, manage) {
  const headings = ["Remembered projects", "For review", "Saved"];
  if (manage) headings.push('<span class="sr-only">Folder options</span>');
  const rows = pairs.map(({ name, folder }, i) => {
    const duplicates = pairs.filter((p) => p.name === name);
    const suffix =
      duplicates.filter((p) => p.folder === folder).length > 1
        ? " · " + (i + 1)
        : "";
    const label = "<bdi>" + escapeText(name) + "</bdi>" + suffix;
    const source = "<bdi>" + escapeText(folder) + "</bdi>";
    const project = manage
      ? '<button class="pair-name" disabled data-action="pair-open-' +
        i +
        '" title="Open project">' +
        label +
        ico("arrow") +
        "</button>"
      : label;
    const more = manage
      ? '<td><button class="pair-more" aria-label="Folder options for ' +
        escapeText(name + suffix) +
        '" aria-expanded="false" aria-controls="pair-info-' +
        i +
        '" data-action="pair-more-' +
        i +
        '">•••</button></td>'
      : "";
    const info = manage
      ? '<tr id="pair-info-' +
        i +
        '" hidden><td colspan="4"><div class="pair-info">' +
        "<span>Saved tasks · " +
        source +
        "<small hidden>Check the folders and learning access, then refresh.</small></span>" +
        btn("Forget folders…", "pair-forget-" + i) +
        "</div></td></tr>"
      : "";
    return (
      '<tr id="pair-' +
      i +
      '"><th scope="row">' +
      project +
      (duplicates.length > 1 ? "<small>" + source + "</small>" : "") +
      '<small role="status"></small></th><td>…</td><td>…</td>' +
      more +
      "</tr>" +
      info
    );
  });
  return tableOf("Remembered lesson counts", headings, rows.join(""));
}

function pairValues(totals) {
  const valid = (n) => Number.isSafeInteger(n) && n >= 0;
  if (valid(totals?.pending) && valid(totals?.saved))
    return [number(totals.pending), number(totals.saved), "", true];
  const empty = totals?.pending === null && totals?.saved === null;
  return ["—", "—", empty ? "No inbox yet" : "Unavailable", empty];
}

async function refreshRemembered(data, id) {
  const pairs = data.remembered;
  const region = $("remembered-list");
  if (!region) return;
  if (!pairs) {
    region.innerHTML =
      '<p role="status">Couldn’t read remembered folders. Refresh to try again.</p>';
    return;
  }
  const manage = page === 6;
  const title = "Remembered projects · " + number(pairs.length);
  const table = rememberedTable(pairs, manage);
  region.innerHTML =
    manage && labels.project
      ? "<details><summary>" + title + "</summary>" + table + "</details>"
      : (manage ? "" : "<h2>Lessons</h2>") + table;
  for (const [index, pair] of pairs.entries()) {
    let totals;
    try {
      ({ totals } = await post("rememberedCount", { generation, index }));
    } catch {
      // A missing folder must not hide counts for the next pair.
    }
    if (epoch !== id) return;
    const row = $("pair-" + index);
    const [pending, saved, notice, verified] = pairValues(totals);
    row.cells[1].textContent = pending;
    row.cells[2].textContent = saved;
    row.querySelector('[role="status"]').textContent = notice;
    if (manage) {
      row.querySelector("button").disabled = !verified;
      const hint = $("pair-info-" + index).querySelector("small");
      if (hint) hint.hidden = verified;
      if (pair.selected) {
        const remember = screenRoot.querySelector(
          '[data-action="pair-remember"]',
        );
        if (remember) {
          remember.disabled = verified;
          remember.textContent = verified
            ? "Remembered"
            : "Remember for counts…";
        }
      }
    }
  }
}

async function pairAction(button) {
  if (button.disabled || !screenRoot.contains(button)) return;
  const [, kind, i] = button.dataset.action.split("-");
  if (kind === "more") {
    const info = $("pair-info-" + i);
    info.hidden = !info.hidden;
    button.setAttribute("aria-expanded", String(!info.hidden));
    return;
  }
  const action = {
    remember: "rememberLessons",
    open: "openRemembered",
    forget: "forgetLessons",
  }[kind];
  if (!action) return;
  const id = epoch;
  const fields = { generation };
  if (i !== undefined) fields.index = Number(i);
  const row = i === undefined ? null : $("pair-" + i);
  const status = row?.querySelector('[role="status"]') ?? $("pair-status");
  button.disabled = true;
  let failed = false;
  try {
    const response = await post(action, fields);
    if (epoch !== id || response.state === "cancelled") return;
    if (response.state !== "done") throw Error();
    snapshot = {};
    directoryLoaded = false;
    await visit("view", 6);
  } catch {
    if (epoch !== id) return;
    failed = true;
    if (row) {
      row.cells[1].textContent = row.cells[2].textContent = "—";
      row.querySelector("button").disabled = true;
    }
    status.textContent =
      kind === "forget"
        ? "Couldn’t forget these folders. Refresh and retry."
        : "Couldn’t verify these folders. Check your selection and learning access, then refresh.";
  } finally {
    if (id === epoch && !(kind === "open" && failed)) button.disabled = false;
  }
}
