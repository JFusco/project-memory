import AppKit

extension ProposalSettings {
  static func confirmation(_ action: String, state: String) -> String {
    let reason = ProposalEnrollment.reasons[state] ?? ""
    let restart = ["apply", "requalify"].contains(action)
      ? "Restart the selected clients to use this permission. " : ""
    return "Change confirmed. " + restart + reason
  }

  static let actions = [
    (name: "apply", title: "Allow suggestions",
     detail: "Allow only private drafts. This gives no access to saved tasks. Restart the selected clients after approval. Each needs a working connection."),
    (name: "revoke", title: "Revoke access",
     detail: "Remove selected approvals and delete their pending copies. Saved lessons stay private."),
    (name: "requalify", title: "Renew updated client",
     detail: "Use the new signed build for existing approvals. After checking the checkout, renew access and restart this client."),
    (name: "reconcile", title: "Reconcile access",
     detail: "Remove incomplete approvals and their pending copies. Allow suggestions again only after checking the result."),
    (name: "enable", title: "Enable learning",
     detail: "Enable learning for this entire project. This may upgrade the saved folder. Clients need separate approval."),
    (name: "withdraw", title: "Withdraw learning",
     detail: "Permanently delete all project lessons, drafts and CLI approvals. Revoke Desktop approvals separately to delete unassigned drafts."),
  ]

  func populate(_ value: ProposalEnrollment) {
    view.target.removeAllItems()
    var paths = [currentPath]
    for path in [setupPath].compactMap({ $0 }) + value.related
      where !paths.contains(path) { paths.append(path) }
    for path in paths {
      let suffix = value.missing.contains(path) ? "   ·   Missing or changed" : ""
      let row = NSMenuItem(title: path + suffix, action: nil, keyEquivalent: "")
      row.representedObject = path
      view.target.menu?.addItem(row)
    }
    view.target.selectItem(at: 0)
    view.operation.selectItem(at: value.state == "enrollment-incomplete" ? 3
      : value.denialOnly ? 1 : (value.learning ? 0 : 4))
  }

  @objc func reset() {
    guard !busy else { return }
    confirming = false
    for box in view.clients { box.state = .off }
    render()
    if report != nil { view.window?.makeFirstResponder(view.operation) }
  }

  private var agents: [String] {
    zip(ProposalEnrollment.clients, view.clients).compactMap { $1.state == .on ? $0 : nil }
  }

