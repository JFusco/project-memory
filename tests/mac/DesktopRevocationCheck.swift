import AppKit

extension Smoke {
  // The signed test copy uses a sealed, disposable approval directory.
  // Select exactly the synthetic Reports approval, never an item by position.
  static func checkDesktopRevocation() async throws {
    guard approvedInputs(), args[8] == "unassigned-save" else { throw Refusal.invalid }
    let checkout = args[2] + "/Reports", home = args[2] + "/Saved"
    let old = try await draftList(3)
    guard let row = old.rows.first(where: { $0.accessibilityLabel()?.contains("last report") == true }),
      let menu = NSApp.mainMenu?.items.first?.submenu,
      let item = menu.items.firstIndex(where: {
        $0.action == #selector(Dashboard.openLessonSources) && $0.target === host
      }) else { throw Refusal.invalid }
    let observer = try UnassignedBridgeCheck(host.bridge)
    defer { observer.detach() }
    let token = try await observer.sectionToken(old)
    try await waitForSourcesWindow()
    menu.performActionForItem(at: item)
    for _ in 0..<100 where host.sources == nil { try await pause(50) }
    guard let panel = host.sources, !panel.live, old.isHidden, panel.view.desktop.isEnabled
    else { throw Refusal.invalid }
    panel.view.desktop.performClick(nil)
    guard let page = panel.desktop, page.selection == nil else { throw Refusal.invalid }
    for _ in 0..<200 where page.busy { try await pause(100) }
    let view = page.view
    guard !page.busy, let report = page.report, report.state == .unselected,
      report.entries.count == 3, view.manage.isEnabled,
      let grant = report.entries.first(where: { $0.checkout == checkout && $0.home == home })
    else { print("Could not identify the disposable Reports approval"); throw Refusal.invalid }
    view.manage.performClick(nil)
    guard view.target.isEnabled, let choice = view.target.itemArray.first(where: {
      $0.representedObject as? String == grant.stamp
    }) else { throw Refusal.invalid }
    view.target.select(choice)
    guard view.target.sendAction(view.target.action, to: view.target.target),
      view.scope.text.string == checkout, view.folder.text.string.hasSuffix(home),
      view.primary.isEnabled, page.choice == .init(action: .revoke, stamp: grant.stamp)
    else { throw Refusal.invalid }
    try await waitForSourcesWindow()
    view.primary.performClick(nil)
    guard page.preview == page.choice, page.preview?.stamp == grant.stamp,
      view.confirm.isEnabled, host.window.firstResponder === view.cancel, approvedInputs()
    else { throw Refusal.invalid }
    view.confirm.performClick(nil)
    for _ in 0..<200 where page.busy { try await pause(100) }
    guard !page.busy, let result = page.report, result.entries.count == 2,
      !result.entries.contains(where: { $0.stamp == grant.stamp }),
      view.status.stringValue.hasPrefix("Change confirmed.")
    else { print("The Reports approval change was not confirmed"); throw Refusal.invalid }
    view.back.performClick(nil)
    panel.view.back.performClick(nil)
    try await ready()
    let current = try await draftList(2)
    try await observer.rejectStale(token, current: current)
    row.performClick(nil)
    guard host.sources == nil, activeEditor == nil, unassigned === current,
      current.rows.allSatisfy({ $0.accessibilityLabel()?.contains("Imports") == true })
    else { throw Refusal.invalid }
    try await observer.verify(["refresh", "projectDirectory", "lessonSection"])
    try await verify("!document.body.outerHTML.includes('last report') && !JSON.stringify(snapshot).includes('last report')")
    print("Lesson Sources revoked only Reports and retired the previous Desktop controls")
  }
}
