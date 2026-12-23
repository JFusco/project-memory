// The Mac verifies one known application. No path or settings come from the page.
const installations = new Map([
  [
    "codex-desktop",
    {
      heading: "Mac app",
      hint: "Looks for ChatGPT 26.1218.51550 in Applications.",
      action: "codexDesktopInstallation",
      verified: "ChatGPT 26.1218.51550 found",
      missing: "ChatGPT wasn’t found in Applications",
      unverified: "Couldn’t verify ChatGPT 26.1218.51550",
    },
  ],
  [
    "cursor",
    {
      heading: "Local editor",
      hint: "Looks for Cursor 3.35.11 in Applications.",
      action: "cursorInstallation",
      verified: "Cursor 3.35.11 found",
      missing: "Cursor wasn’t found in Applications",
      unverified: "Couldn’t verify Cursor 3.35.11",
    },
  ],
  [
    "grok-build",
    {
      heading: "Agents Window",
      hint: "Looks for the Grok Build launcher without opening the app.",
      action: "grokBuildInstallation",
      verified: "Grok Build launcher found",
      missing: "Cursor wasn’t found in Applications",
      unverified: "Couldn’t verify the Grok Build launcher",
    },
  ],
]);

async function checkInstallation(id) {
  const check = installations.get(id);
  const button = screenRoot.querySelector('[data-action="' + id + '-check"]');
  const result = $(id + "-result");
  if (!check || !button || !result || button.ariaDisabled === "true") return;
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
  let message = check.unverified;
  try {
    const reply = await post(check.action, { generation });
    if (
      reply &&
      Object.keys(reply).length === 1 &&
      Object.hasOwn(reply, "state")
    ) {
      if (reply.state === "verified") message = check.verified;
      if (reply.state === "missing") message = check.missing;
    }
  } catch {
    message = "Check unavailable. Try again.";
  }
  const current =
    epoch === view && generation === token && $(id + "-result") === result;
  finish(current ? message : cancelled);
}
