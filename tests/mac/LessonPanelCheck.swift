import AppKit

// Capture the disposable native window only.
@MainActor
enum LessonPanelCheck {
  private enum Failure: Error { case input, display, choice, capture }

  static func card(_ saved: Bool = false, _ correction: String? = nil) throws -> LessonPanelInput {
    var data: [String: Any] = [
      "kind": saved ? "saved" : "pending", "project": "demo",
      "checkout": "/Projects/demo", "folder": "/Project Memory/Saved Tasks",
      "operation": "import", "symptom": "incomplete-result",
      "problem": "The final row was skipped when the file ended without a line break.",
      "fix": "Flush the last buffered row at the end of the file.",
      "check": "Compared row counts with and without a trailing line break.",
      "agents": saved ? [] : ["codex-desktop", "claude"],
    ]
    data["sameRevision"] = saved ? NSNull() : true as Any
    if saved { data["measurement"] = "unassociated" }
    if let correction { data["correction"] = correction }
    func parse(_ key: String, _ value: Any) throws -> LessonPanelInput? {
      var candidate = data
      candidate[key] = value
      return LessonPanelInput.parse(try JSONSerialization.data(withJSONObject: candidate))
    }
    guard let input = try parse("operation", "import"), try parse("action", "save") == nil,
      try parse("operation", "other") == nil, try parse("symptom", "other") == nil,
      try parse("folder", "/Projects/👩‍💻/🗂️") != nil, try parse("checkout", "/A\u{200D}B") == nil,
      try parse("check", "Hidden\u{200B}separator") == nil, try parse("fix", "Text 👩‍💻") == nil,
      try parse("claim", "node-test-inventory-hint/v1") == nil, try parse("recall", true) == nil,
      try parse("hintOptIn", true) == nil,
      try parse("agents", ["claude", "claude"]) == nil, try parse("agents", ["Codex CLI"]) == nil,
      try parse("correction", NSNull()) == nil,
      try parse("correction", saved ? "fix" : "bad") == nil
    else { throw Failure.input }
    let receipt = String(repeating: "a1", count: 32)
    guard try parse("reportReceipt", "bad") == nil, try parse("reportReceipt", NSNull()) == nil,
      (try parse("reportReceipt", receipt) != nil) == saved
    else { throw Failure.input }
    var listing = data
    listing.removeValue(forKey: "measurement")
    listing.removeValue(forKey: "correction")
    guard LessonPanelInput.parse(try JSONSerialization.data(withJSONObject: listing), listing: true) != nil
    else { throw Failure.input }
    listing["reportReceipt"] = receipt
    guard LessonPanelInput.parse(try JSONSerialization.data(withJSONObject: listing), listing: true) == nil
    else { throw Failure.input }
    if saved {
      guard input.guidance.hasPrefix("Reviewed"), !input.policy.contains("fingerprint")
      else { throw Failure.input }
      data["measurement"] = "unavailable"
      guard try parse("reportReceipt", receipt)?.measurement == .unavailable
      else { throw Failure.input }
      data["operation"] = "test"
      data["measurement"] = "verified"
      guard try parse("reportReceipt", receipt)?.measurement == .verified
      else { throw Failure.input }
      guard try parse("hintOptIn", true)?.hintOptIn == true else { throw Failure.input }
      data["hintOptIn"] = true
      guard try parse("reportReceipt", receipt) == nil else { throw Failure.input }
    }
    return input
  }

  static func capture(_ window: NSWindow, _ destination: URL) async throws {
    try await Task.sleep(for: .milliseconds(450))
    guard window.isVisible, window.windowNumber > 0 else { throw Failure.display }
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture")
    process.arguments = ["-x", "-o", "-l", String(window.windowNumber), destination.path]
    try process.run()
    process.waitUntilExit()
    if process.terminationStatus != 0 { throw Failure.capture }
  }

