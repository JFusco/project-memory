import AppKit

extension Smoke {
  static func checkSourceFocus(_ view: LessonPanelSurface, through item: NSView) throws {
    for forward in [true, false] {
      host.window.makeFirstResponder(view.back)
      var reached = false
      for _ in 0..<24 {
        if forward { host.window.selectNextKeyView(nil) } else { host.window.selectPreviousKeyView(nil) }
        guard let key = host.window.firstResponder as? NSView, key.isDescendant(of: view)
        else { throw Refusal.invalid }
        if key === item { reached = true }
        if key === view.back { break }
      }
      guard reached, host.window.firstResponder === view.back else { throw Refusal.invalid }
    }
  }

  static func sourcesMenuCheck() async throws {
    guard let bridge = host.bridge else { throw Refusal.invalid }
    host.window.makeFirstResponder(host.web)
    let automatic = host.window.autorecalculatesKeyViewLoop
    // A failed theme preference must not block the native menu or its Back button.
    try await js("Object.defineProperty(document.body, 'classList', { configurable: true, get() { throw Error() } })")
    host.openLessonSources()
    for _ in 0..<100 {
      if host.sources != nil { break }
      try await pause(50)
    }
    try await js("delete document.body.classList")
    guard let panel = host.sources, host.window.firstResponder === panel.view.back,
      !host.web.acceptsFirstResponder, !host.web.canBecomeKeyView
    else { throw Refusal.invalid }
    guard (try? await bridge.handle(["action": "refresh"])) == nil else { throw Refusal.invalid }
    try await desktopRecoveryCheck(panel)
    panel.detach()
    guard host.sources == nil, host.window.autorecalculatesKeyViewLoop == automatic,
      (try? await bridge.handle(["action": "refresh"])) != nil else { throw Refusal.invalid }
    try await js("void visit('refresh')")
    try await ready()
    try await sourcesShortcut()
    print("Checked the Lesson Sources menu and Connections shortcut, keyboard focus and bridge isolation")
  }

  // Do not treat an inactive window as a successful permission preview.
  static func waitForSourcesWindow() async throws {
    for attempt in 0..<600 {
      if host.window.isKeyWindow && host.window.occlusionState.contains(.visible) { return }
      if attempt == 0 {
        print("Waiting for the foreground Lesson Sources test window")
        NSApp.activate()
        host.window.makeKeyAndOrderFront(nil)
      }
      try await pause(100)
    }
    print("Lesson Sources never received foreground focus")
    throw Refusal.invalid
  }

