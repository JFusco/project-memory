import AppKit
import WebKit

// All selections and native actions in this driver use the disposable proof fixture.
extension Smoke {
  static var activeEditor: LessonPanelController? { host.bridge?.review.workspace?.editor }

  // Check the actual stroke at the left edge, away from text and rounded corners.
  static func edge(_ field: NSView, in bitmap: NSBitmapImageRep, includes token: NSColor) -> Bool {
    // Window captures use the display profile. Compare native RGB samples in that profile.
    guard bitmap.colorSpace.colorSpaceModel == .rgb, bitmap.bitsPerSample == 8,
      let target = token.usingColorSpace(bitmap.colorSpace), let window = field.window else { return false }
    let expected = [target.redComponent, target.greenComponent, target.blueComponent]
      .map { Int(round($0 * 255)) }
    let box = field.convert(field.bounds, to: nil)
    let scale = CGFloat(bitmap.pixelsWide) / window.frame.width
    let y = bitmap.pixelsHigh - Int(box.midY * scale)
    let start = Int(box.minX * scale)
    guard y >= 0, y < bitmap.pixelsHigh, start >= 0, start + Int(8 * scale) <= bitmap.pixelsWide
    else { return false }
    return (start..<(start + Int(8 * scale))).contains { x in
      var sample = [Int](repeating: 0, count: bitmap.samplesPerPixel)
      bitmap.getPixel(&sample, atX: x, y: y)
      return zip(sample, expected).allSatisfy { abs($0 - $1) <= 3 }
    }
  }

  static func waitForEditor(replacing old: LessonPanelController? = nil) async throws -> LessonPanelController {
    for _ in 0..<150 {
      if let current = activeEditor, current !== old, current.view.window === host.window { return current }
      try await pause(100)
    }
    print("Native editor did not become ready")
    throw Refusal.invalid
  }

  static func outcome(_ message: String) async throws {
    for _ in 0..<150 {
      if activeEditor == nil, try await js("!!$('lesson-outcome')") == "true",
        try await js("$('lesson-outcome').textContent").contains(message) { return }
      try await pause(100)
    }
    print("Expected decision status missing")
    throw Refusal.invalid
  }

  static func openDraft() async throws -> LessonPanelController {
    try await press("lesson-open-0")
    return try await waitForEditor()
  }

  static func reviewPreview(_ name: String) async throws {
    try await expect("Claude Code, Codex CLI · Same commit")
    try await verify("document.querySelectorAll('.inbox-card button').length===2 && !JSON.stringify(snapshot).includes('Flush the last') && !JSON.stringify(snapshot).includes('Compared row counts')")
    if !name.contains("light") { try await interruptedList() }
    let panel = try await openDraft()
    try LessonPresentationCheck.collapsed(panel.view)
    try await checkRail(panel)
    guard host.window.attachedSheet == nil, host.window.firstResponder === panel.view.fields[0].text,
      panel.view.frame.maxX == host.window.contentView?.bounds.maxX else { throw Refusal.invalid }
    try await js("window.duplicate='',post('lessonOpen',{generation,index:1,dark:true}).then(r=>window.duplicate=r.state),undefined")
    let colors = LessonPanelColors(dark: !name.contains("light"))
    for (token, color) in [("edge", colors.inputBorder), ("accent", colors.mint), ("field", colors.field), ("ink", colors.bright), ("muted", colors.muted)] {
      guard let rgb = color.usingColorSpace(.sRGB) else { throw Refusal.invalid }
      let components = [rgb.redComponent, rgb.greenComponent, rgb.blueComponent]
      let hex = "#" + components.map { String(format: "%02x", Int(round($0 * 255))) }.joined()
      try await verify("getComputedStyle(document.body).getPropertyValue('--color-\(token)').trim().toLowerCase()==='\(hex)'")
    }
    guard host.window.makeFirstResponder(panel.view.fields[1].text) else { throw Refusal.invalid }
    try await capture(name)
    let image = try Data(contentsOf: URL(fileURLWithPath: args[3] + "/" + name + ".png"))
    guard let bitmap = NSBitmapImageRep(data: image) else { throw Refusal.invalid }
    for (i, field) in panel.view.fields.enumerated() {
      guard edge(field, in: bitmap, includes: colors.inputBorder),
        edge(field, in: bitmap, includes: colors.mint) == (i == 1)
      else { print("Missing field border or incorrect focus ring", i); throw Refusal.invalid }
    }
    try await verify("window.duplicate==='busy'")
    panel.view.cancel.performClick(nil)
    try await outcome("Review cancelled")
    try await verify("document.activeElement.dataset.action==='lesson-open-0'")
  }

