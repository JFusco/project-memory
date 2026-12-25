import AppKit

extension Smoke {
  static func lateProjectRead() async throws {
    guard let bridge = host.bridge, let token = Int(try await js("generation")),
      bridge.review.workspace?.unassignedView == nil,
      try await bridge.handle(["action": "catalog", "generation": token])["value"] != nil
    else { throw Refusal.invalid }
    try await interruptReader(bridge, token: token)
    try await press("refresh")
    try await expect("Calendar review")
  }

  // Enqueue the section on the same actor. It can enter only after
  // the project request suspends to wait for its disposable reader.
  private static func interruptReader(_ bridge: Bridge, token: Int) async throws {
    let section = Task { @MainActor in
      try await bridge.handle(["action": "lessonSection", "generation": token, "dark": true])
    }
    let late = try? await bridge.handle(["action": "catalog", "generation": token])
    guard try await section.value.isEmpty, late == nil,
      bridge.review.workspace?.unassignedView?.inline == true,
      (try? await bridge.handle(["action": "catalog", "generation": token])) == nil
    else { print("A late catalog read crossed into Desktop drafts"); throw Refusal.invalid }
  }
}

extension Smoke {
  static func compareProjects() async throws {
    guard let bridge = host.bridge, let token = Int(try await js("generation")) else { throw Refusal.invalid }
    for action in ["projectTotals", "projectClients", "projectDirectory"] {
      guard (try? await bridge.handle(["action": action, "generation": token, "source": "default"])) == nil,
        (try? await bridge.handle(["action": action, "generation": token - 1])) == nil
      else { throw Refusal.invalid }
    }
    let navigation = Task { @MainActor in try await bridge.handle(["action": "view"]) }
    let stale = try? await bridge.handle(["action": "projectTotals", "generation": token])
    _ = try await navigation.value
    guard stale == nil else { throw Refusal.invalid }
    try await press("0")
    try await verify("""
      snapshot.projects.value.length === 1 && snapshot.projects.value[0].value.totals.total > 0 &&
      !/links|topics|checkoutId|revisionId|stamp|Saved/.test(JSON.stringify(snapshot.projects)) &&
      !$('screen').querySelector('table button')
    """)
    try await capture("project-totals")
    try await press("4")
    try await verify("""
      snapshot.projects.value[0].value.length === 5 && !JSON.stringify(snapshot).includes('codex-desktop')
      && snapshot.projects.automatic[0].value.length === 5
      && document.querySelectorAll('tbody tr').length === 2
    """)
    try await press("by-client")
    try await verify("document.querySelectorAll('tbody tr').length === 10")
    try await press("by-project")
    try await click("#screen [data-action='2']")
    try await verify("labels.saved === 'Saved' && labels.activity === 'Activity'")
    try await openProjectSettings()
    try await checkWindowFolders()
  }

  private static func checkWindowFolders() async throws {
    let list = WindowProjects(home: root.appendingPathComponent("EmptyHome").path)
    let source = try Folder(root.appendingPathComponent("Activity"))
    let contents = URL(fileURLWithPath: args[1])
    func rows() async throws -> [Object] {
      let reply = try await list.compare("projectClients", contents: contents) { true }
      guard let result = reply["value"] as? [Object] else { throw Refusal.invalid }
      return result
    }
    let checkout = try Folder(root.appendingPathComponent("Calendar"))
    let live = Selection(checkout: checkout, activity: source)
    let sibling = Selection(checkout: try Folder(root.appendingPathComponent("Reminders")), activity: source)
    list.remember(live)
    list.remember(live)
    list.remember(sibling)
    let directory = try await list.compare("projectDirectory", contents: contents) { true }
    guard (directory["value"] as? [Object])?.isEmpty == true,
      (directory["automatic"] as? [Object])?.isEmpty == true else { throw Refusal.invalid }
    let pair = try await rows()
    guard pair.count == 2, pair.allSatisfy({ ($0["value"] as? [Object])?.count == 5 }) else { throw Refusal.invalid }
    list.remember(sibling, closing: true)
    list.remember(Selection(checkout: checkout, activity: source, checkoutID: String(repeating: "0", count: 64)))
    let changed = try await rows()
    guard changed.count == 1, changed[0]["state"] as? String == "checkout-changed" else { throw Refusal.invalid }
    list.clear()
    guard try await rows().isEmpty else { throw Refusal.invalid }
  }
}
