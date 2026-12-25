import AppKit

@MainActor enum GrokConfirmation {
  static func fields(_ values: [String: String]) -> [(String, String)]? {
    guard values.count == 7, let project = values["checkout"], let folder = values["home"],
      [project, folder].allSatisfy({ $0.hasPrefix("/") && LessonPanelInput.plain($0, 4096, path: true) }),
      let operation = values["operation"], LessonPanelInput.operations.contains(operation),
      let symptom = values["symptom"], LessonPanelInput.symptoms.contains(symptom),
      let problem = values["problem"], let fix = values["fix"], let check = values["check"],
      [problem, fix, check].allSatisfy(LessonPanelInput.validText)
    else { return nil }
    return [
      ("Project folder", project), ("Saved folder", folder),
      ("Category", LessonPanelInput.label(operation) + " · " + LessonPanelInput.label(symptom)),
      ("Problem", problem), ("Fix", fix), ("Reported check", check),
    ]
  }

  static func request(_ values: [String: String], live: @escaping () -> Bool) -> Bool {
    guard let rows = fields(values), live() else { return false }
    let app = NSApplication.shared
    if !launched {
      guard app.setActivationPolicy(.accessory) else { return false }
      app.disableRelaunchOnLogin()
      app.finishLaunching()
      launched = true
    }
    guard let screen = NSScreen.main else { return false }
    let size = screen.visibleFrame.size
    let width = min(720, size.width - 40), height = min(670, size.height - 64)
    guard width >= 560, height >= 500 else { return false }
    let panel = GrokPreview(contentRect: NSRect(x: 0, y: 0, width: width, height: height),
      styleMask: [.titled, .closable, .nonactivatingPanel], backing: .buffered, defer: false)
    panel.configure(rows)
    return panel.ask(app, live: live)
  }

  private static var launched = false
}

// A dedicated helper can request a single decision without activating the app
// or redirecting keystrokes intended for the foreground Terminal session.
@MainActor final class GrokPreview: NSPanel {
  private let cancel = LessonPanelButton()
  private let send = LessonPanelButton()
  private let countdown = NSTextField(labelWithString: "Cancels in 90 seconds")
  private var accepted = false
  private var valid: (() -> Bool)?

  func configure(_ rows: [(String, String)]) {
    title = "Project Memory"
    isRestorable = false
    isReleasedWhenClosed = false
    hidesOnDeactivate = false
    level = .floating
    collectionBehavior = [.transient, .moveToActiveSpace, .ignoresCycle, .fullScreenAuxiliary]
    let palette = LessonPanelColors(dark: effectiveAppearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua)
    backgroundColor = palette.canvas
    guard let bounds = contentView?.bounds else { return }
    let body = LessonPanelSurface(frame: bounds, colors: palette, context: "Confirm draft")
    body.hideChrome()
    contentView = body
    let width = body.bounds.width, height = body.bounds.height
    let heading = NSTextField(labelWithString: "Grok CLI  ·  Source unverified")
    heading.font = .systemFont(ofSize: 21, weight: .bold)
    heading.textColor = palette.bright
    heading.frame = NSRect(x: 22, y: 18, width: width - 44, height: 27)
    let note = NSTextField(labelWithString: "Check the project and text. This only queues a private draft on this Mac.")
    note.font = .systemFont(ofSize: 14)
    note.textColor = palette.muted
    note.frame = NSRect(x: 22, y: 49, width: width - 44, height: 21)
    let card = NSView(frame: NSRect(x: 20, y: 84, width: width - 40, height: height - 158))
    card.wantsLayer = true
    card.layer?.backgroundColor = palette.field.cgColor
    card.layer?.cornerRadius = LessonPanelColors.radius
    for part in [heading, note, card] { body.addSubview(part) }
    let short = max(48, floor(card.bounds.height / 8))
    let tall = floor((card.bounds.height - short * 3) / 3)
    var y = card.bounds.height
    var previous: NSView = cancel
    for (index, row) in rows.enumerated() {
      let field = LessonPanelField(row.0, row.1, editable: false, colors: palette)
      let space = index < 3 ? short : tall
      y -= space
      field.groupIndex = index
      field.frame = NSRect(x: 0, y: y, width: card.bounds.width, height: space)
      field.text.cancel = { [weak self] in self?.close() }
      card.addSubview(field)
      previous.nextKeyView = field.text
      previous = field.text
    }
    countdown.frame = NSRect(x: 22, y: height - 46, width: width - 328, height: 19)
    countdown.font = .systemFont(ofSize: 13)
    countdown.textColor = palette.muted
    body.addSubview(countdown)
    body.button(cancel, "Cancel", palette.bright)
    body.button(send, "Send to For review", palette.onAccent, main: true)
    for button in [cancel, send] {
      button.controlSize = .large
      button.target = self
      button.action = #selector(choose)
      button.setAccessibilityLabel(button.attributedTitle.string)
    }
    body.place(cancel, width - 316, height - 56, 104, LessonPanelColors.height)
    body.place(send, width - 200, height - 56, 180, LessonPanelColors.height)
    cancel.keyEquivalent = "\r"
    send.keyEquivalent = ""
    defaultButtonCell = cancel.cell as? NSButtonCell
    initialFirstResponder = cancel
    autorecalculatesKeyViewLoop = false
    previous.nextKeyView = send
    send.nextKeyView = cancel
    center()
  }

  @objc private func choose(_ sender: NSButton) {
    accepted = sender === send && isVisible && occlusionState.contains(.visible)
      && send.isEnabled && !send.isHiddenOrHasHiddenAncestor && !isMiniaturized
    orderOut(nil)
  }

  override func cancelOperation(_ sender: Any?) { orderOut(nil) }

  // Continue checking even while AppKit tracks a held mouse press.
  @objc private func checkSession(_ timer: Timer) {
    if valid?() != true {
      valid = nil
      cancel.invalidate()
      send.invalidate()
      send.isEnabled = false
      orderOut(nil)
    }
  }

  func ask(_ app: NSApplication, live: @escaping () -> Bool) -> Bool {
    let end = ContinuousClock.now + .seconds(90)
    valid = { ContinuousClock.now < end && live() && ContinuousClock.now < end }
    guard valid?() == true else { return false }
    let timer = Timer(timeInterval: 0.4, target: self, selector: #selector(checkSession),
      userInfo: nil, repeats: true)
    RunLoop.main.add(timer, forMode: .common)
    defer {
      timer.invalidate()
      valid = nil
      cancel.invalidate()
      send.invalidate()
      close()
    }
    orderFrontRegardless()
    while isVisible, ContinuousClock.now < end {
      let seconds = max(1, ContinuousClock.now.duration(to: end).components.seconds + 1)
      countdown.stringValue = "Cancels in \(seconds) seconds"
      if let event = app.nextEvent(matching: .any, until: Date(timeIntervalSinceNow: 0.4),
        inMode: .default, dequeue: true) {
        app.sendEvent(event)
      }
      app.updateWindows()
    }
    return accepted && valid?() == true
  }
}
