// Capture names have no authority here. Each row addresses a native snapshot
// by generation and index, including when both folder names are identical.
function rememberedTable(pairs, manage) {
  const headings = ["Project · Saved tasks", "For review", "Saved"];
  if (manage) headings.push("Folders");
  const rows = pairs.map(({ name, folder }, i) => {
    const actions = manage
      ? '<td><button class="btn" disabled data-action="pair-open-' +
        i +
        '">Open</button>' +
        btn("Forget", "pair-forget-" + i) +
        "</td>"
      : "";
    const duplicate = pairs.some(
      (p, j) => j !== i && p.name === name && p.folder === folder,
    );
    return (
      '<tr id="pair-' +
      i +
      '"><th scope="row"><bdi>' +
      escapeText(name) +
      "</bdi>" +
      (duplicate ? " · " + (i + 1) : "") +
      "<small><bdi>" +
      escapeText(folder) +
      '</bdi></small><small role="status">Reading…</small></th>' +
      "<td>…</td><td>…</td>" +
      actions +
      "</tr>"
    );
  });
  return tableOf("Remembered lesson counts", headings, rows.join(""));
}

function pairValues(totals) {
  const valid = (n) => Number.isSafeInteger(n) && n >= 0;
  if (valid(totals?.pending) && valid(totals?.saved))
    return [number(totals.pending), number(totals.saved), ""];
  const empty = totals?.pending === null && totals?.saved === null;
  return [
    "—",
    "—",
    empty ? "No inbox yet" : "Unavailable · Check folders and learning access",
  ];
}

async function refreshRemembered(data, id) {
  const pairs = data.remembered;
  if (!pairs && !data.rememberedUnavailable) return;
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
      : "<h2>" + (manage ? title : "Lessons · " + title) + "</h2>" + table;
  for (const [index, pair] of pairs.entries()) {
    let totals;
    try {
      ({ totals } = await post("rememberedCount", { generation, index }));
    } catch {
      // A missing folder must not hide counts for the next pair.
    }
    if (epoch !== id) return;
    const row = $("pair-" + index);
    const [pending, saved, notice] = pairValues(totals);
    row.cells[1].textContent = pending;
    row.cells[2].textContent = saved;
    row.querySelector('[role="status"]').textContent = notice;
    const verified = totals && (notice === "" || notice === "No inbox yet");
    if (manage) {
      row.querySelector("button").disabled = !verified;
      if (pair.selected) {
        const remember = screenRoot.querySelector(
          '[data-action="pair-remember"]',
        );
        if (remember) {
          remember.disabled = !!verified;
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
  try {
    const response = await post(action, fields);
    if (epoch !== id || response.state === "cancelled") return;
    if (response.state !== "done") throw Error();
    snapshot = {};
    await visit("view", 6);
  } catch {
    if (epoch !== id) return;
    if (row) {
      row.cells[1].textContent = row.cells[2].textContent = "—";
      row.querySelector("button").disabled = true;
    }
    status.textContent =
      kind === "forget"
        ? "Couldn’t forget these folders. Refresh and retry."
        : "Couldn’t verify these folders. Check your selection and learning access, then refresh.";
  } finally {
    if (
      id === epoch &&
      (!row || kind !== "open" || row.cells[1].textContent !== "—")
    )
      button.disabled = false;
  }
}
