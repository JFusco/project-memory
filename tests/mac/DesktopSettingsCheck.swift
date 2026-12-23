import AppKit

extension Smoke {
  static func desktopActions(_ view: DesktopSettingsView) throws {
    view.layoutSubtreeIfNeeded()
    guard view.target.isHidden || (view.target.frame.height - 8 == LessonPanelColors.height
      && view.target.frame.maxY < view.detail.frame.minY),
      view.detail.frame.maxY <= view.capacity.frame.minY,
      view.retention.isHidden || view.capacity.frame.maxY <= view.retention.frame.minY,
      !view.confirm.frame.intersects(view.primary.frame), !view.cancel.frame.intersects(view.primary.frame),
      view.bounds.contains(view.cancel.frame), !view.manage.frame.intersects(view.primary.frame),
      view.confirm.keyEquivalent.isEmpty, view.primary.keyEquivalent.isEmpty
    else { throw Refusal.invalid }
    for field in [view.permission, view.detail, view.capacity, view.retention, view.disclosure, view.status] {
      var room = field.bounds
      room.size.height = .greatestFiniteMagnitude
      guard field.cell!.cellSize(forBounds: room).height <= field.bounds.height else {
        print("Desktop settings text clipped")
        throw Refusal.invalid
      }
    }
  }

  static func desktopRecoveryCheck(_ panel: ProposalSettings) async throws {
    try DesktopEnrollmentCheck.check()
    try await waitForSourcesWindow()
    guard !panel.live, panel.view.desktop.isEnabled, let page = panel.displayDesktop(),
      page.selection == nil, let bridge = host.bridge,
      (try? await bridge.handle(["action": "refresh"])) == nil
    else { throw Refusal.invalid }
    let view = page.view
    guard !view.scope.text.isEditable, !view.folder.text.isEditable else { throw Refusal.invalid }
    page.show(try DesktopEnrollmentCheck.response(nil, "unselected", build: nil))
    guard view.primary.isHidden, view.target.isHidden, view.manage.isEnabled,
      !view.confirm.isEnabled, page.choice == nil else { throw Refusal.invalid }
    page.show(try DesktopEnrollmentCheck.response(nil, "unselected", build: nil, blocked: true))
    guard panel.view.isHidden, !host.web.acceptsFirstResponder, view.primary.isEnabled,
      page.choice?.action == .reset, view.permission.stringValue.contains("clock moved backward")
    else { throw Refusal.invalid }
    try desktopActions(view)
    page.advance()
    guard page.preview?.action == .reset, view.confirm.isEnabled, !view.cancel.isHidden,
      view.detail.stringValue.contains("Identical new submissions"), host.window.firstResponder === view.cancel
    else { throw Refusal.invalid }
    try desktopActions(view)
    try await capture("desktop-drafts-reset")
    view.cancel.performClick(nil)
    guard page.preview == nil, !view.confirm.isEnabled, page.report?.clockBlocked == true else { throw Refusal.invalid }
    view.manage.performClick(nil)
    guard !view.primary.isEnabled, view.target.isEnabled, view.refresh.nextKeyView === view.target
    else { throw Refusal.invalid }
    view.target.selectItem(at: 1)
    page.reset()
    try await waitForSourcesWindow()
    page.advance()
    guard page.preview?.stamp == DesktopEnrollmentCheck.stamp, view.confirm.isEnabled,
      view.scope.text.string == "/Missing/Desktop-Preview", view.folder.text.string.hasSuffix("/Missing/Local"),
      try await js("document.body.innerText.includes('Desktop-Preview')") == "false"
    else { throw Refusal.invalid }
    try checkSourceFocus(view, through: view.confirm)
    try await capture("desktop-drafts-missing")
    // A changed approval cannot substitute for the previewed stamp.
    view.target.selectItem(at: 0)
    try await waitForSourcesWindow()
    page.commitChoice()
    guard page.preview == nil, page.report == nil, view.refresh.isEnabled, !page.busy,
      !view.confirm.isEnabled, !view.primary.isEnabled, !view.manage.isEnabled, !view.target.isEnabled
    else { throw Refusal.invalid }
    page.detach()
    guard !panel.view.isHidden, panel.desktop == nil, view.confirm.target == nil, view.target.target == nil,
      host.window.firstResponder === panel.view.desktop else { throw Refusal.invalid }
    print("Checked unselected Desktop recovery, missing checkout removal and preview invalidation")
  }

