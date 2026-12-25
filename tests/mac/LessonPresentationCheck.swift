import AppKit

@MainActor enum LessonPresentationCheck {
  static func collapsed(_ view: LessonPanelLayout) throws {
    view.layoutSubtreeIfNeeded()
    guard let operation = view.operation.titleOfSelectedItem,
      let symptom = view.symptom.titleOfSelectedItem,
      !view.classification.isHidden, view.classification.canBecomeKeyView,
      !view.title.isHidden, view.title.stringValue == operation + " · " + symptom,
      view.classification.title == "Edit category",
      view.classification.accessibilityLabel()?.contains(operation) == true,
      view.classification.accessibilityLabel()?.contains(symptom) == true,
      view.operation.isHidden, view.symptom.isHidden,
      view.back.nextKeyView === view.classification,
      view.classification.nextKeyView === view.fields[0].text
    else { print("Expected a single keyboard-accessible classification"); throw Refusal.invalid }
  }

  static func expand(_ view: LessonPanelLayout) throws {
    try collapsed(view)
    view.classification.performClick(nil)
    view.layoutSubtreeIfNeeded()
    guard !view.operation.isHidden, !view.symptom.isHidden, view.title.isHidden,
      view.classification.title == "Done", view.window?.firstResponder === view.operation,
      view.operation.isEnabled, view.symptom.isEnabled,
      view.classification.nextKeyView === view.operation,
      view.operation.nextKeyView === view.symptom, view.symptom.nextKeyView === view.fields[0].text,
      view.bounds.contains(view.operation.frame), view.bounds.contains(view.symptom.frame),
      !view.operation.frame.intersects(view.symptom.frame),
      view.operation.frame.maxY <= view.fields[0].frame.minY,
      view.symptom.frame.maxY <= view.fields[0].frame.minY
    else { print("Classification could not be edited in place"); throw Refusal.invalid }
  }

  static func reader(_ view: LessonPanelLayout) throws {
    guard view.cancel.title == "Done", view.primary.title == "Forget…",
      view.fields.count == 3, view.fields.allSatisfy({
        $0.readOnly && !$0.text.isEditable && $0.count.isHidden && !$0.text.string.isEmpty
      })
    else { print("Expected a read-only lesson without counters"); throw Refusal.invalid }
  }

  static func evidence(_ view: LessonPanelLayout) throws {
    guard view.badge.stringValue == "No independent check",
      !view.evidence.isHidden, view.evidence.canBecomeKeyView,
      view.back.nextKeyView === view.evidence, view.evidence.nextKeyView === view.fields[0].text,
      view.source.isHidden, view.detail.isHidden else { throw Refusal.invalid }
    view.evidence.performClick(nil)
    view.layoutSubtreeIfNeeded()
    guard !view.source.isHidden, !view.detail.isHidden,
      view.window?.firstResponder === view.evidence, view.evidence.title == "Hide details",
      view.detail.stringValue.contains("No tests ran") else { throw Refusal.invalid }
  }
}

extension Smoke {
  static func checkDraftExitFocus() async throws {
    guard let window = host.window, let web = host.web, let editor = activeEditor,
      !editor.hasChanges, window.firstResponder === editor.view.fields[0].text else { throw Refusal.invalid }
    try await click("#side [data-action='1']")
    try await screen("Saved tasks")
    guard activeEditor == nil, let responder = window.firstResponder as? NSView,
      responder === web || responder.isDescendant(of: web)
    else { print("Sidebar exit lost focus after Desktop review"); throw Refusal.invalid }
    // Observe the very next key without forcing focus on the page or window.
    try await js("addEventListener('keydown',e=>window.draftExitKey=e.isTrusted && e.key==='k',{once:true,capture:true})")
    for kind: NSEvent.EventType in [.keyDown, .keyUp] {
      guard let key = NSEvent.keyEvent(with: kind, location: .zero, modifierFlags: [],
        timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber,
        context: nil, characters: "k", charactersIgnoringModifiers: "k", isARepeat: false, keyCode: 40)
      else { throw Refusal.invalid }
      window.sendEvent(key)
    }
    for _ in 0..<40 {
      if try await js("window.draftExitKey") == "true" { break }
      try await pause(25)
    }
    try await verify("window.draftExitKey === true")
    try await click("#primary [data-action='6']")
    try await screen("Lessons")
  }