  // The test bundle cannot manage the installed roster. Display a synthetic
  // preview using the same controller, with no call to an enrollment engine.
  static func proposalSettingsCheck() async throws {
    try await press("1")
    try await expect("Calendar review")
    guard let space = host.window.contentView as? LessonWorkspace, space.editor == nil,
      let current = host.bridge?.enrollmentSelection, let root = current.checkout,
      let saved = current.saved, let setupId = current.checkoutID else { throw Refusal.invalid }
    let panel = ProposalSettings(host, frame: space.bounds, dark: true)
    guard let path = panel.setupPath, path == (try? ProposalEnrollment.path(root.path))
    else { throw Refusal.invalid }
    host.sources = panel
    defer { panel.detach() }
    space.showSources(panel.view)
    panel.currentPath = path
    panel.source = try ProposalEnrollment.path(saved.path)
    let installed = ["claude": String(repeating: "a", count: 64), "grok": String(repeating: "b", count: 64)]
    panel.builds = installed
    let report = ProposalEnrollment(token: String(repeating: "d", count: 64),
      state: "client-changed", checkout: path, setupId: setupId,
      denialOnly: false, learning: true, active: ["claude"], related: [], missing: [], paused: ["claude"], affected: [])
    panel.report = report
    panel.populate(report)
    let view = panel.view
    view.paths(path, panel.source)
    guard space.sourceView === view, !host.web.isHidden,
      view.scope.text.string.hasSuffix(path), view.folder.text.string.hasSuffix(panel.source),
      view.operation.controlSize == .large, view.target.controlSize == .large,
      !view.detail.isEditable, !view.detail.isBordered, view.frame.minX > 0,
      [view.detail, view.help, view.status].allSatisfy({ $0.lineBreakMode == .byWordWrapping })
    else { throw Refusal.invalid }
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
    guard view.operation.frame.height - 8 == LessonPanelColors.height,
      view.operation.frame.maxY <= view.detail.frame.minY else { throw Refusal.invalid }
    host.window.makeKeyAndOrderFront(nil)
    try await pause()
    view.operation.selectItem(at: 2)
    panel.reset()
    guard view.clients[0].isEnabled, !view.clients[4].isEnabled else { throw Refusal.invalid }
    view.clients[0].state = .on
    panel.render()
    guard view.primary.isEnabled else { throw Refusal.invalid }
    try await waitForSourcesWindow()
    try checkSourceFocus(view, through: view.clients[0])
    host.window.makeFirstResponder(view.operation)
    try await capture("lesson-source-paused")
    try await desktopSettingsCheck(panel)
    try await waitForSourcesWindow()
    panel.advance()
    guard panel.confirming, view.confirm.isEnabled, view.status.stringValue.contains("restart this client"),
      ProposalSettings.actions[0].detail.contains("Restart the selected clients")
    else { throw Refusal.invalid }
    try await capture("lesson-source-renew")
    try checkSourceFocus(view, through: view.confirm)
    view.operation.selectItem(at: 5)
    panel.reset()
    guard view.states[4].stringValue == "Installed", view.states[2].stringValue == "See Desktop drafts",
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
    guard view.primary.isEnabled, view.detail.stringValue.contains("installation approvals"),
      view.detail.stringValue.contains("Stored copies remain untouched.") else { throw Refusal.invalid }
    panel.advance()
    guard panel.confirming, view.confirm.isEnabled,
      view.status.stringValue.contains("installation approvals"),
      view.status.stringValue.contains("Stored copies remain untouched.") else { throw Refusal.invalid }
    panel.reset()

    // After revoking a missing related checkout, Setup remains selectable.
    let sibling = path + "-linked"
    panel.currentPath = sibling
    view.paths(sibling, panel.source)
    view.layoutSubtreeIfNeeded()
    guard view.scope.text.string.hasSuffix(sibling),
      view.scope.text.textContainer?.containerSize.width == view.scope.contentSize.width
    else { throw Refusal.invalid }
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
    view.paths(path, panel.source)
    panel.setupId = report.setupId
    panel.report = report
    panel.populate(report)
    panel.reset()
    try checkSourceFocus(view, through: view.clients[4])
    guard host.window.makeFirstResponder(view.operation) else { throw Refusal.invalid }
    view.clients[4].performClick(nil)
    guard view.clients[4].state == .on, view.primary.isEnabled else { throw Refusal.invalid }
    try await waitForSourcesWindow()
    panel.advance()
    guard panel.confirming, view.confirm.isEnabled else { throw Refusal.invalid }
    try checkSourceFocus(view, through: view.confirm)
    let moved = path + "-missing-test"
    try FileManager.default.moveItem(atPath: path, toPath: moved)
    do {
      defer { try? FileManager.default.moveItem(atPath: moved, toPath: path) }
      guard panel.live, !panel.allows("apply"), !panel.allows("enable"),
        !panel.allows("requalify"), !panel.allows("withdraw") else { throw Refusal.invalid }
      panel.commitChoice()
      guard !panel.confirming, panel.report == nil, panel.job == nil, !view.confirm.isEnabled,
        view.detail.stringValue.contains("Refresh before choosing") else { throw Refusal.invalid }
      let missing = ProposalEnrollment(token: report.token, state: "checkout-missing",
        checkout: path, setupId: report.setupId, denialOnly: true,
        learning: true, active: ["claude"], related: [], missing: [path], paused: [], affected: [])
      panel.report = missing
      panel.populate(missing)
      panel.reset()
      view.clients[0].state = .on
      panel.render()
      guard view.refresh.isEnabled, view.primary.isEnabled, panel.allows("revoke"),
        view.detail.stringValue.contains("delete their pending copies")
      else { throw Refusal.invalid }
      panel.advance()
      guard panel.confirming, view.confirm.isEnabled, panel.job == nil,
        view.status.stringValue.contains("delete their pending copies") else { throw Refusal.invalid }
      panel.reset()
    }

    // A checkout can also disappear after Preview is enabled, before it is pressed.
    panel.report = report
    panel.builds = installed
    panel.populate(report)
    panel.reset()
    view.clients[4].performClick(nil)
    guard panel.live, !panel.confirming, view.clients[4].state == .on, view.primary.isEnabled
    else { throw Refusal.invalid }
    try await waitForSourcesWindow()
    try FileManager.default.moveItem(atPath: path, toPath: moved)
    do {
      defer { try? FileManager.default.moveItem(atPath: moved, toPath: path) }
      guard panel.live, !panel.allows("apply") else { throw Refusal.invalid }
      panel.advance()
      guard panel.live, !panel.confirming, !panel.busy, panel.report == nil, panel.job == nil,
        !view.confirm.isEnabled, view.refresh.isEnabled,
        view.detail.stringValue.contains("The checkout changed. Refresh before choosing")
      else { throw Refusal.invalid }
    }

    // Losing the saved folder invalidates even a pinned checkout. Both enabled
    // actions must clear the stale report and explain how to recover in Setup.
    let movedSaved = saved.path + "-missing-test"
    for confirm in [true, false] {
      panel.report = report
      panel.builds = installed
      panel.populate(report)
      panel.reset()
      view.clients[4].performClick(nil)
      guard panel.live, !panel.confirming, view.clients[4].state == .on, view.primary.isEnabled
      else { throw Refusal.invalid }
      try await waitForSourcesWindow()
      if confirm {
        panel.advance()
        guard panel.confirming, view.confirm.isEnabled else { throw Refusal.invalid }
      }
      try FileManager.default.moveItem(atPath: saved.path, toPath: movedSaved)
      defer { try? FileManager.default.moveItem(atPath: movedSaved, toPath: saved.path) }
      guard !panel.live else { throw Refusal.invalid }
      if confirm { panel.commitChoice() } else { panel.advance() }
      if confirm { try await capture("lesson-source-folder-moved") }
      guard !panel.confirming, !panel.busy, panel.report == nil, panel.job == nil,
        !view.confirm.isEnabled, !view.primary.isEnabled, !view.refresh.isEnabled,
        view.detail.stringValue.contains("in Project settings, then open Lesson Sources again.")
      else { throw Refusal.invalid }
    }
    guard panel.live else { throw Refusal.invalid }

    // A prior removal-only report must not survive a change in checkout availability.
    for reRender in [false, true] {
      panel.report = restored
      panel.builds = installed
      panel.populate(restored)
      panel.reset()
      view.clients[0].performClick(nil)
      guard panel.live, view.primary.isEnabled else { throw Refusal.invalid }
      if !reRender {
        try await waitForSourcesWindow()
        panel.advance()
        guard panel.confirming, view.confirm.isEnabled else { throw Refusal.invalid }
      }
      try FileManager.default.moveItem(atPath: path, toPath: moved)
      defer { try? FileManager.default.moveItem(atPath: moved, toPath: path) }
      if reRender { panel.render() } else { panel.commitChoice() }
      guard panel.live, !panel.confirming, !panel.busy, panel.report == nil, panel.job == nil,
        view.refresh.isEnabled, !view.primary.isEnabled, !view.confirm.isEnabled,
        view.detail.stringValue.contains("The checkout changed. Refresh before choosing")
      else { throw Refusal.invalid }
    }

    // A busy confirmation must not start a channel after its saved folder disappears.
    panel.report = report
    panel.builds = installed
    panel.populate(report)
    panel.reset()
    view.clients[4].performClick(nil)
    try await waitForSourcesWindow()
    panel.advance()
    guard panel.confirming, view.confirm.isEnabled, panel.live else { throw Refusal.invalid }
    panel.commitChoice()
    guard panel.busy else { throw Refusal.invalid }
    try FileManager.default.moveItem(atPath: saved.path, toPath: movedSaved)
    do {
      defer { try? FileManager.default.moveItem(atPath: movedSaved, toPath: saved.path) }
      for _ in 0..<200 {
        if !panel.busy { break }
        try await pause(50)
      }
      guard panel.job == nil, !panel.busy, !panel.confirming, panel.report == nil,
        !view.refresh.isEnabled, !view.confirm.isEnabled, !view.primary.isEnabled,
        host.window.firstResponder === view.back
      else { throw Refusal.invalid }
      guard view.detail.stringValue.contains("Project settings"), !view.detail.stringValue.contains("Refresh"),
        view.status.stringValue.contains("unconfirmed"), !panel.changedLessons else { throw Refusal.invalid }
      try await capture("lesson-source-status-interrupted")
    }
    guard panel.live else { throw Refusal.invalid }
    print("Checked changed, missing and revoked Lesson Sources")
    let before = try await js("generation")
    panel.detach()
    guard host.web.isHidden == false, try await js("generation") == before
    else { throw Refusal.invalid }

    try FileManager.default.moveItem(atPath: path, toPath: moved)
    do {
      defer { try? FileManager.default.moveItem(atPath: moved, toPath: path) }
      let pinned = ProposalSettings(host, frame: space.bounds, dark: true)
      host.sources = pinned
      space.showSources(pinned.view)
      guard pinned.setupPath == path, pinned.live else { throw Refusal.invalid }
      guard let physical = pinned.setupPath else { throw Refusal.invalid }
      pinned.currentPath = physical
      pinned.source = panel.source
      let removal = ProposalEnrollment(token: report.token, state: "checkout-missing",
        checkout: physical, setupId: report.setupId, denialOnly: true,
        learning: true, active: ["claude"], related: [], missing: [path], paused: [], affected: [])
      pinned.report = removal
      pinned.populate(removal)
      pinned.reset()
      guard pinned.allows("revoke"), !pinned.allows("apply") else { throw Refusal.invalid }
      pinned.view.clients[0].performClick(nil)
      try await waitForSourcesWindow()
      pinned.advance()
      guard pinned.view.confirm.isEnabled, pinned.confirming else { throw Refusal.invalid }
      pinned.detach()
      print("Initial missing pinned folder allowed fresh revocation preview")
    }

    // Exercise the native return path on a Lessons screen. A synthetic
    // marker stands in for a previously displayed private card.
    try await press("6")
    try await screen("Lessons")
    let original = space.bounds.size
    try await press("theme")
    host.window.setContentSize(NSSize(width: 880, height: 640))
    let next = ProposalSettings(host, frame: space.bounds, dark: false)
    host.sources = next
    space.showSources(next.view)
    next.currentPath = path
    next.source = panel.source
    next.report = report
    next.builds = installed
    next.populate(report)
    next.reset()
    next.view.paths(path, next.source)
    guard next.view.clients[4].isEnabled, next.view.states[4].stringValue == "Installed"
    else { throw Refusal.invalid }
    next.view.clients[2].state = .on
    next.render()
    guard !next.view.primary.isEnabled, next.view.clients[2].state == .off else { throw Refusal.invalid }
    next.view.clients[4].performClick(nil)
    try await pause()
    let rail = try await js("document.querySelector('.sidebar').getBoundingClientRect().right")
    guard Double(rail) == next.view.frame.minX, next.view.frame.maxX == space.bounds.width,
      !next.view.colors.dark, next.view.primary.isEnabled,
      [next.view.detail, next.view.help, next.view.status].allSatisfy({
        $0.cell!.cellSize(forBounds: $0.bounds).height <= $0.bounds.height
      }) else { throw Refusal.invalid }
    try await capture("lesson-source-compact-light")
    try await desktopSettingsCheck(next, compact: true)
    let compact = next.view
    for state in ProposalEnrollment.reasons.keys.sorted() {
      let sample = ProposalEnrollment(token: report.token, state: state,
        checkout: path, setupId: report.setupId, denialOnly: false,
        learning: true, active: [], related: [], missing: [], paused: [], affected: [])
      next.report = sample
      for index in ProposalSettings.actions.indices {
        compact.operation.selectItem(at: index)
        for preview in [false, true] {
          next.confirming = preview
          next.render()
          compact.layoutSubtreeIfNeeded()
          for field in [compact.detail, compact.help, compact.status] {
            var available = field.bounds
            available.size.height = .greatestFiniteMagnitude
            if field.cell!.cellSize(forBounds: available).height > field.bounds.height {
              print("Clipped Lesson Sources copy", state, index, preview)
              throw Refusal.invalid
            }
          }
        }
      }
    }
    next.report = report
    next.populate(report)
    next.reset()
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
    host.window.setContentSize(original)
    try await press("theme")
    print("Returned to refreshed Lessons without previous content")
  }
}
