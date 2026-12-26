const $ = (id) => document.getElementById(id);
const paths = {
  search: "M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  monitor: "M2 4h20v13H2zM12 17v4m-5 0h10",
  mark: "M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  folder: "M2 6a2 2 0 012-2h5l2 3h9a2 2 0 012 2v10H2ZM2 10h20",
  down: "m7 10 5 5 5-5",
  home: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  out: "M5 6h14M5 12h8M5 18h5m5-1 2 2 5-6",
  link: "m10 14 4-4m-6 2L5 15a4 4 0 005 6l4-4m2-5 3-3a4 4 0 00-5-6l-4 4",
  pause: "M8 5v14M16 5v14",
  play: "M7 4v16l12-8z",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  clock: "M21 12a9 9 0 11-18 0 9 9 0 1118 0M12 7v5l3 2",
  git: "M3 12h5m8 0h5M16 12a4 4 0 11-8 0 4 4 0 118 0",
  edit: "M5 4h9m-9 6h6m-6 6h3m4 3 1-4 7-7 3 3-7 7z",
  shield: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  warn: "M12 4 2 21h20ZM12 10v4m0 3v.1",
  target: "M12 3a9 9 0 110 18 9 9 0 010-18M12 8a4 4 0 110 8 4 4 0 010-8",
};
const ico = (k) =>
  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  paths[k] +
  '"/></svg>';
const pill = (s, c = "") =>
  '<span class="pill ' + c + '"><i class="dot"></i>' + s + "</span>";

// Keep the platform's menu, form semantics and keyboard handling.
function selectField(id, options, name = "") {
  const label = name ? ` aria-label="${escapeText(name)}"` : "";
  return `<span class="select-field"><select id="${escapeText(id)}"${label}>${options}</select>${ico("down")}</span>`;
}
const icon = (k, c = "") =>
  '<span class="icon ' + c + '">' + ico(k) + "</span>";
const btn = (label, k, style = "btn") =>
  '<button class="' +
  style +
  '" data-action="' +
  k +
  '">' +
  label +
  "</button>";

const screens = [
  ["Projects", "folder"],
  ["Saved tasks", "out"],
  ["Client access", "shield"],
  ["Project settings", "shield"],
  ["Connections", "link"],
  ["Capture", "clock"],
  ["Lessons", "book"],
  ["Project activity", "folder"],
];
function segments(group, name, items, selected, style) {
  const buttons = Object.entries(items).map(([key, text]) => {
    const current = key === String(selected);
    return `<button role="tab" id="${group}-tab-${key}" data-action="${group}-${key}" aria-selected="${current}" aria-controls="${group}-panel" tabindex="${current ? 0 : -1}">${current ? '<i class="segment-marker" aria-hidden="true"></i>' : ""}${text}</button>`;
  });
  return `<div class="${style} segments" role="tablist" aria-label="${name}">${buttons.join("")}</div>`;
}
const row = (title, text, tag = "", style = "") =>
  '<div class="line row"><div><h3>' +
  title +
  "</h3><p>" +
  text +
  "</p></div>" +
  (tag ? pill(tag, style) : "") +
  "</div>";
const title = (where, name, sub, extra = "") =>
  '<div class="row"><div><div class="eyebrow">' +
  where +
  '</div><h1 tabindex="-1">' +
  name +
  "</h1><p>" +
  sub +
  "</p></div>" +
  extra +
  "</div>";
const group = (name, text, ic = "folder", style = "blue") =>
  '<div class="group">' +
  icon(ic, style) +
  "<div><h2>" +
  name +
  "</h2><p>" +
  text +
  "</p></div></div>";
const metric = (ic, style, n, label) =>
  '<div class="metric">' +
  icon(ic, style) +
  "<div><strong>" +
  n +
  "</strong><small>" +
  label +
  "</small></div></div>";
const note = (text, warning = false) =>
  '<div class="note' + (warning ? " amber" : "") + '">' + text + "</div>";
const kv = (name, v) =>
  '<div class="kv"><span>' + name + "</span><span>" + v + "</span></div>";
