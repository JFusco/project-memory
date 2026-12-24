import AppKit
import WebKit

extension Smoke {
  private static var unassigned: UnassignedView? { host.bridge?.review.workspace?.unassignedView }

  private static func draftList(_ count: Int) async throws -> UnassignedView {
    for _ in 0..<200 {
      if let view = unassigned, view.window === host.window, !view.isHidden,
        activeEditor == nil, view.primary.isEnabled,
        view.rows.filter({ !$0.isHidden && $0.isEnabled }).count == count
      {
        return view
      }
      try await pause(100)
    }
    print("Unassigned list did not reach expected size", count)
    throw Refusal.invalid
  }

  private static func leaveList(_ view: UnassignedView) async throws {
    view.back.performClick(nil)
    for _ in 0..<100 where unassigned != nil { try await pause(50) }
    guard unassigned == nil, activeEditor == nil else { throw Refusal.invalid }
  }

  private static func chooseProject(_ name: String) async throws {
    if try await js("!!labels.project") == "true" { try await click("#close") }
    projectFixture = name
    try await click("#picker")
    try await press("saved")
    try await press("6")
    try await screen("Lessons")
    try await verify("labels.project === '\(name)' && labels.saved === 'Saved'")
    try await verify("snapshot.lessonView.kind === 'pending' && snapshot.lessons.state === 'no-inbox'")
  }

  private static func openUnassigned(_ phrase: String, count: Int = 2, allowed: Bool) async throws
    -> LessonPanelLayout
  {
    let list = try await draftList(count)
    guard let row = list.rows.first(where: {
      !$0.isHidden && $0.isEnabled && $0.accessibilityLabel()?.contains(phrase) == true
    }), row.canBecomeKeyView, host.window.makeFirstResponder(row) else {
      print("Missing accessible draft preview")
      throw Refusal.invalid
    }
    row.performClick(nil)
    let view = try await waitForEditor().view
    guard host.window.attachedSheet == nil, view.fields.count == 3,
      view.fields[0].text.string.contains(phrase),
      view.scope.text.string.contains(args[2] + "/Imports"),
      view.folder.text.string.contains(args[2] + "/Saved"),
      view.claim.isHidden, view.recall.isHidden, view.dismiss.isEnabled,
      view.primary.isEnabled == allowed, view.primary.title == "Save privately to this project"
    else {
      print("Incorrect draft destination or available actions")
      throw Refusal.invalid
    }
    return view
  }

  static func unassignedCheck() async throws {
    try unassignedInputCheck()
    try await ready()
    guard let bridge = host.bridge else { throw Refusal.invalid }
    let observer = try UnassignedBridgeCheck(bridge)
    try await press("6")
    try await screen("Lessons")
    try await verify("!labels.project && !labels.saved")
    host.window.setContentSize(NSSize(width: 1190, height: 780))
    if try await js("document.body.classList.contains('light')") == "true" { try await press("theme") }
    try await press("lesson-unassigned")
    _ = try await draftList(2)
    try await capture("unassigned-welcome-dark")
    let first = try await openUnassigned("last appointment", allowed: false)
    first.cancel.performClick(nil)
    try await leaveList(draftList(2))
    try await observer.verify(1, welcome: true)

    for (index, name) in ["Reports", "Linked"].enumerated() {
      try await chooseProject(name)
      observer.reset()
      try await press("lesson-unassigned")
      let wrong = try await openUnassigned("last appointment", allowed: false)
      wrong.primary.performClick(nil)
      guard activeEditor?.view === wrong else { throw Refusal.invalid }
      if index == 0 { try await capture("unassigned-other-project") }
      wrong.cancel.performClick(nil)
      try await leaveList(draftList(2))
      try await observer.verify(index + 2)
    }
    print("Unassigned welcome, cancellation, wrong project and linked checkout passed")
  }

  static func unassignedSaveCheck() async throws {
    try await ready()
    guard let bridge = host.bridge else { throw Refusal.invalid }
    let observer = try UnassignedBridgeCheck(bridge)
    // The queue survives the previous process. Reopen before choosing Setup.
    try await press("6")
    try await press("lesson-unassigned")
    try await leaveList(draftList(2))
    try await observer.verify(1, welcome: true)
    try await chooseProject("Imports")
    if try await js("document.body.classList.contains('light')") != "true" { try await press("theme") }
    host.window.setContentSize(NSSize(width: 880, height: 640))
    observer.reset()
    try await press("lesson-unassigned")
    _ = try await draftList(2)
    try await capture("unassigned-list-light-compact")
    let stale = try await openUnassigned("last appointment", allowed: true)
    guard stale.source.stringValue.contains("Different commit") else { throw Refusal.invalid }
    stale.cancel.performClick(nil)
    _ = try await draftList(2)
    let view = try await openUnassigned("last appointment", allowed: true)
    stale.primary.performClick(nil)
    guard activeEditor?.view === view, view.fields[1].text.isEditable,
      host.window.makeFirstResponder(view.fields[1].text)
    else { throw Refusal.invalid }
    // A correction returns on a fresh native challenge, never a web dialog.
    guard let previous = activeEditor else { throw Refusal.invalid }
    view.fields[1].text.string = "Omit the password label"
    view.fields[1].text.didChangeText()
    view.primary.performClick(nil)
    let corrected = try await waitForEditor(replacing: previous).view
    let field = corrected.fields[1].text
    guard field.string == "Omit the password label", host.window.firstResponder === field,
      !corrected.primary.isEnabled else { throw Refusal.invalid }
    let edit = "Read the final appointment even without a trailing line break."
    field.string = edit
    field.didChangeText()
    try await capture("unassigned-review-light-compact")
    corrected.primary.performClick(nil)
    let afterSave = try await draftList(1)
    guard afterSave.status.stringValue.contains("Saved privately") else { throw Refusal.invalid }
    let remaining = try await openUnassigned("All-day appointments", count: 1, allowed: true)
    remaining.dismiss.performClick(nil)
    let empty = try await draftList(0)
    guard empty.status.stringValue.contains("Draft dismissed"),
      empty.subviews.compactMap({ $0 as? NSTextField }).contains(where: {
        !$0.isHidden && $0.stringValue.contains("No unassigned drafts")
      })
    else { throw Refusal.invalid }
    try await capture("unassigned-empty")
    try await leaveList(empty)
    try await observer.verify(2)

    try await press("lesson-saved")
    try await verify("document.querySelectorAll('.inbox-card').length === 1")
    let saved = try await openDraft()
    guard saved.view.fields[1].text.string == edit, !saved.view.fields[1].text.isEditable,
      saved.view.savedHints.superview == nil, saved.view.stopHints.superview == nil
    else { throw Refusal.invalid }
    try await capture("unassigned-saved")
    saved.view.back.performClick(nil)
    try await outcome("Review cancelled")
    print("Signed unassigned relaunch, revision warning, edited save, dismissal and private readback passed")
  }
}
