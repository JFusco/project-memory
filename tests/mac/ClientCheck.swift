extension Smoke {
  private static let samples = [
    ("claude", "Claude Code"), ("codex", "Codex CLI"), ("grok", "Grok CLI"),
  ]
  private static let clientRows =
    samples + [
      ("codex-desktop", "Codex Desktop"), ("cursor", "Cursor"), ("grok-build", "Grok Build"),
      ("lm-studio", "LM Studio"), ("gemini", "Gemini for Mac"),
    ]

  static func searchClients(_ query: String, matches: [String]) async throws {
    try await js(
      """
      (() => {
        const input = $('client-search');
        input.focus();
        input.value = '\(query)';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      })()
      """)
    let expected = matches.sorted().joined(separator: ",")
    try await verify(
      """
      Array.from(document.querySelectorAll('#screen button[data-action^=client-]'))
        .filter(b => b.dataset.action !== 'client-done' && b.getClientRects().length)
        .map(b => b.dataset.action.slice(7)).sort().join() === '\(expected)'
      """)
  }

  static func clientEscape() async throws {
    try await js(
      "document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))"
    )
    try await ready()
  }

  static func clientsBeforeProject() async throws {
    try await installationsBeforeProject()
    try await searchClients("ollama", matches: ["claude", "codex"])
    try await searchClients("LM Studio", matches: ["codex", "lm-studio"])
    try await press("client-codex")
    try await screen("Codex CLI", selected: "Client access")
    try await clientEscape()
    try await verify("$('client-search').value === 'LM Studio'")
    try await verify("document.activeElement.dataset.action === 'client-codex'")
    try await searchClients("Grok", matches: ["grok", "grok-build"])
    try await searchClients("Grok CLI", matches: ["grok"])
    try await searchClients("no matching app", matches: [])
    try await searchClients("Gemini", matches: ["gemini"])
    try await cancelPicker("#picker")
    try await screen("Add client", selected: "Client access")
    try await verify("$('client-search').value === 'Gemini'")
    try await press("client-gemini")
    try await cancelPicker("#picker")
    try await screen("Gemini for Mac", selected: "Client access")
    try await verify("!$('client-command')")
    try await clientEscape()
    try await screen("Add client", selected: "Client access")
    try await searchClients("", matches: clientRows.map { $0.0 })
    try await clientEscape()
    try await screen("Client access")
    try await expect("Choose project")
    try await press("add-client")
    try await press("client-done")
    try await screen("Client access")
  }

  private static func selectableCommand(_ id: String, _ name: String) async throws {
    try await expect(id == "claude" ? "/mcp" : "\(name) found the sample tool and disconnected.")
    let command = "'/Applications/Project Memory.app/Contents/Resources/check-\(id).command'"
    try await verify("getComputedStyle($('client-command')).webkitUserSelect !== 'none'")
    try await js("$('client-command').focus()")
    try await verify("document.activeElement === $('client-command')")
    try await verify("getSelection().toString() === \"\(command)\"")
    try await js("getSelection().removeAllRanges()")
    try await click("#client-command")
    try await verify("getSelection().toString() === \"\(command)\"")
    try await js("getSelection().removeAllRanges()")
  }

  private static func checkPrimaryAction() async throws {
    try await verify(
      """
      getComputedStyle(document.querySelector('#screen [data-action=add-client]')).backgroundColor !==
        getComputedStyle(document.querySelector('#screen [data-action=lesson-sources]')).backgroundColor
      """)
  }

  static func clientsWithProject() async throws {
    let table = "JSON.stringify([...document.querySelectorAll('#screen table')].map(t => t.textContent))"
    let before = try await js(table)
    try await checkPrimaryAction()
    try await click("#screen [data-action=add-client]")
    try await screen("Add client", selected: "Client access")
    try await capture("client-picker")
    for (id, name) in clientRows {
      try await press("client-" + id)
      try await screen(name, selected: "Client access")
      if samples.contains(where: { $0.0 == id }) {
        try await capture(id == "claude" ? "claude-code" : id + "-cli")
        try await selectableCommand(id, name)
      } else if let card = installationCards.first(where: { $0.id == id }) {
        try await installationWithProject(card)
      } else {
        try await verify("!$('client-command')")
      }
      try await press("client-back")
      try await screen("Add client", selected: "Client access")
    }
    try await searchClients("ollama", matches: ["claude", "codex"])
    try await click("#picker")
    try await cancelPicker("#projects [data-action=project]")
    try await verify("$('client-search').value === 'ollama'")
    try await searchClients("Test a connection", matches: samples.map { $0.0 })
    for (id, name) in samples {
      try await press("client-" + id)
      try await click("#picker")
      try await cancelPicker("#projects [data-action=project]")
      try await screen(name, selected: "Client access")
      try await selectableCommand(id, name)
      try await press("client-back")
      try await verify("$('client-search').value === 'Test a connection'")
      try await verify("document.activeElement.dataset.action === 'client-\(id)'")
    }
    try await press("client-done")
    try await screen("Client access")
    try await expect("Saved access from Saved")
    try await verify("labels.activity === 'Activity' && !document.body.innerText.includes('Last activity from Activity')")
    guard try await js(table) == before else {
      print("Client access or activity changed after viewing instructions")
      throw Refusal.invalid
    }
  }

  static func compactClients() async throws {
    try await press("2")
    try await checkPrimaryAction()
    for (id, name) in samples {
      try await press("add-client")
      if id == "claude" { try await capture("client-picker-compact-dark") }
      try await press("client-" + id)
      try await screen(name, selected: "Client access")
      try await capture(id == "claude" ? "claude-code-compact-dark" : id + "-cli-compact-dark")
      try await selectableCommand(id, name)
      try await press("client-done")
      try await screen("Client access")
      try await verify("document.activeElement.dataset.action === 'add-client'")
    }
  }

  static func changeProjectFromClients() async throws {
    try await press("saved")
    try await press("activity")
    try await press("2")
    try await press("add-client")
    try await press("client-claude")
    try await click("#picker")
    projectFixture = "Reminders"
    defer { projectFixture = "Calendar" }
    try await click("#projects [data-action=project]")
    try await screen("Lessons")
    try await openProjectSettings()
    try await expect("Reminders")
    try await expect("No folder selected")
    try await press("2")
    try await screen("Client access")
    try await verify("!$('client-command') && !$('client-search')")
    try await verify("!document.body.innerText.includes('1 recipient')")
    try await press("add-client")
    try await closeProject()
    try await verify("!$('client-search') && !document.body.innerText.includes('Reminders')")
    try await press("2")
    try await screen("Client access")
    try await expect("Choose project")
    try await press("6")
    try await screen("Lessons")
  }
}
