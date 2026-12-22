// Display choices are separate from clients with saved access.
const appNames = new Map([
  ...clients,
  ["lm-studio", "LM Studio"],
  ["gemini", "Gemini for Mac"],
]);
const clientOptions = new Map([
  [
    "claude",
    ["Terminal · Test a connection", "Ollama Anthropic local open source"],
  ],
  [
    "codex",
    [
      "Terminal · Test a connection",
      "OpenAI Ollama LM Studio local open source",
    ],
  ],
  ["codex-desktop", ["Mac app · Reviewed saves", "ChatGPT OpenAI"]],
  ["cursor", ["Code editor · Check installation", "IDE"]],
  ["grok", ["Terminal · Test a connection", "xAI"]],
  ["grok-build", ["Agents Window · Check installation", "xAI This Mac"]],
  ["lm-studio", ["Local models · Compatibility only", "local open source"]],
  ["gemini", ["Google · No local connection", "Google"]],
]);
function matchesApp(id, words) {
  return [appNames.get(id), ...clientOptions.get(id)]
    .join(" ")
    .toLowerCase()
    .includes(words.trim().toLowerCase());
}
function clientList() {
  const rows = Array.from(appNames, ([id, name]) =>
    btn(
      "<span><strong>" +
        name +
        "</strong><small>" +
        clientOptions.get(id)[0] +
        "</small></span>" +
        ico("arrow"),
      "client-" + id,
      "app-choice",
    ),
  ).join("");
  return (
    title(
      "Connections",
      "Add client",
      "Choose the app you use for chat or coding.",
      btn("Done", "client-done"),
    ) +
    '<div id="app-picker"><input id="client-search" type="search" placeholder="Find an app or model service" aria-label="Find an app or model service" maxlength="80" />' +
    '<div class="app-choices">' +
    rows +
    "</div>" +
    '<p id="no-apps" role="status" hidden>No matches. Try an app name or a service like Ollama.</p></div>' +
    note("Choosing an app here won’t share a project or start recording.")
  );
}
function filterClients() {
  let any = false;
  for (const b of screenRoot.querySelectorAll(".app-choice")) {
    b.hidden = !matchesApp(b.dataset.action.slice(7), $("client-search").value);
    if (!b.hidden) any = true;
  }
  $("no-apps").hidden = any;
}
function showApps(search = "", focus = "") {
  render(clientList());
  const field = $("client-search");
  field.value = search;
  field.oninput = filterClients;
  filterClients();
  const back = screenRoot.querySelector(
    '.app-choice[data-action="client-' + focus + '"]',
  );
  (back && !back.hidden ? back : field).focus();
}
function showClient(id) {
  const words = $("client-search").value;
  render(clientDetails(id), true);
  const back = screenRoot.querySelector('[data-action="client-back"]');
  back.onclick = (e) => {
    e.stopPropagation();
    showApps(words, id);
  };
  const code = $("client-command");
  if (code) {
    const select = () => getSelection().selectAllChildren(code);
    code.onfocus = select;
    code.onclick = select;
  }
}
async function checkInstallation(id) {
  const build = id === "grok-build";
  const action = build ? "grokBuildInstallation" : "cursorInstallation";
  const button = screenRoot.querySelector('[data-action="' + id + '-check"]');
  const result = $(id + "-result");
  if (!button || !result || button.ariaDisabled === "true") return;
  const view = epoch,
    token = generation;
  const cancelled = "Check cancelled. Try again.";
  let pending = true;
  function finish(text) {
    if (!pending) return;
    pending = false;
    observer.disconnect();
    button.ariaDisabled = "false";
    result.textContent = text;
  }
  // A cancelled project picker restores this same card, possibly before the reply.
  const observer = new MutationObserver(() => finish(cancelled));
  observer.observe(screenRoot, { childList: true });
  button.ariaDisabled = "true";
  result.textContent = "Checking installation…";
  let message = build
    ? "Couldn’t verify the Grok Build launcher"
    : "Couldn’t verify Cursor 3.35.11";
  try {
    const reply = await post(action, { generation });
    if (
      reply &&
      Object.keys(reply).length === 1 &&
      Object.hasOwn(reply, "state")
    ) {
      if (reply.state === "verified")
        message = build ? "Grok Build launcher found" : "Cursor 3.35.11 found";
      if (reply.state === "missing")
        message = "Cursor wasn’t found in Applications";
    }
  } catch {
    message = "Check unavailable. Try again.";
  }
  const current =
    epoch === view && generation === token && $(id + "-result") === result;
  finish(current ? message : cancelled);
}
function clientAction(action) {
  if (action === "add-client") showApps();
  else if (action === "cursor-check") checkInstallation("cursor");
  else if (action === "grok-build-check") checkInstallation("grok-build");
  else if (action === "client-done") {
    render(labels.project ? connections(snapshot) : welcome(2));
    screenRoot.querySelector('[data-action="add-client"]').focus();
  } else if (
    action.startsWith("client-") &&
    appNames.has(action.slice(7)) &&
    $("client-search")
  ) {
    showClient(action.slice(7));
  } else return false;
  return true;
}
document.addEventListener("keydown", (e) => {
  if (
    e.key !== "Escape" ||
    page !== 2 ||
    !$("projects").hidden ||
    !$("palopts").hidden ||
    e.isComposing
  )
    return;
  const back =
    screenRoot.querySelector('[data-action="client-back"]') ||
    screenRoot.querySelector('[data-action="client-done"]');
  if (back) {
    e.preventDefault();
    back.click();
  }
});