  static func savedHintFrames() throws -> [LessonPanelInput] {
    let frame: [String: Any] = [
      "kind": "saved", "project": "demo", "checkout": "/Projects/demo", "folder": "/Saved",
      "agents": [String](), "sameRevision": NSNull(), "operation": "test", "symptom": "incomplete-result",
      "problem": "The file count missed tests in subfolders.", "fix": "Check every folder depth.",
      "check": "Compared the selected files with all matching files.", "hintOptIn": true,
    ]
    func parse(_ fields: [String: Any], listing: Bool = false) throws -> LessonPanelInput? {
      let data = try JSONSerialization.data(withJSONObject: frame.merging(fields) { _, new in new })
      return LessonPanelInput.parse(data, listing: listing)
    }
    let pending: [String: Any] = ["kind": "pending", "agents": ["codex"], "sameRevision": true]
    guard try parse([:]) == nil, try parse([:], listing: true) == nil,
      try parse(pending) == nil, try parse(pending, listing: true) == nil,
      try parse(["measurement": "verified"], listing: true) == nil,
      try parse(["measurement": "unassociated"]) == nil,
      try parse(["measurement": "unavailable", "operation": "import"]) == nil,
      try parse(["measurement": "unavailable", "symptom": "timeout"]) == nil,
      try parse(["measurement": "verified", "agents": ["codex"]]) == nil,
      try parse(["measurement": "verified", "grant": "forbidden"]) == nil
    else { throw Failure.input }
    for value: Any in [false, NSNull(), 1, "true", [true]] as [Any] {
      guard try parse(["measurement": "verified", "hintOptIn": value]) == nil else { throw Failure.input }
    }
    return try ["verified", "compared", "contradicted", "unsupported", "unavailable"].map { state in
      guard let input = try parse(["measurement": state]), input.hintOptIn == true,
        input.measurement?.rawValue == state else { throw Failure.input }
      return input
    }
  }

  private static func verifyShortcuts(_ window: NSWindow, _ view: LessonPanelLayout) throws {
    let fields = [view.folder.text, view.scope.text] + view.fields.map { $0.text }
    let original = fields.map { $0.string }
    // Never read, replace or clear the operator's pasteboard.
    for field in fields { field.pasteSource = { "Synthetic shortcut text" } }
    func command(_ key: String, _ code: UInt16) throws {
      guard let event = NSEvent.keyEvent(
        with: .keyDown, location: .zero, modifierFlags: .command,
        timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber,
        context: nil, characters: key, charactersIgnoringModifiers: key,
        isARepeat: false, keyCode: code)
      else { throw Failure.choice }
      guard window.performKeyEquivalent(with: event) else { throw Failure.choice }
    }
    for target in [view.fields[1].text, view.fields[2].text] {
      for field in fields { field.setSelectedRange(NSRange(location: 0, length: 0)) }
      guard window.makeFirstResponder(target) else { throw Failure.choice }
      try command("a", 0)
      guard fields.allSatisfy({ field in
        field.selectedRange() == NSRange(location: 0, length: field === target ? field.string.utf16.count : 0)
      }) else { throw Failure.choice }
      target.undoManager?.beginUndoGrouping()
      try command("v", 9)
      target.undoManager?.endUndoGrouping()
      guard target.string == "Synthetic shortcut text",
        zip(fields, original).allSatisfy({ $0.0 === target || $0.0.string == $0.1 })
      else { throw Failure.choice }
      try command("z", 6)
      guard fields.map({ $0.string }) == original else { throw Failure.choice }
    }
  }