  @objc func render() {
    if !busy, report != nil, !validatePreview() { return }
    let enabled = !busy && report != nil
    let editing = enabled && !confirming
    view.operation.isEnabled = editing
    view.operation.autoenablesItems = false
    for (index, action) in Self.actions.enumerated() {
      view.operation.item(at: index)?.isEnabled = allows(action.name)
    }
    view.target.isEnabled = editing && view.target.numberOfItems > 1
    view.target.isHidden = view.target.numberOfItems < 2
    view.needsLayout = true
    view.back.isEnabled = !busy
    view.desktop.isEnabled = !busy && !confirming
    view.cancel.isHidden = !confirming
    view.cancel.isEnabled = !busy
    view.refresh.isEnabled = !busy && !confirming && live
    view.primary.isEnabled = false
    view.primary.isHidden = !enabled || confirming
    view.confirm.isHidden = !enabled || !confirming
    view.confirm.isEnabled = false
    let choice = Self.actions[max(0, view.operation.indexOfSelectedItem)]
    let global = ["enable", "withdraw"].contains(choice.name)
    for (index, agent) in ProposalEnrollment.clients.enumerated() {
      let active = report?.active.contains(agent) == true
      let affected = report?.affected.contains(agent) == true
      let available = builds[agent] != nil
      let label = view.states[index]
      let paused = report?.paused.contains(agent) == true || !available
      label.textColor = active && !paused && !affected ? view.colors.mint : view.colors.muted
      label.stringValue = report == nil ? "Unknown" : affected ? "Incomplete permission" : active
        ? (paused ? "Approval paused" : "Approved")
        : (available ? "Installed" : "Unavailable")
      if agent == "codex-desktop" && !affected && !active { label.stringValue = "See Desktop drafts" }
      let box = view.clients[index]
      let eligible = !global && allows(choice.name)
        && (report?.learning == true || ["store-changed", "learning-changed"].contains(report?.state ?? ""))
        && (choice.name == "reconcile" ? affected : (choice.name == "revoke" ? active
          : available && (choice.name == "apply" ? !active : active)))
      box.isEnabled = editing && eligible
      if !eligible { box.state = .off }
      box.setAccessibilityHelp(label.stringValue)
      view.inactive[index].isHidden = box.isEnabled
      box.attributedTitle = NSAttributedString(string: box.isEnabled ? view.inactive[index].stringValue : "",
        attributes: [.font: NSFont.systemFont(ofSize: 14, weight: .semibold), .foregroundColor: view.colors.bright])
    }
    guard let report, !busy else { return }
    let canApply = allows(choice.name) && (global ? report.learning == (choice.name == "withdraw") : !agents.isEmpty)
      && (choice.name != "reconcile" || agents.allSatisfy { report.affected.contains($0) })
    view.primary.isEnabled = !confirming && canApply
    view.confirm.isEnabled = confirming && canApply
    view.style(view.confirm, choice.title)
    view.primary.alphaValue = canApply ? 1 : 0.5
    let reason = report.state == "enrollment-incomplete" && report.affected.isEmpty
      ? "Choose a related checkout with incomplete permissions."
      : ProposalEnrollment.reasons[report.state] ?? ""
    let detail = choice.name == "revoke" && ["store-changed", "learning-changed"].contains(report.state)
      ? "Remove selected installation approvals. Stored copies remain untouched."
      : choice.detail
    view.status.textColor = confirming && ["withdraw", "revoke", "reconcile"].contains(choice.name)
      ? view.colors.error : view.colors.muted
    view.status.stringValue = confirming ? detail
      : reason + "   ·   Use a standalone Terminal here. Manage Codex Desktop separately in Desktop drafts."
    let names = agents.compactMap { LessonPanelInput.clients[$0] }.joined(separator: ", ")
    let selected = choice.title + "   ·   " + (global ? "Entire project" : names)
    var locations = [String]()
    if !report.related.isEmpty {
      locations.append("Other checkouts in this project")
      locations += report.related
    }
    if !report.missing.isEmpty {
      locations.append("Missing or changed")
      locations += report.missing
    }
    view.explain(confirming ? selected : detail, choice: confirming, locations: locations)
  }

  func allows(_ action: String) -> Bool {
    if action == "status" { return true }
    guard let report, let checkout, let setupPath else { return false }
    if !checkout.current && (currentPath != setupPath || !report.denialOnly) { return false }
    if ["store-changed", "learning-changed"].contains(report.state) {
      return action == "revoke" && !report.active.isEmpty
    }
    if action == "reconcile" {
      return report.state == "enrollment-incomplete" && !report.affected.isEmpty
    }
    if report.state == "enrollment-incomplete" {
      return action == "withdraw" && !report.denialOnly && checkout.current
    }
    if report.denialOnly || !checkout.current {
      return action == "revoke" && !report.active.isEmpty
    }
    return true
  }

  @objc func advance() {
    guard desktop == nil, !busy, let app, app.sources === self, !app.closed, let window = view.window, window === app.window,
      window.isKeyWindow, window.isVisible, window.attachedSheet == nil,
      window.occlusionState.contains(.visible), view.primary.isEnabled, report != nil,
      Self.actions.indices.contains(view.operation.indexOfSelectedItem) else { return }
    guard !confirming, validatePreview() else { return }
    guard allows(Self.actions[view.operation.indexOfSelectedItem].name) else {
      unavailable("The checkout changed. Refresh before choosing a new action.")
      return
    }
    confirming = true
    render()
    if confirming { window.makeFirstResponder(view.cancel) }
  }

  @objc func commitChoice() {
    guard desktop == nil, confirming, !busy, let app, app.sources === self, !app.closed, let window = view.window, window === app.window,
      window.isKeyWindow, window.isVisible, window.attachedSheet == nil,
      window.occlusionState.contains(.visible), view.confirm.isEnabled, !view.confirm.isHidden,
      window.firstResponder !== view.primary, report != nil,
      Self.actions.indices.contains(view.operation.indexOfSelectedItem) else { return }
    performChange(Self.actions[view.operation.indexOfSelectedItem].name, agents: agents)
  }
}
