const availability = new Map([
  [
    "codex",
    [
      "Use Codex in Terminal",
      "Codex CLI can use Ollama or LM Studio. Check which service runs the model before sharing any work.",
      "A Project Memory connection test for Codex CLI isn’t available here yet.",
    ],
  ],
  [
    "codex-desktop",
    [
      "Reviewed saves",
      "If you’ve already set up Project Memory in Codex Desktop, use Resume a saved task or Save a task. Review the project and changes in the Mac window.",
      "A connection test for Codex Desktop isn’t available here yet.",
    ],
  ],
  [
    "cursor",
    [
      "Local editor",
      "Check which folder and model are open in the editor. Remote workspaces need a separate check.",
      "A connection test for Cursor isn’t available here yet.",
    ],
  ],
  [
    "grok",
    [
      "Use Grok in Terminal",
      "Grok CLI and Grok Build run in different places. Choose Grok Build for the Agents Window.",
      "A connection test for Grok CLI isn’t available here yet.",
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
function claudeCheck() {
  return (
    panel(
      "Try a temporary connection",
      "",
      "<p>You’ll need Git, Project Memory in Applications and the native Claude Code installer (2.1.353 or later). This test uses an empty project.</p>" +
        '<div class="command-block"><h3>1. Run this in Terminal</h3>' +
        '<code id="client-command" tabindex="0">\'/Applications/Project Memory.app/Contents/Resources/check-claude.command\'</code>' +
        "<small>Click or tab to the command to select it. Press ⌘C, paste it in Terminal and press Return.</small></div>" +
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
function clientDetails(id) {
  const intro = title(
    "Add client",
    appNames.get(id),
    "No access granted here · Model service unknown",
    '<div class="app-actions">' +
      btn("Back", "client-back") +
      btn("Done", "client-done") +
      "</div>",
  );
  if (id === "claude") return intro + claudeCheck();
  const [name, body, next] = availability.get(id);
  return (
    intro +
    panel(name, "", "<p>" + body + "</p>" + row("Availability", next)) +
    note(
      "These instructions leave project access, recording and autosave unchanged.",
    )
  );
}