  static func decisionChecks() async throws {
    // Only an explicit affirmative response in the native confirmation forgets a save.
    let saved = try await openDraft()
    guard !saved.view.fields[0].text.isEditable, host.window.firstResponder === saved.view.cancel,
      saved.view.savedHints.superview == nil, saved.view.stopHints.superview == nil
    else { throw Refusal.invalid }
    try LessonPresentationCheck.reader(saved.view)
    try await capture("in-app-saved-dark")
    saved.view.primary.performClick(nil)
    try await pause()
    guard let confirmation = host.window.attachedSheet else { throw Refusal.invalid }
    host.window.endSheet(confirmation, returnCode: .alertSecondButtonReturn)
    try await outcome("Lesson forgotten")
    try await expect("No saved lessons")
    try await press("lesson-pending")
    let first = try await openDraft()
    let original = first.view.fields[1].text.string
    let edit = "Omit the password label"
    first.view.fields[1].text.string = edit
    first.view.fields[1].text.didChangeText()
    try await guardUnsavedEdit(first.view)
    first.view.primary.performClick(nil)
    let corrected = try await waitForEditor(replacing: first)
    let fix = corrected.view.fields[1].text
    guard fix.string == edit, host.window.firstResponder === fix,
      !corrected.view.primary.isEnabled else { throw Refusal.invalid }
    fix.string = original
    fix.didChangeText()
    corrected.view.primary.performClick(nil)
    corrected.view.dismiss.performClick(nil)
    try await outcome("Lesson saved privately")
    try await verify("document.querySelectorAll('.inbox-card').length === 1")
    try await press("lesson-saved")
    let reread = try await openDraft()
    guard reread.view.fields[1].text.string == original else { throw Refusal.invalid }
    reread.view.back.performClick(nil)
    try await outcome("Review cancelled")
    try await press("lesson-pending")
    let last = try await openDraft()
    last.view.dismiss.performClick(nil)
    try await outcome("hidden for 30 days")
    try await expect("No suggestions for review in this checkout")
    print("Signed in-app review, correction, save, forget and dismissal passed")
  }

  static func selectLessons() async throws {
    useLessons = true
    try await ready()
    try await click("#picker")
    try await screen("Lessons")
    try await openProjectSettings()
    try await press("saved")
    try await press("6")
  }

