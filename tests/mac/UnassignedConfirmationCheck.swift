import AppKit

extension Smoke {
  static func confirmAndCancel(_ preview: LessonPanelLayout) async throws {
    guard let first = activeEditor, first.view === preview, !preview.fields[0].text.isEditable,
      !preview.primary.isEnabled, preview.confirmProject.isEnabled else { throw Refusal.invalid }
    try checkSections(preview)
    guard preview.primary.disabledInk == preview.colors.muted, preview.primary.alphaValue == 1,
      preview.primary.attributedTitle.size().width < preview.primary.bounds.width,
      preview.primary.layer?.borderWidth == 1, host.window.makeFirstResponder(preview.back)
    else { throw Refusal.invalid }
    host.window.selectNextKeyView(nil)
    guard host.window.firstResponder === preview.confirmProject else { throw Refusal.invalid }
    try await capture("unassigned-confirm-dark")
    for kind: NSEvent.EventType in [.keyDown, .keyUp] {
      guard let key = NSEvent.keyEvent(with: kind, location: .zero, modifierFlags: [],
        timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: host.window.windowNumber,
        context: nil, characters: " ", charactersIgnoringModifiers: " ", isARepeat: false, keyCode: 49)
      else { throw Refusal.invalid }
      host.window.sendEvent(key)
    }
    let view = try await waitForEditor(replacing: first).view
    preview.confirmProject.performClick(nil)
    guard activeEditor?.view === view, view.confirmProject.isHidden, view.primary.isEnabled,
      view.fields[0].text.isEditable, host.window.firstResponder === view.fields[0].text,
      host.window.defaultButtonCell === view.cancel.cell, preview.confirmProject.target == nil,
      view.scope.text.string == preview.scope.text.string, view.folder.text.string == preview.folder.text.string
    else { throw Refusal.invalid }
    try await verify("!labels.project && !labels.saved")
    view.cancel.performClick(nil)
  }

  static func unassignedConfirmSave() async throws {
    try await ready()
    try await screen("Lessons")
    if try await js("!document.body.classList.contains('light')") == "true" { try await press("theme") }
    host.window.setContentSize(NSSize(width: 880, height: 640))
    _ = try await draftList(1)
    let observer = try UnassignedBridgeCheck(host.bridge)
    defer { observer.detach() }
    try await press("6")
    let token = try await observer.sectionToken(draftList(1)).0
    let preview = try await openUnassigned("last appointment", count: 1, allowed: false)
    guard let first = activeEditor, !preview.colors.dark, preview.primary.alphaValue == 1,
      preview.primary.attributedTitle.size().width < preview.primary.bounds.width,
      preview.primary.disabledInk == preview.colors.muted, preview.primary.layer?.borderWidth == 1
    else { throw Refusal.invalid }
    try checkSections(preview)
    try await capture("unassigned-confirm-light-compact")
    preview.confirmProject.performClick(nil)
    let editor = try await waitForEditor(replacing: first).view
    try await observer.checkNoProject(token, editor: editor)
    let field = editor.fields[1].text
    guard editor.primary.isEnabled, field.isEditable, editor.confirmProject.isHidden,
      host.window.makeFirstResponder(field) else { throw Refusal.invalid }
    field.string = "Check the final appointment before closing the calendar."
    field.didChangeText()
    try await capture("unassigned-confirmed-light-compact")
    editor.primary.performClick(nil)
    let empty = try await draftList(0)
    guard empty.status.stringValue.contains("Saved privately") else { throw Refusal.invalid }
    try await observer.checkNoProject(token, editor: nil)
    let probes = ["lessonOpen", "lessonList", "lessonList"]
    try await observer.verify(["view", "lessonSection"] + probes + probes)
    print("Confirmed, edited and saved a private draft without selecting a dashboard project")
  }

  private static func checkSections(_ view: LessonPanelLayout) throws {
    view.layoutSubtreeIfNeeded()
    let box = view.destinationBox.frame
    guard box.contains(view.confirmProject.frame), box.contains(view.folder.frame), box.contains(view.scope.frame),
      view.scope.frame.maxX < view.confirmProject.frame.minX, box.maxY < view.readingBox.frame.minY,
      view.readingBox.frame.maxY < view.guide.frame.minY, view.fields.allSatisfy({ $0.grouped }),
      view.fields.allSatisfy({ view.readingBox.frame.contains($0.frame) }),
      zip(view.fields, view.fields.dropFirst()).allSatisfy({ $0.frame.maxY <= $1.frame.minY })
    else { print("Destination or lesson rows overlap"); throw Refusal.invalid }
  }

  static func staleDestination(_ observer: UnassignedBridgeCheck) async throws {
    host.window.setContentSize(NSSize(width: 880, height: 640))
    try await chooseProject("Imports", observer: observer)
    // An empty project inbox may have no revision header. Read the
    // disposable project's catalog to establish the dashboard binding.
    try await press("1")
    guard host.bridge?.enrollmentSelection?.revisionID != nil else {
      print("No pinned project revision")
      throw Refusal.invalid
    }
    try await press("6")
    let list = try await draftList(2)
    guard approvedInputs(), let row = list.rows.first(where: {
      $0.isEnabled && $0.accessibilityLabel()?.contains("last appointment") == true
    }) else { throw Refusal.invalid }
    let git = Process()
    git.executableURL = URL(fileURLWithPath: "/usr/bin/git")
    git.environment = [
      "PATH": "/usr/bin:/bin", "HOME": root.path,
      "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": "/dev/null",
    ]
    git.arguments = [
      "-C", root.appendingPathComponent("Imports").path, "-c", "user.name=Fixture",
      "-c", "user.email=demo@example.org", "-c", "commit.gpgsign=false",
      "-c", "core.hooksPath=/dev/null", "commit", "--allow-empty", "-qm", "Change the disposable revision",
    ]
    try git.run()
    git.waitUntilExit()
    guard git.terminationStatus == 0 else { throw Refusal.invalid }
    row.performClick(nil)
    let preview = try await waitForEditor().view
    preview.layoutSubtreeIfNeeded()
    guard preview.confirmProject.isHidden, !preview.primary.isEnabled,
      preview.guide.stringValue.contains("Refresh"),
      preview.guide.intrinsicContentSize.width <= preview.guide.bounds.width
    else { print("Stale revision did not block saving with instructions"); throw Refusal.invalid }
    try await capture("unassigned-stale-compact")
    preview.cancel.performClick(nil)
    _ = try await draftList(2)
    try await press("6")
    try await press("refresh")
    let fresh = try await openUnassigned("last appointment", allowed: true)
    guard fresh.source.stringValue.contains("Different commit") else { throw Refusal.invalid }
    fresh.cancel.performClick(nil)
    _ = try await draftList(2)
  }
}
