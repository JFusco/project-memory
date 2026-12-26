const sourcesOnFile = Array.from(clients.keys()).filter(
  (id) => id !== "codex-desktop",
);
let byClient = false;
function sourceHeading(id) {
  return (
    '<span class="' +
    id +
    '">' +
    (id === "codex" ? "Codex<small>CLI + Desktop</small>" : clients.get(id)) +
    "</span>"
  );
}
function age(latest, now) {
  if (!Number.isFinite(latest) || !Number.isFinite(new Date(latest).valueOf()))
    return "<small>Time unknown</small>";
  const minutes = Math.floor((now - latest) / 60000);
  const quiet = minutes >= 1440;
  const label =
    minutes < 0
      ? "Future time"
      : !minutes
        ? "Just now"
        : (quiet
            ? Math.floor(minutes / 1440) + "d"
            : minutes >= 60
              ? Math.floor(minutes / 60) + "h"
              : minutes + "m") + " ago";
  const exact = escapeText(
    new Date(latest).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "long",
    }),
  );
  return `<time tabindex="0" class="${quiet ? "quiet" : ""}" datetime="${new Date(latest).toISOString()}" aria-label="Last capture ${exact}${quiet ? ", quiet" : ""}">${quiet ? ico("clock") : ""}${label}<span>${exact}</span></time>`;
}
function observation(item, now) {
  if (!item) return "—";
  if (!item.total) return '<small class="zero">0</small>';
  return (
    '<div class="sample ' +
    item.agent +
    '">' +
    number(item.total) +
    age(item.latest, now) +
    "</div>"
  );
}
function matrixControls(rows, now) {
  const read = rows.filter((row) => row.value);
  const entries = read.flatMap((row) => row.value);
  const quiet = entries.filter(
    (item) =>
      item.total &&
      Number.isFinite(item.latest) &&
      now - item.latest >= 86400000,
  ).length;
  const toggle = (label, key, selected) =>
    `<button aria-pressed="${selected}" data-action="${key}">${label}</button>`;
  return (
    '<div class="row switcher"><div>' +
    toggle("By project", "by-project", !byClient) +
    toggle("By client", "by-client", byClient) +
    '</div><small class="quiet">' +
    ico("clock") +
    quiet +
    " quiet for 24h+</small><small>As of " +
    when(now) +
    "</small></div>"
  );
}

function matrix(rows, now) {
  const read = rows.filter((row) => row.value);
  const entries = read.flatMap((row) => row.value);
  const sum = (items) =>
    items.length ? number(items.reduce((n, item) => n + item.total, 0)) : "—";
  const totals = (id) => entries.filter((item) => item.agent === id);
  const body = rows
    .map(
      (row) =>
        "<tr>" +
        folderName(row) +
        (row.value
          ? sourcesOnFile
              .map(
                (id) =>
                  "<td>" +
                  observation(
                    row.value.find((c) => c.agent === id),
                    now,
                  ) +
                  "</td>",
              )
              .join("") +
            "<td><b>" +
            sum(row.value) +
            "</b></td>"
          : unavailable(row, 5)) +
        "</tr>",
    )
    .join("");
  const foot =
    '<tr><th scope="row">Readable projects</th>' +
    sourcesOnFile
      .map((id) => '<td class="' + id + '">' + sum(totals(id)) + "</td>")
      .join("") +
    "<td>" +
    sum(entries) +
    "</td></tr>";
  return (
    (byClient
      ? tableOf(
          "Projects by client",
          ["Client / Project", "Last capture", "On file"],
          clientRows(read, totals, sum, now),
          '<tr><th scope="row">All clients</th><td></td><td>' +
            sum(entries) +
            "</td></tr>",
        )
      : tableOf(
          "Client activity by project",
          ["Project", ...sourcesOnFile.map(sourceHeading), "On file"],
          body,
          foot,
        )) +
    "<p class='key'>Last capture · Hover or focus a time for the exact timestamp. A zero means no events on file.</p>"
  );
}

// Only projects with recorded activity are children. Keep empty clients
// visible and distinguish an unreadable comparison from a count of zero.
function clientRows(read, totals, sum, now) {
  return sourcesOnFile
    .map((id) => {
      const children = [];
      for (const row of read) {
        const item = row.value.find((c) => c.agent === id);
        if (item?.total) children.push({ row, item });
      }
      const state = read.length ? "No events" : "Unavailable";
      const group =
        '<tr class="client-total"><th scope="rowgroup">' +
        sourceHeading(id) +
        "</th><td>" +
        (children.length ? "" : state) +
        "</td><td>" +
        sum(totals(id)) +
        "</td></tr>";
      return (
        group +
        children
          .map(
            ({ row, item }, i) =>
              '<tr class="client-project' +
              (i === children.length - 1 ? " last" : "") +
              '">' +
              folderName(row) +
              "<td>" +
              age(item.latest, now) +
              '</td><td class="' +
              id +
              '">' +
              number(item.total) +
              "</td></tr>",
          )
          .join("")
      );
    })
    .join("</tbody><tbody>");
}
