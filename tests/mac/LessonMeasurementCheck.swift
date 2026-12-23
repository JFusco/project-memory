import AppKit

@MainActor
enum LessonMeasurementCheck {
  private enum Failure: Error { case display, association, editing, reply, reader }

  // This panel fixture tests rendering and decisions only. The signed
  // review driver separately exercises the engine and private channel.
  private static func card(_ result: LessonMeasurement? = nil, revision: Bool? = true,
    correction: LessonPanelInput.Correction? = nil) -> LessonPanelInput
  {
    LessonPanelInput(kind: result == nil ? "pending" : "saved", project: "demo",
      checkout: "/Projects/demo", folder: "/Project Memory/Saved Tasks",
      operation: "test", symptom: "incomplete-result",
      problem: "The file count missed tests in subfolders.",
      fix: "Include matching test files at every folder depth.",
      check: "Compared the selected files with the committed test files.",
      agents: result == nil ? ["codex-desktop"] : [], sameRevision: result == nil ? revision : nil,
      correction: correction, measurement: result)
  }

  static func verify(_ window: NSWindow, _ shots: URL) async throws {
    guard let host = window.contentView else { throw Failure.display }
    var replies = [[String: String]]()
    func open(_ input: LessonPanelInput, _ dark: Bool = false) -> LessonPanelController {
      replies = []
      let panel = LessonPanelController(input, deadline: ProcessInfo.processInfo.systemUptime + 540,
        dark: dark) { replies.append($0) }
      panel.view.frame = host.bounds
      host.addSubview(panel.view)
      panel.activate()
      return panel
    }
    func checkSave(_ view: LessonPanelLayout, linked: Bool) throws {
      var expected = ["action": "save", "operation": "test", "symptom": "incomplete-result",
        "problem": view.fields[0].text.string, "fix": view.fields[1].text.string,
        "check": view.fields[2].text.string]
      if linked { expected["claim"] = "node-test-inventory/v1" }
      view.primary.performClick(nil)
      view.claim.performClick(nil)
      guard replies == [expected], !view.claim.isEnabled else { throw Failure.reply }
    }
    for revision in [true, false, nil] {
      let panel = open(card(revision: revision))
      defer { panel.detach() }
      let view = panel.view
      guard view.claim.isHidden == (revision != true), view.claim.isEnabled == (revision == true),
        view.claim.state == .off, view.badge.stringValue == "Unverified"
      else { throw Failure.association }
      // A changed control state without its explicit action is insufficient.
      view.claim.state = .on
      try checkSave(view, linked: false)
    }
    do {
      let panel = open(card())
      defer { panel.detach() }
      let claim = panel.view.claim
      panel.view.isHidden = true
      claim.state = .on
      guard claim.sendAction(claim.action, to: claim.target), claim.state == .off
      else { throw Failure.association }
      panel.view.isHidden = false
      panel.view.claim.performClick(nil)
      guard claim.state == .on else { throw Failure.association }
      panel.view.claim.state = .off
      try checkSave(panel.view, linked: false)
    }
    for dark in [false, true] {
      let panel = open(card(), dark)
      defer { panel.detach() }
      let view = panel.view
      let theme = dark ? "dark" : "light"
      guard view.fields.last?.text.nextKeyView === view.claim, view.claim.nextKeyView === view.dismiss,
        window.makeFirstResponder(view.claim), view.claim.accessibilityLabel() == view.claim.title,
        view.claim.accessibilityHelp()?.contains("No tests run") == true,
        view.claim.intrinsicContentSize.width <= view.claim.frame.width,
        view.fields[2].frame.maxY < view.claim.frame.minY, view.claim.frame.maxY < view.guide.frame.minY
      else { throw Failure.display }
      view.claim.performClick(nil)
      guard view.claim.state == .on else { throw Failure.association }
      try await LessonPanelCheck.capture(window, shots.appendingPathComponent("lesson-claim-\(theme).png"))
      view.cancel.performClick(nil)
      guard replies.isEmpty, view.hint.stringValue.contains("discard") else { throw Failure.association }
      if dark { view.claim.performClick(nil) }
      try checkSave(view, linked: !dark)
    }
    for correction in [nil, LessonPanelInput.Correction.fix] {
      let panel = open(card(correction: correction))
      defer { panel.detach() }
      let view = panel.view
      guard view.claim.state == .off, view.claim.isEnabled == (correction == nil)
      else { throw Failure.association }
      for field in view.fields {
        if field.text === view.fields[0].text && correction != nil { continue }
        if view.claim.isEnabled { view.claim.performClick(nil) }
        field.text.string += " Updated."
        field.text.didChangeText()
        guard view.claim.state == .off, view.claim.isEnabled else { throw Failure.editing }
      }
      for (picker, other) in [(view.operation, "Import"), (view.symptom, "Timeout")] {
        let original = picker.indexOfSelectedItem
        view.claim.performClick(nil)
        picker.selectItem(withTitle: other)
        picker.sendAction(picker.action, to: picker.target)
        guard view.claim.state == .off, view.claim.isHidden else { throw Failure.editing }
        picker.selectItem(at: original)
        picker.sendAction(picker.action, to: picker.target)
        guard view.claim.state == .off, view.claim.isEnabled else { throw Failure.editing }
      }
      if correction != nil { view.claim.performClick(nil) }
      try checkSave(view, linked: correction != nil)
    }
    do {
      let panel = open(card())
      defer { panel.detach() }
      let view = panel.view
      view.claim.performClick(nil)
      view.fields[2].text.string += " Changed without a notification."
      try checkSave(view, linked: false)
    }
    for (result, badge, phrase) in [
      (LessonMeasurement.verified, "Fix verified", "parent missed"),
      (.compared, "Search compared", "one commit"),
      (.contradicted, "Contradicted", "pattern missed files"),
      (.unsupported, "Unsupported", "no supported Node"),
      (.unavailable, "Unavailable", "couldn’t check"),
      (.unassociated, "No check linked", "no independent check"),
    ] {
      for dark in [false, true] {
        let panel = open(card(result), dark)
        defer { panel.detach() }
        let view = panel.view
        let text = [view.title, view.badge, view.source, view.detail]
        guard view.claim.superview == nil, view.badge.stringValue == badge,
          view.source.stringValue.contains(phrase), view.detail.stringValue.contains("No tests ran"),
          view.badge.accessibilityLabel()?.contains(phrase) == true,
          view.badge.accessibilityLabel()?.contains("No tests ran") == true,
          view.fields.map({ $0.title.stringValue }) == ["Reported problem", "Reported fix", "Reported check"],
          view.primary.title == "Forget…", view.primary.isEnabled, window.firstResponder === view.cancel
        else { throw Failure.reader }
        // The smallest width also applies to tall windows with larger text and wider margins.
        for height: CGFloat in [700, 640] {
          view.setFrameSize(NSSize(width: 692, height: height))
          view.layoutSubtreeIfNeeded()
          guard text.allSatisfy({ view.bounds.contains($0.frame) &&
            $0.intrinsicContentSize.width <= $0.frame.width &&
            $0.intrinsicContentSize.height <= $0.frame.height }),
            view.title.frame.maxX < view.badge.frame.minX,
            view.source.frame.maxY < view.detail.frame.minY,
            view.detail.frame.maxY < view.fields[0].frame.minY
          else { throw Failure.reader }
          if result == .unassociated {
            let original = view.title.stringValue
            defer { view.title.stringValue = original }
            for task in LessonPanelInput.operations {
              for issue in LessonPanelInput.symptoms {
                view.title.stringValue = LessonPanelInput.label(task) + " · " + LessonPanelInput.label(issue)
                guard view.title.intrinsicContentSize.width <= view.title.frame.width else { throw Failure.reader }
              }
            }
          }
        }
        let theme = dark ? "dark" : "light"
        try await LessonPanelCheck.capture(window,
          shots.appendingPathComponent("lesson-\(result.rawValue)-\(theme).png"))
        view.cancel.performClick(nil)
        guard replies == [["action": "cancel"]] else { throw Failure.reply }
      }
    }
  }
}
