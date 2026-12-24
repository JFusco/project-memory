import AppKit

extension DesktopEnrollment.Action {
  var destructive: Bool { self == .revoke || self == .reset }

  var title: String {
    switch self {
    case .enable: return "Allow Desktop drafts"
    case .requalify: return "Renew Desktop approval"
    case .revoke: return "Turn off Desktop drafts…"
    case .reset: return "Clear drafts and reset clock…"
    }
  }
}

extension DesktopEnrollment {
  // Only a matching, active grant can be turned off from the checkout.
  // Missing and stale grants stay accessible through Manage approvals.
  var mainChange: Change? {
    if clockBlocked { return .init(action: .reset, stamp: nil) }
    if allows(.enable) { return .init(action: .enable, stamp: nil) }
    if allows(.requalify) { return .init(action: .requalify, stamp: nil) }
    guard state == .enabled, let target, let current = entries.first(where: {
      $0.checkout.utf8.elementsEqual(target.checkout.utf8) && $0.home.utf8.elementsEqual(target.home.utf8)
    }) else { return nil }
    return .init(action: .revoke, stamp: current.stamp)
  }

  var otherApprovals: [Entry] {
    let direct = mainChange?.stamp
    return entries.filter { $0.stamp != direct }
  }

  var summary: (String, String) {
    if clockBlocked {
      return ("Mac clock moved backward",
        "Drafts are paused. Wait for time to catch up, or clear all unassigned Desktop drafts on this Mac to reset the queue clock.")
    }
    if build == nil && (state == .requalify || state == .off) {
      return ("Desktop drafts unavailable", "Install a supported version of Codex Desktop to allow drafts.")
    }
    switch state {
    case .unselected:
      return ("No checkout selected", "Choose a project and local saved folder in Project settings to allow drafts.")
    case .unavailable:
      return ("Can’t approve this checkout", "Check learning and the saved folder. Both stores must be on the same local volume.")
    case .stale:
      return ("This checkout changed", "Remove its old approval in Manage approvals before allowing drafts again.")
    case .requalify:
      return ("Codex Desktop changed", "Renew for this version only. Existing drafts keep their original dates and limits. This gives no access to saved tasks.")
    case .off, .enabled:
      let name = ((target?.checkout ?? "") as NSString).lastPathComponent
      let label = name.isEmpty || name.utf16.count > 24 ? "this checkout" : name
      let title = (state == .off ? "Drafts are off for " : "Approved for ") + label
      return (title, "Codex can suggest a lesson after a tested fix. You confirm the project, problem, fix and check. This gives no access to saved tasks.")
    }
  }

  var limit: String {
    switch capacity {
    case .available: return ""
    case .pending: return "At 200 pending drafts, space opens when a draft expires or you save or dismiss it."
    case .combined: return "This approval has 400 drafts and markers. Wait for expiry or revoke approval. Dismissing won’t free space."
    case .installation: return "This Mac has 4,000 drafts and markers. Wait for expiry or revoke an approval. Dismissing won’t free space."
    case .rate: return "Four submissions in the past hour. Try again when the oldest is over an hour old."
    }
  }
}

extension DesktopSettings {
  private var entry: DesktopEnrollment.Entry? {
    guard managing, let stamp = view.target.selectedItem?.representedObject as? String else { return nil }
    return report?.otherApprovals.first { $0.stamp == stamp }
  }

  var choice: DesktopEnrollment.Change? {
    guard managing else { return report?.mainChange }
    return entry.map { .init(action: .revoke, stamp: $0.stamp) }
  }

  func populate() {
    view.target.removeAllItems()
    guard let report, !report.otherApprovals.isEmpty else { return }
    view.target.addItem(withTitle: "Choose an approval")
    for (i, item) in report.otherApprovals.enumerated() {
      view.target.addItem(withTitle: "\(i + 1)   ·   \(item.checkout)")
      view.target.lastItem?.representedObject = item.stamp
    }
    view.target.selectItem(at: 0)
  }

  func render() {
    let editing = !busy && preview == nil
    let confirming = !busy && preview?.action.destructive == true
    view.refresh.isEnabled = editing
    view.back.isEnabled = true
    defer { view.configureFocus() }
    view.manage.isHidden = !editing || view.target.numberOfItems < 2
    view.manage.isEnabled = !view.manage.isHidden
    view.name(view.manage, managing ? "Done" : "Manage approvals", main: false)
    view.target.isHidden = !managing || confirming || busy
    view.target.isEnabled = !view.target.isHidden
    view.primary.isHidden = !editing || choice == nil
    view.primary.isEnabled = !view.primary.isHidden
    if let choice { view.name(view.primary, choice.action.title) }
    view.confirm.isHidden = !confirming
    view.confirm.isEnabled = confirming && preview == choice
    view.cancel.isHidden = !confirming
    view.cancel.isEnabled = confirming
    view.needsLayout = true
    view.status.textColor = view.colors.muted
    view.showPrivacy(false)
    if busy {
      view.status.stringValue = preview == nil ? "Checking Desktop approvals…" : "Applying your change… Leaving won’t undo it. Reopen Desktop drafts to check."
      return
    }
    guard let report else {
      view.paths("Status unavailable", "")
      view.installation.stringValue = ""
      view.permission.stringValue = ""
      view.detail.stringValue = ""
      view.capacity.stringValue = ""
      view.status.textColor = view.colors.error
      view.status.stringValue = "Couldn’t confirm the current approvals. Refresh before making a change."
      return
    }
    if managing {
      view.paths(entry?.checkout ?? "Choose an approval", entry?.home ?? "")
    } else if report.clockBlocked {
      view.paths("All Desktop approvals on this Mac", "")
    } else {
      view.paths(report.target?.checkout ?? "No checkout selected", report.target?.home ?? "")
    }
    view.installation.stringValue = report.build == nil ? "No supported installation" : CodexDesktopInstallation.buildLabel
    view.permission.textColor = view.colors.bright
    view.detail.textColor = view.colors.muted
    view.capacity.stringValue = ""
    view.status.stringValue = ""
    if confirming {
      let reset = preview?.action == .reset
      view.permission.stringValue = reset ? "Clear all unassigned Desktop drafts?" : "Turn off drafts for this checkout?"
      view.detail.stringValue = reset
        ? "Delete all unassigned Desktop drafts, duplicate markers and rate history on this Mac. Reset the queue to the current Mac clock. Identical new submissions may reappear. Approvals and saved lessons stay in place."
        : "Delete this approval’s unassigned drafts, duplicate markers and rate history. Saved lessons and other approvals stay in place."
      view.name(view.confirm, reset ? "Clear drafts and reset queue clock" : "Turn off and delete drafts")
      view.status.stringValue = "This deletion can’t be undone. Check the scope above before confirming."
      view.status.textColor = view.colors.error
    } else if managing {
      view.permission.stringValue = "Manage approvals"
      view.detail.stringValue = "Choose an approved checkout to turn off drafts, even if it moved or is missing."
    } else {
      (view.permission.stringValue, view.detail.stringValue) = report.summary
      if report.clockBlocked { view.permission.textColor = view.colors.error }
      view.showPrivacy(!report.clockBlocked && report.mainChange != nil)
      view.capacity.stringValue = report.limit
      if report.state == .enabled && !report.clockBlocked {
        view.status.stringValue = "Connection status is separate from approval."
      }
    }
  }
}