  static func desktopSettingsCheck(_ panel: ProposalSettings, compact: Bool = false) async throws {
    try await waitForSourcesWindow()
    guard panel.view.desktop.isEnabled, let page = panel.displayDesktop(), let target = page.selection,
      target.checkout == panel.setupPath, target.home == panel.source, target.checkoutId == panel.setupId
    else { throw Refusal.invalid }
    defer { page.detach() }
    let view = page.view
    let off = try DesktopEnrollmentCheck.response(target, "off", overrides: ["entries": [Object]()])
    page.show(off)
    guard view.target.isHidden, view.manage.isHidden, view.refresh.nextKeyView === view.primary,
      view.primary.title == "Allow Desktop drafts", view.scope.text.string == target.checkout,
      view.permission.stringValue.contains((target.checkout as NSString).lastPathComponent),
      view.folder.text.string.hasSuffix(target.home), view.retention.stringValue.contains("30 days"),
      view.installation.stringValue.contains(CodexDesktopInstallation.buildLabel),
      view.detail.stringValue.contains("no access to saved tasks"), view.confirm.isHidden
    else { throw Refusal.invalid }
    try desktopActions(view)
    try checkSourceFocus(view, through: view.primary)
    if !compact { try await capture("desktop-drafts-enable") }
    // Exercise the exact first-click decision without opening a live channel.
    try await waitForSourcesWindow()
    guard page.begin()?.action == .enable, page.begin() == nil, view.confirm.isHidden else { throw Refusal.invalid }
    for (reason, help) in [("rate", "hour"), ("combined", "expiry"), ("installation", "expiry"), ("pending", "dismiss")] {
      page.show(try DesktopEnrollmentCheck.response(target, "requalify", capacity: reason))
      try await waitForSourcesWindow()
      guard view.primary.title == "Renew Desktop approval", view.detail.stringValue.contains("original dates"),
        view.capacity.stringValue.contains(help), page.begin()?.action == .requalify,
        page.begin() == nil, view.confirm.isHidden else { throw Refusal.invalid }
      try desktopActions(view)
    }
    let approved = try DesktopEnrollmentCheck.response(target, "enabled")
    page.show(approved, changed: true)
    guard view.status.stringValue.hasPrefix("Change confirmed."), let current = approved.entries.last, page.choice?.stamp == current.stamp,
      page.choice?.action == .revoke, view.primary.title == "Turn off Desktop drafts…",
      view.manage.isEnabled, view.target.isHidden else { throw Refusal.invalid }
    if compact { try await capture("desktop-drafts-compact-light") }
    page.toggleApprovals()
    guard view.target.isEnabled, view.target.numberOfItems == 2, page.choice == nil,
      view.target.lastItem?.representedObject as? String == DesktopEnrollmentCheck.stamp
    else { throw Refusal.invalid }
    page.toggleApprovals()
    try await waitForSourcesWindow()
    page.advance()
    page.advance()
    guard !page.busy, page.preview?.stamp == current.stamp, !view.primary.isEnabled,
      view.confirm.isEnabled, view.manage.isHidden, host.window.firstResponder === view.cancel,
      view.back.nextKeyView === view.cancel, view.cancel.nextKeyView === view.confirm
    else { throw Refusal.invalid }
    try desktopActions(view)
    try checkSourceFocus(view, through: view.confirm)
    page.reset()
    for state in ["stale", "unavailable"] {
      page.show(try DesktopEnrollmentCheck.response(target, state))
      guard page.choice == nil, view.primary.isHidden, view.manage.isEnabled else { throw Refusal.invalid }
    }
    for confirming in [false, true] {
      page.show(confirming ? approved : off)
      try await waitForSourcesWindow()
      if confirming { page.advance() }
      let original = confirming ? target.home : target.checkout
      let moved = original + "-desktop-stale"
      try FileManager.default.moveItem(atPath: original, toPath: moved)
      defer { try? FileManager.default.moveItem(atPath: moved, toPath: original) }
      guard page.selection == nil else { throw Refusal.invalid }
      if confirming { page.commitChoice() } else { page.advance() }
      guard !page.busy, page.report == nil, page.preview == nil, !view.primary.isEnabled,
        !view.confirm.isEnabled, view.refresh.isEnabled else { throw Refusal.invalid }
    }
    page.unavailable(write: true)
    guard view.status.stringValue.contains("Change unconfirmed"), view.refresh.isEnabled,
      !view.confirm.isEnabled, !view.primary.isEnabled, view.back.isEnabled else { throw Refusal.invalid }
    print("Checked direct Desktop approval, renewal, destructive confirmation, focus and stale Setup")
  }
}