  // Start at the actual edge of the visible page. Only AppKit's Tab traversal
  // may move focus into, between or out of the native controls.
  static func checkDraftTabs(_ strip: UnassignedView) async throws {
    guard let window = strip.window, let web = host.web, strip.inline,
      strip.previous.isHidden, strip.next.isHidden, strip.primary.isEnabled,
      strip.rows.allSatisfy({ $0.canBecomeKeyView })
    else { throw Refusal.invalid }
    let buttons = [strip.primary] + strip.rows
    for forward in [true, false] {
      guard window.makeFirstResponder(web) else { throw Refusal.invalid }
      try await verify("""
        (() => {
          const controls = [...document.querySelectorAll('button, input, select, a[href], [tabindex]')]
            .filter(e => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length &&
              !e.closest('[inert]') && getComputedStyle(e).visibility === 'visible');
          const edge = controls.at(\(forward ? -1 : 0));
          edge?.focus();
          return !!edge && document.activeElement === edge;
        })()
      """)
      func onPage() -> Bool {
        guard let key = window.firstResponder as? NSView else { return false }
        return key === web || key.isDescendant(of: web)
      }
      guard onPage() else { throw Refusal.invalid }
      let ordered = forward ? buttons : Array(buttons.reversed())
      for index in 0...ordered.count {
        if forward { window.selectNextKeyView(nil) } else { window.selectPreviousKeyView(nil) }
        func reached() -> Bool {
          index == ordered.count ? onPage() : window.firstResponder === ordered[index]
        }
        for _ in 0..<20 where !reached() { try await pause(25) }
        guard reached() else {
          print("Desktop drafts keyboard traversal missed", forward ? "Tab" : "Shift-Tab",
            "step", index + 1, "with", strip.rows.count, "drafts")
          throw Refusal.invalid
        }
      }
    }
    print("Tab and Shift-Tab traveled through Desktop drafts and back to the page", strip.rows.count)
  }

  static func guardUnsavedEdit(_ view: LessonPanelLayout) async throws {
    guard let bridge = host.bridge, let pane = bridge.review.workspace,
      let window = pane.window, let parent = pane.superview else { throw Refusal.invalid }
    let sidebar = pane.convert(NSPoint(x: 30, y: pane.bounds.midY), to: parent)
    let edited = view.fields[1].text.string
    guard let token = Int(try await js("generation")) else { throw Refusal.invalid }
    for action in ["catalog", "permissions"] {
      guard (try? await bridge.handle(["action": action, "generation": token])) == nil,
        pane.editor?.view === view, view.fields[1].text.string == edited
      else { print("An unrelated read crossed the editor boundary"); throw Refusal.invalid }
    }
    guard pane.hitTest(sidebar) === pane,
      (try? await bridge.handle(["action": "view"])) == nil,
      !host.windowShouldClose(window),
      host.applicationShouldTerminate(.shared) == .terminateCancel,
      pane.editor?.view === view, view.fields[1].text.string == edited,
      view.hint.stringValue.contains("Cancel twice")
    else { print("A pending edit was not protected on navigation"); throw Refusal.invalid }
  }

  static func sourcesShortcut() async throws {
    try await press("2")
    try await screen("Client access")
    guard let bridge = host.bridge else { throw Refusal.invalid }
    guard let token = Int(try await js("generation")) else { throw Refusal.invalid }
    for action in ["lessonSection", "lessonSources"] {
      let request: Object = ["action": action, "generation": token, "dark": true]
      let hostile: [Object] = [["generation": token + 1], ["dark": 1], ["index": 0], ["decision": "save"]]
      for injection in hostile {
        let invalid = request.merging(injection) { _, new in new }
        guard (try? await bridge.handle(invalid)) == nil, host.sources == nil,
          bridge.review.workspace?.unassignedView == nil else { throw Refusal.invalid }
      }
    }
    let observer = try UnassignedBridgeCheck(bridge)
    defer { observer.detach() }
    try await press("lesson-sources")
    for _ in 0..<100 where host.sources == nil { try await pause(50) }
    guard let panel = host.sources, host.window.firstResponder === panel.view.back,
      !host.web.canBecomeKeyView, !panel.live, !panel.view.confirm.isEnabled,
      (try? await bridge.handle(["action": "refresh"])) == nil
    else { print("Lesson Sources shortcut did not open the native controls"); throw Refusal.invalid }
    try await observer.verify(["lessonSources"])
    panel.view.back.performClick(nil)
    guard host.sources == nil, host.web.acceptsFirstResponder else { throw Refusal.invalid }
    try await screen("Client access")
    try await press("6")
    try await screen("Lessons")
  }
}