  static func measurementCheck() async throws {
    try await selectLessons()
    if args[8] == "denied" {
      try await press("lesson-saved")
      let reader = try await openDraft()
      guard reader.view.badge.stringValue == "Unavailable",
        reader.view.savedHints.superview == nil, reader.view.stopHints.superview == nil,
        reader.view.fields[0].text.string.contains("manual count")
      else { throw Refusal.invalid }
      try await capture("reader-denied")
      reader.view.back.performClick(nil)
      try await outcome("Review cancelled")
      print("Signed reader withheld evidence after installation denial")
      return
    }
    let verified = args[8] == "verified"
    if (try await js("document.body.classList.contains('light')") == "true") == verified {
      try await press("theme")
    }
    let panel = try await openDraft()
    guard !panel.view.claim.isHidden, panel.view.claim.state == .off else {
      print("Missing test-file selection choice")
      throw Refusal.invalid
    }
    let problem = panel.view.fields[0].text.string
    panel.view.claim.performClick(nil)
    guard panel.view.claim.state == .on else { throw Refusal.invalid }
    guard !panel.view.recall.isHidden, panel.view.recall.isEnabled,
      panel.view.recall.state == .off else { throw Refusal.invalid }
    if verified {
      panel.view.recall.performClick(nil)
      guard panel.view.recall.state == .on else { throw Refusal.invalid }
    }
    try await capture("linked-" + args[8])
    panel.view.primary.performClick(nil)
    try await outcome("Lesson saved privately")
    try await press("lesson-saved")
    try await verify("!JSON.stringify(snapshot).includes('node-test-inventory') && !document.body.innerText.includes('Search compared') && !document.body.innerText.includes('Fix verified')")
    try await verify("!JSON.stringify(snapshot).includes('hintOptIn') && !document.body.innerText.includes('automatic hints')")
    let reader = try await openDraft()
    try LessonPresentationCheck.reader(reader.view)
    let expected = verified ? "Fix verified" : "Search compared"
    guard reader.view.fields[0].text.string == problem,
      (reader.view.savedHints.superview === reader.view) == verified,
      (reader.view.stopHints.superview === reader.view) == verified,
      reader.view.savedHints.stringValue.contains("opted in to automatic hints") == verified,
      reader.view.stopHints.stringValue.contains("Revoke access") == verified,
      reader.view.badge.stringValue == expected, reader.view.detail.stringValue.contains("No tests ran")
    else {
      print("Signed reader failed to reproduce", expected, reader.view.badge.stringValue)
      throw Refusal.invalid
    }
    try await capture("reader-" + args[8])
    reader.view.back.performClick(nil)
    try await outcome("Review cancelled")
    print("Signed inbox reader reproduced", expected)
  }

  static func cancelledReviewCheck() async throws {
    let sibling = try LessonChannel(contents: URL(fileURLWithPath: args[7]), opening: false)
    defer { sibling.cancel() }
    guard await sibling.receive() == nil else { throw Refusal.invalid }
    try await selectLessons()
    try await press("lesson-saved")
    let saved = try await openDraft()
    try await press("refresh")
    guard activeEditor == nil, saved.view.window == nil else { throw Refusal.invalid }
    try await press("lesson-saved")
    _ = try await openDraft()
    host.window.miniaturize(nil)
    try await pause()
    let old = host.web!
    host.webViewWebContentProcessDidTerminate(old)
    try await ready()
    guard host.window.isMiniaturized, host.web !== old, activeEditor == nil else { throw Refusal.invalid }
    host.window.deminiaturize(nil)
    try await pause()
    try await selectLessons()
    try await press("lesson-saved")
    _ = try await openDraft()
    host.webViewWebContentProcessDidTerminate(host.web)
    host.windowWillClose(Notification(name: NSWindow.willCloseNotification, object: host.window))
    try await pause()
    guard host.web == nil, host.bridge == nil else { throw Refusal.invalid }
    print("Sibling app, navigation, minimized and closed-window checks passed")
  }

  static func deadlineCheck() async throws {
    try await selectLessons()
    let start = ProcessInfo.processInfo.systemUptime
    let editor = try await openDraft()
    try await pause(62000)
    guard activeEditor === editor else { throw Refusal.invalid }
    while activeEditor === editor && ProcessInfo.processInfo.systemUptime - start < 635 {
      try await pause(500)
    }
    guard activeEditor == nil, ProcessInfo.processInfo.systemUptime - start >= 599 else {
      throw Refusal.invalid
    }
    editor.view.primary.performClick(nil)
    try await ready()
    try await press("refresh")
    try await verify("document.querySelectorAll('.inbox-card').length === 2")
    print("Production deadline expired without applying a decision")
  }
}
