import AppKit

@MainActor
enum LessonMeasurementCheck {
  private enum Failure: Error { case display, association, editing, reply, reader }

  // This panel fixture tests rendering and decisions only. The signed
  // review driver separately exercises the engine and private channel.
  private static func card(_ result: LessonMeasurement? = nil, revision: Bool? = true,
    correction: LessonPanelInput.Correction? = nil, agents: [String] = ["codex-desktop"]) -> LessonPanelInput
  {
    LessonPanelInput(kind: result == nil ? "pending" : "saved", project: "demo",
      checkout: "/Projects/demo", folder: "/Project Memory/Saved Tasks",
      operation: "test", symptom: "incomplete-result",
      problem: "The file count missed tests in subfolders.",
      fix: "Include matching test files at every folder depth.",
      check: "Compared the selected files with the committed test files.",
      agents: result == nil ? agents : [], sameRevision: result == nil ? revision : nil,
      correction: correction, measurement: result, hintOptIn: nil)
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
    func checkSave(_ view: LessonPanelLayout, linked: Bool, hint: Bool = false) throws {
      var expected = ["action": "save", "operation": "test", "symptom": "incomplete-result",
        "problem": view.fields[0].text.string, "fix": view.fields[1].text.string,
        "check": view.fields[2].text.string]
      if linked { expected["claim"] = hint ? "node-test-inventory-hint/v1" : "node-test-inventory/v1" }
      view.primary.performClick(nil)
      view.claim.performClick(nil)
      view.recall.performClick(nil)
      guard replies == [expected], !view.claim.isEnabled, !view.recall.isEnabled else { throw Failure.reply }
    }
    for revision in [true, false, nil] {
      let panel = open(card(revision: revision, agents: ["claude"]))
      defer { panel.detach() }
      let view = panel.view
      guard view.claim.isHidden == (revision != true), view.claim.isEnabled == (revision == true),
        view.claim.state == .off, view.badge.stringValue == "Unverified", view.recall.isHidden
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
      let panel = open(card(correction: correction, agents: ["claude"]))
      defer { panel.detach() }
      let view = panel.view
      guard view.claim.state == .off, view.claim.isEnabled == (correction == nil),
        view.recall.isHidden, view.recall.state == .off
      else { throw Failure.association }
      for field in view.fields {
        if field.text === view.fields[0].text && correction != nil { continue }
        if view.claim.isEnabled { try optIn(view) }
        field.text.string += " Updated."
        field.text.didChangeText()
        guard view.claim.state == .off, view.claim.isEnabled, view.recall.state == .off, view.recall.isHidden
        else { throw Failure.editing }
      }
      try LessonPresentationCheck.expand(view)
      for (picker, other) in [(view.operation, "Import"), (view.symptom, "Timeout")] {
        let original = picker.indexOfSelectedItem
        try optIn(view)
        picker.selectItem(withTitle: other)
        picker.sendAction(picker.action, to: picker.target)
        guard view.claim.state == .off, view.claim.isHidden, view.recall.isHidden, view.recall.state == .off
        else { throw Failure.editing }
        picker.selectItem(at: original)
        picker.sendAction(picker.action, to: picker.target)
        guard view.claim.state == .off, view.claim.isEnabled else { throw Failure.editing }
      }
      if correction != nil { view.claim.performClick(nil) }
      try checkSave(view, linked: correction != nil)
    }
    do {
      let panel = open(card(agents: ["codex"]))
      defer { panel.detach() }
      let view = panel.view
      try optIn(view)
      view.fields[2].text.string += " Changed without a notification."
      try checkSave(view, linked: false)
    }
    for agents in [
      ["cursor"], ["codex-desktop"], ["grok-build"], ["codex", "cursor"],
      ["grok"], ["grok", "claude", "codex"],
    ] {
      let panel = open(card(agents: agents))
      defer { panel.detach() }
      let view = panel.view
      view.claim.performClick(nil)
      guard view.recall.isHidden, !view.recall.isEnabled, view.recall.superview == nil
      else { throw Failure.association }
      view.recall.state = .on
      view.recall.sendAction(view.recall.action, to: view.recall.target)
      try checkSave(view, linked: true)
    }
    for dark in [false, true] {
      let panel = open(card(agents: ["claude", "codex"]), dark)
      defer { panel.detach() }
      let view = panel.view
      try optIn(view)
      guard view.recall.title == "Let Claude Code, Codex CLI request a prewritten hint automatically",
        view.recall.accessibilityLabel() == view.recall.title,
        view.recall.accessibilityHelp()?.contains(view.disclosure.stringValue) == true,
        view.disclosure.stringValue.contains("later commit"), view.disclosure.stringValue.contains("saved match"),
        view.disclosure.stringValue.contains("No lesson text"), view.guide.stringValue.contains("Revoke access"),
        view.claim.nextKeyView === view.recall, view.recall.nextKeyView === view.dismiss,
        window.makeFirstResponder(view.recall)
      else { throw Failure.display }
      try verifyLayout(view)
      if !dark { view.recall.performClick(nil) }
      let theme = dark ? "dark" : "light"
      try await LessonPanelCheck.capture(window, shots.appendingPathComponent("lesson-hints-\(theme).png"))
      try checkSave(view, linked: true, hint: dark)
    }
    for reason in ["unlinked", "rejected", "rejected-link", "forged", "off"] {
      let panel = open(card(agents: ["codex"]))
      defer { panel.detach() }
      let view = panel.view
      guard view.recall.title == "Let Codex CLI request a prewritten hint automatically"
      else { throw Failure.association }
      if reason == "forged" {
        view.claim.performClick(nil)
        view.recall.state = .on
      } else {
        try optIn(view)
        if reason == "unlinked" {
          view.claim.performClick(nil)
          guard view.recall.state == .off, view.recall.isHidden else { throw Failure.association }
          view.claim.performClick(nil)
        } else if reason == "rejected" || reason == "rejected-link" {
          view.isHidden = true
          let box = reason == "rejected" ? view.recall : view.claim
          guard box.sendAction(box.action, to: box.target) else { throw Failure.association }
          view.isHidden = false
          if reason == "rejected-link" {
            guard view.claim.state == .off, view.recall.isHidden else { throw Failure.association }
            view.claim.performClick(nil)
          }
        } else { view.recall.state = .off }
        guard view.recall.state == .off else { throw Failure.association }
        if reason == "rejected" { view.recall.state = .on }
      }
      try checkSave(view, linked: true)
    }
    // The saved choice survives an inconclusive check. It never makes the
    // saved text editable, changes the measurement or offers new permission.
    for input in try LessonPanelCheck.savedHintFrames() {
      for dark in [false, true] {
        let panel = open(input, dark)
        defer { panel.detach() }
        let view = panel.view
        guard let result = input.measurement, view.badge.stringValue == result.badge,
          view.detail.stringValue == result.detail, view.recall.superview == nil, view.claim.superview == nil,
          view.fields.allSatisfy({ !$0.text.isEditable }), view.savedHints.stringValue.contains("automatic hints"),
          view.savedHints.stringValue.contains("still needs a match and current access"),
          view.stopHints.stringValue.contains("forget this lesson"),
          view.stopHints.stringValue.contains("Revoke access in Lesson Sources"),
          view.policy.stringValue == input.policy, view.guide.stringValue == input.guidance
        else { throw Failure.reader }
        for height: CGFloat in [700, 640] {
          view.setFrameSize(NSSize(width: 692, height: height))
          view.layoutSubtreeIfNeeded()
          let rows = [view.savedHints, view.stopHints, view.guide, view.policy]
          guard rows.allSatisfy({ $0.superview === view && !$0.isHidden && view.bounds.contains($0.frame) &&
            $0.intrinsicContentSize.width <= $0.frame.width && $0.intrinsicContentSize.height <= $0.frame.height }),
            zip(rows, rows.dropFirst()).allSatisfy({ $0.frame.maxY < $1.frame.minY }),
            view.fields[2].frame.maxY < view.savedHints.frame.minY
          else { throw Failure.display }
        }
        if result == .unavailable {
          let theme = dark ? "dark" : "light"
          try await LessonPanelCheck.capture(window, shots.appendingPathComponent("lesson-saved-hints-\(theme).png"))
        }
        view.cancel.performClick(nil)
        guard replies == [["action": "cancel"]] else { throw Failure.reply }
      }
    }
    for (result, badge, phrase) in [
      (LessonMeasurement.verified, "Fix verified", "parent missed"),
      (.compared, "Search compared", "one commit"),
      (.contradicted, "Contradicted", "pattern missed files"),
      (.unsupported, "Unsupported", "no supported Node"),
      (.unavailable, "Unavailable", "couldn’t check"),
      (.unassociated, "No independent check", "no independent check"),
    ] {
      for dark in [false, true] {
        let panel = open(card(result), dark)
        defer { panel.detach() }
        let view = panel.view
        try LessonPresentationCheck.reader(view)
        guard window.firstResponder === view.cancel else { throw Failure.reader }
        if result == .unassociated { try LessonPresentationCheck.evidence(view) }
        let text = [view.title, view.badge, view.source, view.detail]
        guard view.savedHints.superview == nil, view.stopHints.superview == nil,
          view.claim.superview == nil, view.recall.superview == nil, view.badge.stringValue == badge,
          view.source.stringValue.contains(phrase), view.detail.stringValue.contains("No tests ran"),
          view.badge.accessibilityLabel()?.contains(phrase) == true,
          view.badge.accessibilityLabel()?.contains("No tests ran") == true,
          view.fields.map({ $0.title.stringValue }) == ["Reported problem", "Reported fix", "Reported check"],
          view.primary.title == "Forget…", view.primary.isEnabled, !view.source.isHidden, !view.detail.isHidden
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

extension LessonMeasurementCheck {
  private static func optIn(_ view: LessonPanelLayout) throws {
    guard view.recall.isHidden, view.recall.state == .off else { throw Failure.association }
    view.claim.performClick(nil)
    guard !view.recall.isHidden, view.recall.isEnabled, view.recall.state == .off
    else { throw Failure.association }
    view.recall.performClick(nil)
    guard view.recall.state == .on else { throw Failure.association }
  }

  private static func verifyLayout(_ view: LessonPanelLayout) throws {
    for height: CGFloat in [700, 640] {
      view.setFrameSize(NSSize(width: 692, height: height))
      view.layoutSubtreeIfNeeded()
      let rows: [NSView] = [view.claim, view.recall, view.disclosure, view.guide, view.policy]
      guard rows.allSatisfy({ view.bounds.contains($0.frame) &&
        $0.intrinsicContentSize.width <= $0.frame.width && $0.intrinsicContentSize.height <= $0.frame.height }),
        zip(rows, rows.dropFirst()).allSatisfy({ $0.frame.maxY < $1.frame.minY }),
        view.fields.allSatisfy({ $0.frame.height >= 74 }),
        view.fields[2].frame.maxY < view.claim.frame.minY, view.policy.frame.maxY < view.hint.frame.minY
      else { throw Failure.display }
    }
  }
}
