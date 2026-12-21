const availability = new Map([
  [
    "codex-desktop",
    [
      "Reviewed saves",
      "If you’ve already set up Project Memory in Codex Desktop, use Resume a saved task or Save a task. Review the project and changes in the Mac window.",
      "A connection test for Codex Desktop isn’t available here yet.",
    ],
  ],
  [
    "grok-build",
    [
      "Local window",
      "Choose This Mac in the Agents Window. A remote workspace or a cloud task runs elsewhere.",
      "A connection test for Grok Build isn’t available here yet.",
    ],
  ],
  [
    "lm-studio",
    [
      "Local models",
      "LM Studio can run a model for Codex CLI. Its own chat app also supports local tools.",
      "Project Memory hasn’t been tested in LM Studio chat. No project access is available here.",
    ],
  ],
  [
    "gemini",
    [
      "Local connection unavailable",
      "Google’s custom app setup uses a server address for web and mobile. Project Memory keeps its data on this Mac.",
      "We haven’t verified a way for Gemini for Mac to connect locally.",
    ],
  ],
]);
function terminalCommand(file) {
  return (
    '<div class="command-block"><h3>1. Run this in Terminal</h3>' +
    '<code id="client-command" tabindex="0">\'/Applications/Project Memory.app/Contents/Resources/' +
    file +
    "'</code>" +
    "<small>Click or tab to the command to select it. Press ⌘C, paste it in Terminal and press Return.</small></div>"
  );
}
function terminalCheck(id) {
  const grok = id === "grok";
  const requirement = grok
    ? "Grok CLI 2.0.25 at ~/.grok/bin/grok. For the Agents Window, choose Grok Build."
    : "Codex CLI 0.177.3 installed with npm.";
  return (
    panel(
      "Try a temporary connection",
      "",
      "<p>You’ll need Git, Project Memory in Applications and " +
        requirement +
        " No sign-in or chat is needed.</p>" +
        terminalCommand("check-" + id + ".command") +
        row(
          "2. Check the result",
          "The test checks for one tool named baseline in an empty project. It disconnects automatically. Look for “" +
            appNames.get(id) +
            " found the sample tool and disconnected.”",
        ) +
        row(
          "Stop early",
          "Press Control-C to cancel. If the sample changed or is still in use, Terminal shows where it was kept.",
        ),
    ) +
    note(
      grok
        ? "Recording stays off because events can come from background work or another app. Autosave stays off because the test has no access to your tasks."
        : "Codex CLI is the app. Ollama and LM Studio can run models for it. This test uses neither and leaves recording and autosave off.",
    )
  );
}
function claudeCheck() {
  return (
    panel(
      "Try a temporary connection",
      "",
      "<p>You’ll need Git, Project Memory in Applications and the native Claude Code installer (2.1.353 or later). This test uses an empty project.</p>" +
        terminalCommand("check-claude.command") +
        row(
          "2. Check the connection",
          "Only trust the temporary sample folder. Run /mcp and open project_memory_baseline. Look for Connected and one tool named baseline. Don’t sign in or enter a prompt.",
        ) +
        row(
          "3. Disconnect",
          "Press Escape to return to the prompt, then Control-C twice. Look for “Sample removed” in Terminal.",
        ),
    ) +
    note(
      "The test leaves recording and autosave off. If you use Ollama, check whether your model runs locally or in the cloud before sharing work.",
    )
  );
}
function cursorCard() {
  return (
    panel(
      "Local editor",
      btn("Check installation", "cursor-check", "btn main"),
      '<p id="cursor-result" role="status">Looks for Cursor 3.35.11 in Applications.</p>' +
        row(
          "Check the folder",
          "Check the model and use one local project folder. Global settings can still apply in a new folder. Cursor Agent, remote workspaces and the Grok Build Agents Window are separate.",
        ) +
        row(
          "Review a task",
          "If your local chat already has an approved review, confirm the folder before choosing Show tasks. Cancel to keep the preview on this Mac.",
        ),
    ) +
    note(
      "No connection tested. This check grants no project access and leaves recording and autosave unchanged.",
    )
  );
}
function clientDetails(id) {
  const terminal = id === "codex" || id === "grok";
  const intro = title(
    "Add client",
    appNames.get(id),
    terminal || id === "cursor"
      ? "This test uses no model and won’t open your projects."
      : "No access granted here · Model service unknown",
    '<div class="app-actions">' +
      btn("Back", "client-back") +
      btn("Done", "client-done") +
      "</div>",
  );
  if (id === "cursor") return intro + cursorCard();
  if (id === "claude") return intro + claudeCheck();
  if (terminal) return intro + terminalCheck(id);
  const [name, body, next] = availability.get(id);
  return (
    intro +
    panel(name, "", "<p>" + body + "</p>" + row("Availability", next)) +
    note(
      "These instructions leave project access, recording and autosave unchanged.",
    )
  );
}
