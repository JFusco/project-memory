const availability = new Map([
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
function desktopSteps() {
  return (
    row(
      "$project-memory-resume",
      "Choose Show tasks, select a task and click Preview. Send once shares the preview with this chat and its model.",
    ) +
    row(
      "$project-memory-save",
      "Update in the same chat. Review changes and removals on your Mac before saving locally. No reference to paste. If unconfirmed, resume in a new chat before retrying.",
    ) +
    row(
      "Separate demo · $project-memory-demo",
      "Uses fixed examples only. Requires separate setup with the Project Memory source code and the Project Memory Review app.",
    )
  );
}
function editorSteps(id) {
  const build = id === "grok-build";
  const steps = build
    ? row(
        "Choose This Mac",
        "Check the model and use one local project folder. Remote workspaces and cloud tasks run elsewhere.",
      ) +
      row(
        "Check Available Tools",
        "Global settings can add tools even in a new folder. Check the list before sharing.",
      )
    : row(
        "Check the folder",
        "Check the model and use one local project folder. Global settings can still apply in a new folder. Cursor Agent, remote workspaces and the Grok Build Agents Window are separate.",
      );
  return (
    steps +
    row(
      "Review a task",
      "If your local chat already has an approved review, confirm the folder before choosing Show tasks. Cancel to keep the preview on this Mac.",
    )
  );
}
function installationCard(id) {
  const { heading, hint } = installations.get(id);
  return (
    panel(
      heading,
      btn("Check installation", id + "-check", "btn main installation-check"),
      '<p id="' +
        id +
        '-result" role="status" class="installation-result">' +
        hint +
        "</p>" +
        (id === "codex-desktop" ? desktopSteps() : editorSteps(id)),
    ) +
    note(
      "No connection tested. This check grants no project access and leaves recording and autosave unchanged.",
    )
  );
}
function clientDetails(id) {
  const terminal = id === "codex" || id === "grok";
  const subtitle =
    id === "codex-desktop"
      ? "Use only in an approved project. Cancel if the six-digit number or folder in the Mac window differs."
      : id === "grok-build"
        ? "Requires Cursor 3.35.11 in Applications."
        : terminal || id === "cursor"
          ? "This test uses no model and won’t open your projects."
          : "No access granted here · Model service unknown";
  const intro = title(
    "Add client",
    appNames.get(id),
    subtitle,
    '<div class="app-actions">' +
      btn("Back", "client-back") +
      btn("Done", "client-done") +
      "</div>",
  );
  if (installations.has(id)) return intro + installationCard(id);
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
