import AppKit
import WebKit
extension Smoke {
  private static func checkReturnFocus() async throws {
    let list = try await draftList(2)
    guard list.rows.contains(where: {
      $0 === host.window.firstResponder && $0.accessibilityLabel()?.contains("last appointment") == true
    }) else { print("Focus did not return to the reviewed draft"); throw Refusal.invalid }
  }
  static func chooseProject(_ name: String, observer: UnassignedBridgeCheck) async throws {
    let old = try await observer.sectionToken(draftList(2))
    if try await js("!!labels.project") == "true" {
      try await closeProject()
      _ = try await draftList(2)
    }
    projectFixture = name
    try await click("#picker")
    try await screen("Lessons")
    try await observer.rejectStale(old, current: draftList(2))
    try await openProjectSettings()
    guard unassigned == nil else { throw Refusal.invalid }
    try await press("saved")
    observer.reset()
    try await press("6")
    try await screen("Lessons")
    try await verify("labels.project === '\(name)' && labels.saved === 'Saved'")
    try await verify("snapshot.lessonView.kind === 'pending' && snapshot.lessons.state === 'no-inbox'")
  }
  static func openUnassigned(_ phrase: String, count: Int = 2, allowed: Bool) async throws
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
      view.primary.isEnabled == allowed, view.primary.title == "Save privately"
    else {
      print("Incorrect draft destination or available actions")
      throw Refusal.invalid
    }
    if allowed {
      try LessonPresentationCheck.collapsed(view)
      guard host.window.firstResponder === view.fields[0].text else { throw Refusal.invalid }
    } else {
      guard host.window.firstResponder === view.cancel, !view.confirmProject.isHidden,
        view.source.stringValue == "Imports", view.guide.stringValue.contains("Confirm to edit"),
        !view.source.stringValue.contains("Commit unknown") else { throw Refusal.invalid }
    }
    return view
  }

  static func unassignedCheck() async throws {
    try unassignedInputCheck()
    try await ready()
    try await click("#draft-inbox")
    for _ in 0..<200 {
      if unassigned?.rows.count == 2 { break }
      try await pause(100)
    }
    guard let inbox = unassigned, !inbox.inline, inbox.rows.count == 2,
      !inbox.back.isHidden, inbox.primary.isEnabled else { throw Refusal.invalid }
    try await capture("desktop-inbox")
    inbox.back.performClick(nil)
    try await pause(200)
    guard unassigned == nil else { throw Refusal.invalid }
    try await openLessonsFromHome()
    try await press("lesson-desktop")
    try await screen("Lessons")
    try await verify("!labels.project && !labels.saved")
    host.window.setContentSize(NSSize(width: 1190, height: 780))
    _ = try await draftList(2)
    let observer = try UnassignedBridgeCheck(host.bridge)
    defer { observer.detach() }
    try await press("6")
    let generation = try await observer.sectionToken(draftList(2)).0
    try await capture("unassigned-welcome-dark")
    try await observer.checkNoProject(generation, editor: nil)
    let first = try await openUnassigned("last appointment", allowed: false)
    try await observer.checkNoProject(generation, editor: first)
    try await confirmAndCancel(first)
    try await checkReturnFocus()
    try await observer.checkNoProject(generation, editor: nil)
    let probes = ["lessonOpen", "lessonList", "lessonList"]
    try await observer.verify(["view", "lessonSection"] + probes + probes + probes)

    for (index, name) in ["Reports", "Linked"].enumerated() {
      try await chooseProject(name, observer: observer)
      let wrong = try await openUnassigned("last appointment", allowed: false)
      wrong.primary.performClick(nil)
      guard activeEditor?.view === wrong else { throw Refusal.invalid }
      if index == 0 { try await capture("unassigned-other-project") }
      wrong.cancel.performClick(nil)
      try await checkReturnFocus()
      try await observer.verify(["view", "projectDirectory", "lessonList", "lessonSection"])
    }
    try await staleDestination(observer)
    try await observer.fallback()
    print("Unassigned welcome, cancellation, wrong project, linked checkout and fallback passed")
  }

  static func unassignedSaveCheck() async throws {
    try await ready()
    try await openLessonsFromHome()
    try await press("lesson-desktop")
    try await screen("Lessons")
    try await checkDesktopRevocation()
    let observer = try UnassignedBridgeCheck(host.bridge)
    defer { observer.detach() }
    try await press("6")
    _ = try await draftList(2)
    try await observer.verify(["view", "lessonSection"])
    host.window.setContentSize(NSSize(width: 880, height: 640))
    try await chooseProject("Imports", observer: observer)
    try await checkDraftTabs(draftList(2))
    try await capture("unassigned-list-dark-compact")
    _ = try await openUnassigned("last appointment", allowed: true)
    try await checkDraftExitFocus()
    _ = try await draftList(2)
    try await observer.verify(["view", "projectDirectory", "lessonList", "lessonSection", "view", "catalog",
      "view", "projectDirectory", "lessonList", "lessonSection"])
    observer.reset()
    let stale = try await openUnassigned("last appointment", allowed: true)
    guard stale.colors.dark, stale.source.stringValue.contains("Different commit") else { throw Refusal.invalid }
    try await verify("!document.body.classList.contains('light')")
    try await observer.verify([])
    guard activeEditor?.view === stale else { throw Refusal.invalid }
    stale.cancel.performClick(nil)
    try await checkReturnFocus()
    try await capture("unassigned-return-dark-compact")
    let view = try await openUnassigned("last appointment", allowed: true)
    stale.primary.performClick(nil)
    guard activeEditor?.view === view, view.fields[1].text.isEditable,
      host.window.makeFirstResponder(view.fields[1].text)
    else { throw Refusal.invalid }
    guard let previous = activeEditor else { throw Refusal.invalid }
    view.fields[1].text.string = "password=synthetic"
    view.fields[1].text.didChangeText()
    view.primary.performClick(nil)
    let corrected = try await waitForEditor(replacing: previous).view
    let field = corrected.fields[1].text
    guard field.string == "password=synthetic", host.window.firstResponder === field,
      !corrected.primary.isEnabled else { throw Refusal.invalid }
    let edit = "Read the final appointment even without a trailing line break."
    field.string = edit
    field.didChangeText()
    try await guardUnsavedEdit(corrected)
    guard activeEditor?.view === corrected, corrected.primary.isEnabled,
      corrected.guide.isHidden, !corrected.hint.isHidden
    else { throw Refusal.invalid }
    try await capture("unassigned-review-dark-compact")
    corrected.primary.performClick(nil)
    let afterSave = try await draftList(1)
    guard afterSave.status.stringValue.contains("Saved privately") else { throw Refusal.invalid }
    let remaining = try await openUnassigned("All-day appointments", count: 1, allowed: true)
    remaining.dismiss.performClick(nil)
    let empty = try await draftList(0)
    guard empty.status.stringValue.contains("Draft dismissed"),
      !empty.intro.isHidden, empty.intro.stringValue.contains("No unassigned drafts")
    else { throw Refusal.invalid }
    try await capture("unassigned-empty")
    // With no appearance switch the entire native review stays off the web bridge.
    try await observer.verify([])

    observer.reset()
    try await press("6")
    try await checkDraftTabs(draftList(0))
    try await observer.verify(["view", "lessonList", "lessonSection"])
    try await press("lesson-saved")
    guard unassigned == nil else { throw Refusal.invalid }
    try await verify("document.querySelectorAll('.inbox-card').length === 1")
    let saved = try await openDraft()
    guard saved.view.fields[1].text.string == edit, !saved.view.fields[1].text.isEditable,
      saved.view.savedHints.superview == nil, saved.view.stopHints.superview == nil
    else { throw Refusal.invalid }
    try LessonPresentationCheck.reader(saved.view)
    try await capture("unassigned-saved")
    saved.view.cancel.performClick(nil)
    try await outcome("Review cancelled")
    print("Signed unassigned relaunch, revision warning, edited save, dismissal and private readback passed")
  }
}
