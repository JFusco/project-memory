import AppKit

extension Smoke {
  // The test bundle cannot manage the installed roster. Display a synthetic
  // preview using the same controller, with no call to an enrollment engine.
  static func proposalSettingsCheck() async throws {
    try await press("1")
    try await expect("Calendar review")
    guard let space = host.window.contentView as? LessonWorkspace, space.editor == nil,
      let current = host.bridge?.enrollmentSelection, let root = current.checkout,
      let saved = current.saved, let setupId = current.checkoutID else { throw Refusal.invalid }
    let panel = ProposalSettings(host, frame: space.bounds)
    guard let path = panel.setupPath, path == (try? ProposalEnrollment.path(root.path))
    else { throw Refusal.invalid }
    host.sources = panel
    host.web.isHidden = true
    defer { panel.detach() }
    space.addSubview(panel.view)
    panel.currentPath = path
    panel.source = try ProposalEnrollment.path(saved.path)
    panel.builds = ["claude": String(repeating: "a", count: 64), "grok": String(repeating: "b", count: 64)]
    let report = ProposalEnrollment(token: String(repeating: "d", count: 64),
      state: "client-changed", checkout: path, setupId: setupId,
      denialOnly: false, learning: true, active: ["claude"], related: [], missing: [], paused: ["claude"], affected: [])
    panel.report = report
    panel.populate(report)
    let view = panel.view
    for action in ["apply", "requalify", "revoke"] {
      let message = ProposalSettings.confirmation(action, state: "client-changed")
      let ready = ProposalSettings.confirmation(action, state: "ready")
      let expected = action == "revoke" ? "Change confirmed. Learning is on"
        : "Change confirmed. Restart the selected clients to use this permission. Learning is on"
      guard message.contains("A client changed"), message.contains("Restart") == (action != "revoke"),
        ready == expected
      else { throw Refusal.invalid }
    }
    view.operation.selectItem(at: 0)
    panel.reset()
    guard !view.clients[0].isEnabled, view.clients[4].isEnabled else { throw Refusal.invalid }
    space.layoutSubtreeIfNeeded()
    host.window.makeKeyAndOrderFront(nil)
    try await pause()
    view.operation.selectItem(at: 2)
    panel.reset()
    guard view.clients[0].isEnabled, !view.clients[4].isEnabled else { throw Refusal.invalid }
    view.clients[0].state = .on
    panel.render()
    guard view.primary.isEnabled else { throw Refusal.invalid }
    try await capture("lesson-source-paused")
    panel.advance()
    guard panel.confirming, view.confirm.isEnabled, view.status.stringValue.contains("restart this client"),
      ProposalSettings.actions[0].detail.contains("Restart the selected clients")
    else { throw Refusal.invalid }
    try await capture("lesson-source-renew")
    view.operation.selectItem(at: 5)
    panel.reset()
    guard view.states[4].stringValue == "Installed", view.states[2].stringValue == "Unavailable",
      view.help.stringValue.contains("doesn’t confirm a connection"),
      view.states[0].stringValue == "Approval paused", view.primary.isEnabled,
      !view.confirm.isEnabled, view.confirm.isHidden, !view.clients[2].isEnabled
    else { throw Refusal.invalid }
    let target = view.primary.frame
    panel.advance()
    panel.advance()
    guard panel.confirming, !panel.busy, panel.job == nil, !view.primary.isEnabled,
      view.primary.isHidden, !view.confirm.isHidden, view.confirm.isEnabled,
      !view.confirm.frame.intersects(target), view.cancel.frame.intersects(target),
      host.window.firstResponder === view.cancel, view.status.stringValue.contains("Permanently delete")
    else { throw Refusal.invalid }
    panel.reset()
    panel.commitChoice()
    guard !panel.confirming, !panel.busy, panel.job == nil, view.confirm.isHidden
    else { throw Refusal.invalid }

    let interrupted = ProposalEnrollment(token: report.token, state: "enrollment-incomplete",
      checkout: path, setupId: report.setupId, denialOnly: false,
      learning: true, active: ["claude"], related: [], missing: [], paused: [], affected: ["grok"])
    panel.report = interrupted
    panel.populate(interrupted)
    panel.reset()
    guard view.operation.indexOfSelectedItem == 3,
      !panel.allows("apply"), !panel.allows("revoke"), !panel.allows("requalify"),
      view.clients[4].isEnabled, !view.clients[0].isEnabled, !view.clients[1].isEnabled,
      view.states[4].stringValue == "Incomplete permission", !view.primary.isEnabled
    else { throw Refusal.invalid }
    view.clients[4].state = .on
    panel.render()
    guard view.primary.isEnabled else { throw Refusal.invalid }
    panel.advance()
    guard panel.confirming, view.confirm.isEnabled else { throw Refusal.invalid }
    panel.reset()
    let elsewhere = ProposalEnrollment(token: report.token, state: "enrollment-incomplete",
      checkout: path, setupId: report.setupId, denialOnly: false,
      learning: true, active: ["claude"], related: [path + "-linked"], missing: [], paused: [], affected: [])
    panel.report = elsewhere
    panel.populate(elsewhere)
    panel.reset()
    guard !panel.allows("reconcile"), !view.primary.isEnabled, !view.confirm.isEnabled,
      view.clients.allSatisfy({ !$0.isEnabled }) else { throw Refusal.invalid }

    let restored = ProposalEnrollment(token: report.token, state: "store-changed",
      checkout: path, setupId: report.setupId, denialOnly: true,
      learning: true, active: ["claude"], related: [], missing: [], paused: ["claude"], affected: ["claude"])
    panel.report = restored
    panel.populate(restored)
    panel.reset()
    view.clients[0].state = .on
    panel.render()
    guard view.primary.isEnabled, view.detail.string.contains("installation approvals"),
      view.detail.string.contains("Stored copies remain untouched.") else { throw Refusal.invalid }
    panel.advance()
    guard panel.confirming, view.confirm.isEnabled,
      view.status.stringValue.contains("installation approvals"),
      view.status.stringValue.contains("Stored copies remain untouched.") else { throw Refusal.invalid }
    panel.reset()

    // After revoking a missing related checkout, Setup remains selectable.
    let sibling = path + "-linked"
    panel.currentPath = sibling
    let removed = ProposalEnrollment(token: report.token, state: "checkout-missing",
      checkout: sibling, setupId: report.setupId, denialOnly: true,
      learning: true, active: [], related: [], missing: [], paused: [], affected: [])
    panel.report = removed
    panel.populate(removed)
    panel.reset()
    guard view.target.itemArray.compactMap({ $0.representedObject as? String }) == [sibling, path],
      view.target.isEnabled, !view.target.isHidden, !panel.allows("withdraw")
    else { throw Refusal.invalid }
    view.target.selectItem(at: 1)
    guard view.target.selectedItem?.representedObject as? String == path else { throw Refusal.invalid }

    // A previously established Setup checkout can disappear while the saved
    // folder survives. Only a fresh denial preview remains actionable.
    panel.currentPath = path
    panel.setupId = report.setupId
    let moved = path + "-missing-test"
    try FileManager.default.moveItem(atPath: path, toPath: moved)
    do {
      defer { try? FileManager.default.moveItem(atPath: moved, toPath: path) }
      guard panel.live, !panel.allows("apply"), !panel.allows("enable"),
        !panel.allows("requalify"), !panel.allows("withdraw") else { throw Refusal.invalid }
      let missing = ProposalEnrollment(token: report.token, state: "checkout-missing",
        checkout: path, setupId: report.setupId, denialOnly: true,
        learning: true, active: ["claude"], related: [], missing: [path], paused: [], affected: [])
      panel.report = missing
      panel.populate(missing)
      panel.reset()
      view.clients[0].state = .on
      panel.render()
      guard view.refresh.isEnabled, view.primary.isEnabled, panel.allows("revoke"),
        view.detail.string.contains("delete their pending copies")
      else { throw Refusal.invalid }
      panel.advance()
      guard panel.confirming, view.confirm.isEnabled, panel.job == nil,
        view.status.stringValue.contains("delete their pending copies") else { throw Refusal.invalid }
      panel.reset()
    }

    print("Checked changed, missing and revoked Lesson Sources")
    let before = try await js("generation")
    panel.detach()
    guard host.web.isHidden == false, try await js("generation") == before
    else { throw Refusal.invalid }

    // Exercise the native return path on a Lessons screen. A synthetic
    // marker stands in for a previously displayed private card.
    try await press("6")
    try await screen("Lessons")
    let next = ProposalSettings(host, frame: space.bounds)
    host.sources = next
    host.web.isHidden = true
    space.addSubview(next.view)
    try await js("screenRoot.innerHTML='<p id=old-approval-card>Old private card</p>'")
    let generation = try await js("generation")
    next.changedLessons = true
    next.detach()
    for _ in 0..<100 {
      if !host.web.isHidden { break }
      try await pause(50)
    }
    guard !host.web.isHidden else { throw Refusal.invalid }
    // Old content must disappear immediately on return. The new heading
    // appears only after the asynchronous refresh finishes.
    try await verify("!document.querySelector('#old-approval-card')")
    try await ready()
    try await screen("Lessons")
    guard try await js("generation") != generation else { throw Refusal.invalid }
    print("Returned to refreshed Lessons without previous content")
  }
}