  static func verify(shots: URL) async throws {
    let window = NSWindow(
      contentRect: NSRect(x: 0, y: 0, width: 692, height: 640),
      styleMask: [.titled, .closable], backing: .buffered, defer: false)
    window.isReleasedWhenClosed = false
    window.isRestorable = false
    defer { window.close() }
    window.center()
    window.makeKeyAndOrderFront(nil)
    try await LessonMeasurementCheck.verify(window, shots)
    guard let host = window.contentView else { throw Failure.display }
    var replies = [[String: String]]()
    func open(_ input: LessonPanelInput, dark: Bool = false, time: Double = 540)
      -> LessonPanelController
    {
      replies = []
      let editor = LessonPanelController(
        input, deadline: ProcessInfo.processInfo.systemUptime + time, dark: dark
      ) { replies.append($0) }
      editor.view.frame = host.bounds
      host.addSubview(editor.view)
      editor.activate()
      return editor
    }
    do {
      let path = "/Projects/" + String(repeating: "nested-folder/", count: 24) + "example-with-a-long-name"
      let input = try card()
      let long = LessonPanelInput(kind: input.kind, project: "example-with-a-long-name", checkout: path, folder: input.folder,
        operation: input.operation, symptom: input.symptom, problem: input.problem, fix: input.fix,
        check: input.check, agents: input.agents, sameRevision: input.sameRevision, correction: nil,
        measurement: nil, hintOptIn: nil)
      let panel = open(long, dark: true)
      defer { panel.detach() }
      let view = panel.view
      let label = view.scope.text
      view.layoutSubtreeIfNeeded()
      try await capture(window, shots.appendingPathComponent("lesson-long-path.png"))
      guard label.alignment == .right, label.string == "Checkout   " + path,
        label.textContainer?.lineBreakMode == .byTruncatingMiddle, view.folder.text.alignment == .right,
        label.frame.width <= view.scope.contentSize.width,
        window.makeFirstResponder(label) else { throw Failure.display }
      label.setSelectedRange(NSRange(location: label.string.utf16.count, length: 0))
      view.layoutSubtreeIfNeeded()
      label.scrollRangeToVisible(label.selectedRange())
      guard label.frame.width > view.scope.contentSize.width,
        label.textContainer?.lineBreakMode == .byClipping, label.string.hasSuffix(path)
      else { throw Failure.display }
    }
    for (code, index, reason) in [
      ("problem", 0, "Revise Problem"), ("fix", 1, "Revise Fix"),
      ("check", 2, "Revise Reported check"), ("distinct", 0, "different descriptions"),
      ("substantive", 2, "what you ran or what you compared"),
    ] {
      let editor = open(try card(false, code))
      defer { editor.detach() }
      let (view, field) = (editor.view, editor.view.fields[index].text)
      guard !view.primary.isEnabled, window.firstResponder === field,
        view.hint.stringValue.contains(reason), !view.hint.stringValue.contains(field.string)
      else { throw Failure.choice }
      field.string = "Checked row counts with a final line break."
      field.didChangeText()
      guard view.primary.isEnabled, replies.isEmpty else { throw Failure.choice }
    }
    for saved in [false, true] {
      for dark in [false, true] {
        window.setContentSize(
          dark ? NSSize(width: 978, height: 780) : NSSize(width: 692, height: 640))
        var input = try card(saved)
        if saved && !dark { input.reportReceipt = String(repeating: "a1", count: 32) }
        let editor = open(input, dark: dark)
        defer { editor.detach() }
        let (view, field) = (editor.view, editor.view.fields[1].text)
        let focus: NSView = saved ? view.cancel : view.fields[0].text
        guard
          view.fields.allSatisfy({
            $0.text.isEditable != saved && !$0.text.isRichText
              && $0.text.writingToolsBehavior == .none
              && !$0.text.isAutomaticSpellingCorrectionEnabled && $0.frame.width > 0
              && view.bounds.contains($0.frame)
          }), view.primary.keyEquivalent.isEmpty, view.dismiss.isHidden == saved,
          view.primary.title == (saved ? "Forget…" : "Save privately"),
          view.time.stringValue.hasPrefix("9 min"),
          window.firstResponder === focus, window.defaultButtonCell === view.cancel.cell,
          view.fields[2].frame.maxY < view.guide.frame.minY,
          view.policy.frame.maxY < view.hint.frame.minY,
          view.scope.text.string.contains(input.checkout),
          view.folder.text.string.contains(input.folder),
          view.bounds.contains(view.primary.frame), window.attachedSheet == nil,
          view.cancel.nextKeyView === view.primary,
          (view.operation.superview == nil) == saved, (view.symptom.superview == nil) == saved
        else { throw Failure.display }
        let file = (saved ? "lesson-saved-" : "lesson-review-") + (dark ? "dark" : "light")
        try await capture(window, shots.appendingPathComponent(file + ".png"))
        if saved {
          if let receipt = input.reportReceipt {
            guard view.guide.stringValue.hasPrefix("Reported automatically"),
              view.guide.toolTip == receipt, view.badge.stringValue == "No independent check",
              view.policy.stringValue.contains("30 days"),
              [view.guide, view.policy].allSatisfy({ $0.intrinsicContentSize.width <= $0.bounds.width })
            else { throw Failure.display }
          }
          try LessonPresentationCheck.reader(view)
          view.primary.performClick(nil)
          try await Task.sleep(for: .milliseconds(350))
          guard let alert = window.attachedSheet, replies.isEmpty else { throw Failure.choice }
          if dark {
            window.endSheet(alert, returnCode: .alertSecondButtonReturn)
          } else {
            editor.detach()
          }
          try await Task.sleep(for: .milliseconds(350))
          let expected = dark ? [["action": "forget"]] : []
          guard window.attachedSheet == nil, replies == expected else { throw Failure.choice }
          continue
        }
        try verifyShortcuts(window, view)
        try LessonPresentationCheck.expand(view)
        try await capture(window, shots.appendingPathComponent(file + "-classification.png"))
        let (operation, symptom) = (view.operation, view.symptom)
        guard operation.titleOfSelectedItem == "Import",
          symptom.titleOfSelectedItem == "Incomplete result",
          operation.numberOfItems == 8, symptom.numberOfItems == 6
        else { throw Failure.display }
        operation.selectItem(withTitle: "Export")
        operation.sendAction(operation.action, to: operation.target)
        view.cancel.performClick(nil)
        guard replies.isEmpty, view.hint.stringValue.contains("discard")
        else { throw Failure.choice }
        symptom.selectItem(withTitle: "Missing dependency")
        symptom.sendAction(symptom.action, to: symptom.target)
        view.cancel.performClick(nil)
        guard replies.isEmpty else { throw Failure.choice }
        view.classification.performClick(nil)
        try LessonPresentationCheck.collapsed(view)
        let long = String(repeating: "🌻", count: 121)
        field.string = long
        field.didChangeText()
        guard !view.primary.isEnabled, field.string == long, window.firstResponder === field,
          view.fields[1].count.stringValue == "242 / 240",
          view.hint.stringValue.contains("Fix exceeds")
        else { throw Failure.choice }
        field.string = "Read the final buffered row at the end of the file."
        field.didChangeText()
        view.back.performClick(nil)
        guard replies.isEmpty, view.hint.stringValue.contains("discard")
        else { throw Failure.choice }
        view.primary.performClick(nil)
        view.dismiss.performClick(nil)
        let expected = [
          "action": "save", "operation": "export", "symptom": "missing-dependency",
          "problem": input.problem, "fix": field.string, "check": input.check,
        ]
        guard replies == [expected] else { throw Failure.choice }
      }
    }
    for key in ["dismiss", "back", "cancel", "expired"] {
      let editor = open(try card(), time: key == "expired" ? -1 : 60)
      defer { editor.detach() }
      let view = editor.view
      if key == "dismiss" { view.dismiss.performClick(nil) }
      if key == "back" { view.back.performClick(nil) }
      if key == "cancel" { view.cancelOperation(nil) }
      view.primary.performClick(nil)
      let action = key == "dismiss" ? "dismiss" : "cancel"
      guard replies == [["action": action]] else { throw Failure.choice }
    }
  }
}
