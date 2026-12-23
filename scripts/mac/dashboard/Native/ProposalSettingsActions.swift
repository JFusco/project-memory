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
     detail: "Permanently delete project lesson data, including drafts and saved lessons across all checkouts. Remove every approval."),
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
    view.window?.makeFirstResponder(view.operation)
  }

  private var agents: [String] {
    zip(ProposalEnrollment.clients, view.clients).compactMap { $1.state == .on ? $0 : nil }
  }

  @objc func render() {
    let enabled = !busy && report != nil
    let editing = enabled && !confirming
    view.operation.isEnabled = editing
    view.operation.autoenablesItems = false
    for (index, action) in Self.actions.enumerated() {
      view.operation.item(at: index)?.isEnabled = allows(action.name)
    }
    view.target.isEnabled = !busy && !confirming && view.target.numberOfItems > 1
    view.target.isHidden = view.target.numberOfItems < 2
    view.project.isHidden = !view.target.isHidden
    view.project.stringValue = currentPath.isEmpty ? "Choose a checkout" : (currentPath as NSString).lastPathComponent
    view.back.isEnabled = !busy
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
      let box = view.clients[index]
      box.isEnabled = editing && !global && allows(choice.name)
        && (report?.learning == true || ["store-changed", "learning-changed"].contains(report?.state ?? ""))
        && (choice.name == "reconcile" ? affected : (choice.name == "revoke" ? active
          : available && (choice.name == "apply" ? !active : active)))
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
    view.style(view.confirm, choice.title, main: true)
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
      : reason + "   ·   Use a standalone Terminal session in this checkout. Desktop apps can’t confirm the project yet."
    var summary = ["Checkout   " + currentPath, "Saved folder   " + source]
    if confirming {
      let labels = agents.compactMap { LessonPanelInput.clients[$0] }.joined(separator: ", ")
      summary.insert(choice.title + "   ·   " + (global ? "Entire project" : labels), at: 0)
    }
    if !report.related.isEmpty {
      summary.append("Other approved checkouts in this project")
      summary += report.related
    }
    if !report.missing.isEmpty {
      summary.append("Missing or changed")
      summary += report.missing
    }
    if !confirming { summary.append(detail) }
    view.explain(summary.joined(separator: "\n"))
  }

  @objc func advance() {
    guard !busy, let app, live, let window = view.window, window === app.window,
      window.isKeyWindow, window.isVisible, window.attachedSheet == nil,
      window.occlusionState.contains(.visible), view.primary.isEnabled, report != nil,
      Self.actions.indices.contains(view.operation.indexOfSelectedItem) else { return }
    guard !confirming else { return }
    confirming = true
    render()
    window.makeFirstResponder(view.cancel)
  }

  @objc func commitChoice() {
    guard confirming, !busy, let app, live, let window = view.window, window === app.window,
      window.isKeyWindow, window.isVisible, window.attachedSheet == nil,
      window.occlusionState.contains(.visible), view.confirm.isEnabled, !view.confirm.isHidden,
      window.firstResponder !== view.primary, report != nil,
      Self.actions.indices.contains(view.operation.indexOfSelectedItem) else { return }
    performChange(Self.actions[view.operation.indexOfSelectedItem].name, agents: agents)
  }
}
