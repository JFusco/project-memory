extension Smoke {
  private static let cursor = InstallationCard(
    id: "cursor", name: "Cursor", action: "cursorInstallation", fixture: editor,
    initial: "Looks for Cursor 3.35.11 in Applications",
    missing: "Cursor wasn’t found in Applications",
    unverified: "Couldn’t verify Cursor 3.35.11", found: "Cursor 3.35.11 found")
  private static let grokBuild = InstallationCard(
    id: "grok-build", name: "Grok Build", action: "grokBuildInstallation", fixture: buildLauncher,
    initial: "Looks for the Grok Build launcher without opening the app",
    missing: "Cursor wasn’t found in Applications",
    unverified: "Couldn’t verify the Grok Build launcher", found: "Grok Build launcher found")
  static let installationCards = [cursor, grokBuild]

  static func installationsBeforeProject() async throws {
    try await click("#screen [data-action=add-client]")
    try await screen("Add client", selected: "Connections")
    for card in installationCards {
      try await searchClients(card.name, matches: [card.id])
      try await chooseWithKeyboard(card)
      try await installationStatus(card, card.initial)
      if card.id == "cursor" {
        try await expect("Grok Build Agents Window")
      } else {
        try await expect("Requires Cursor 3.35.11 in Applications")
        try await expect("Choose This Mac")
        try await expect("Available Tools")
      }
      try await expect("No connection tested")
      try await checkRejected(card, "generation: generation - 1")
      try await checkRejected(card, "generation, path: 'Other.app'")
      for (state, copy) in [("missing", card.missing), ("unverified", card.unverified)] {
        card.fixture.prepare(state)
        try await press(card.id + "-check")
        try await installationStatus(card, copy)
        try await capture(card.id + "-" + state)
      }

      try await startInstallationCheck(card)
      try await clientEscape()
      try await screen("Add client", selected: "Connections")
      try await verify("$('client-search').value === '\(card.name)'")
      try await verify("document.activeElement.dataset.action === 'client-\(card.id)'")
      try await press("client-" + card.id)
      card.fixture.release()
      try await pause()
      try await installationStatus(card, card.initial)
      try await press("client-back")
      try await verify("document.activeElement.dataset.action === 'client-\(card.id)'")
    }
    try await searchClients("Check installation", matches: ["cursor", "grok-build"])
    try await switchInstallations(from: cursor, to: grokBuild)
    try await switchInstallations(from: grokBuild, to: cursor)
  }

  private static func switchInstallations(from old: InstallationCard, to next: InstallationCard)
    async throws
  {
    try await press("client-" + old.id)
    try await startInstallationCheck(old)
    try await press("client-back")
    try await press("client-" + next.id)
    try await screen(next.name, selected: "Connections")
    try await installationStatus(next, next.initial)
    try await checkRejected(next, "generation")
    old.fixture.release()
    try await pause()
    try await installationStatus(next, next.initial)
    try await verify("!$('\(old.id)-result') && !document.body.innerText.includes('\(old.found)')")
    try await press("client-back")
  }

  static func installationWithProject(_ card: InstallationCard) async throws {
    try await installationStatus(card, card.initial)
    try await startInstallationCheck(card)
    try await click("#picker")
    try await cancelPicker("#projects [data-action=project]")
    try await installationStatus(card, "Check cancelled")
    try await press(card.id + "-check")
    try await installationStatus(card, "Check unavailable")
    card.fixture.release()
    try await pause()
    try await verifyInstallation(card, captureAs: card.id)
    try await click("#picker")
    try await cancelPicker("#projects [data-action=project]")
    try await screen(card.name, selected: "Connections")
    try await installationStatus(card, card.found)
  }

  static func compactInstallations(_ suffix: String) async throws {
    try await verify("innerWidth === 880 && innerHeight === 640")
    for card in installationCards {
      try await press("add-client")
      try await press("client-" + card.id)
      try await installationStatus(card, card.initial)
      try await verifyInstallation(card, captureAs: card.id + "-" + suffix)
      try await press("client-done")
      try await screen("Connections")
      try await verify(
        "!$('\(card.id)-result') && document.activeElement.dataset.action === 'add-client'")
    }
  }
}
