import AppKit

// A press can span an engine timeout or navigation. Retire the control itself
// as well as the controller callback before any replacement becomes live.
@MainActor
final class LessonPanelButton: NSButton {
  private var retired = false
  var palette: (colors: LessonPanelColors, accent: Bool)? { didSet { updateButtonColors() } }
  override var isEnabled: Bool { didSet { updateButtonColors() } }
  var disabledInk: NSColor? { palette?.colors.muted }
  // AppKit normally fades the title a second time on a disabled control.
  // Keep native hit testing and accessibility, and draw the token color once.
  override func draw(_ dirtyRect: NSRect) {
    guard !isEnabled, let disabledInk else { super.draw(dirtyRect); return }
    let title = NSMutableAttributedString(attributedString: attributedTitle)
    title.addAttribute(.foregroundColor, value: disabledInk, range: NSRange(location: 0, length: title.length))
    let height = ceil(title.size().height)
    title.draw(in: NSRect(x: 0, y: floor((bounds.height - height) / 2), width: bounds.width, height: height))
  }

  private var tracking = false
  private let created = ProcessInfo.processInfo.systemUptime

  override var acceptsFirstResponder: Bool { isEnabled && !retired }
  override var canBecomeKeyView: Bool { acceptsFirstResponder && !isHiddenOrHasHiddenAncestor }

  override func mouseDown(with event: NSEvent) {
    guard !retired, event.timestamp >= created, event.window === window else { return }
    tracking = true
    defer { tracking = false }
    super.mouseDown(with: event)
  }

  func invalidate() {
    guard !retired else { return }
    retired = true
    target = nil
    action = nil
    isEnabled = false
    if tracking {
      cell?.stopTracking(last: .zero, current: .zero, in: self, mouseIsUp: false)
      highlight(false)
    }
  }

  override func drawFocusRingMask() {
    NSBezierPath(roundedRect: bounds, xRadius: 9, yRadius: 9).fill()
  }
  override var focusRingMaskBounds: NSRect { bounds }
}

// Keep the entire original string available to keyboard and VoiceOver users.
// A long location scrolls horizontally in place without a shared field editor.
@MainActor
final class LessonPanelPath: NSScrollView {
  let text = LessonPanelText(frame: NSRect(x: 0, y: 0, width: 100, height: 20))
  var leading = false
  private var length: CGFloat = 0
  private var inspecting = false
  func configure(_ value: String, size: CGFloat, colors: LessonPanelColors) {
    drawsBackground = false
    text.configure(value, editable: false, color: colors.muted)
    text.setAccessibilityLabel(value)
    text.toolTip = value
    text.setAccessibilityHelp("Use the arrow keys to inspect the full path.")
    text.textContainerInset = .zero
    text.textContainer?.lineFragmentPadding = 2
    text.textContainer?.widthTracksTextView = false
    text.textContainer?.containerSize = NSSize(width: 1_000_000, height: 20)
    text.isVerticallyResizable = false
    text.autoresizingMask = []
    let font = NSFont.systemFont(ofSize: size, weight: .medium)
    text.font = font
    length = ceil((value as NSString).size(withAttributes: [.font: font]).width) + 6
    text.focus = { [weak self] focused in
      self?.text.drawsBackground = focused
      self?.text.backgroundColor = colors.field
      self?.inspecting = focused
      self?.needsLayout = true
    }
    text.textContainer?.maximumNumberOfLines = 1
    if documentView !== text { documentView = text }
    text.setFrameSize(.zero)
    needsLayout = true
  }

  override func layout() {
    super.layout()
    let width = inspecting ? max(contentSize.width, length) : contentSize.width
    guard text.frame.width != width else { return }
    text.textContainer?.lineBreakMode = inspecting ? .byClipping : .byTruncatingMiddle
    text.textContainer?.containerSize = NSSize(width: width, height: 22)
    text.alignment = leading || (inspecting && length > contentSize.width) ? .left : .right
    text.setFrameSize(NSSize(width: width, height: contentSize.height))
    if inspecting { text.scrollRangeToVisible(text.selectedRange()) }
    else { contentView.scroll(to: .zero) }
  }
}

@MainActor
final class LessonPanelActions {
  private weak var window: NSWindow?
  private weak var previous: NSResponder?
  private weak var originalDefault: NSButtonCell?
  private var confirmation: NSWindow?
  private var automatic = true

  func attach(
    _ view: LessonPanelLayout, to window: NSWindow, correction: LessonPanelInput.Correction?
  ) {
    self.window = window
    previous = window.firstResponder
    originalDefault = window.defaultButtonCell === view.cancel.cell ? nil : window.defaultButtonCell
    automatic = window.autorecalculatesKeyViewLoop
    window.autorecalculatesKeyViewLoop = false
    view.configureFocus()
    window.defaultButtonCell = view.cancel.cell as? NSButtonCell
    let initial: NSView = view.dismiss.isHidden || !view.operation.isEnabled ? view.cancel : view.fields[0].text
    window.makeFirstResponder(correction.map { view.fields[$0.index].text } ?? initial)
  }

  func allows(_ sender: NSButton, in view: LessonPanelLayout) -> Bool {
    guard let window, window.isVisible, !window.isMiniaturized,
      sender.window === window, window.attachedSheet == nil,
      sender.isDescendant(of: view), sender.isEnabled, !sender.isHiddenOrHasHiddenAncestor
    else { return false }
    return confirmation == nil
  }

  func close(_ view: LessonPanelLayout) {
    guard let window else { return }
    self.window = nil
    view.freeze()
    let sheet = confirmation
    confirmation = nil
    if let sheet, sheet.sheetParent === window {
      window.endSheet(sheet, returnCode: .alertFirstButtonReturn)
    }
    if window.defaultButtonCell == nil || window.defaultButtonCell === view.cancel.cell {
      window.defaultButtonCell = originalDefault
    }
    window.autorecalculatesKeyViewLoop = automatic
    if let responder = window.firstResponder as? NSView, responder.isDescendant(of: view) {
      window.makeFirstResponder(previous)
    }
  }

  func confirmForget(_ view: LessonPanelLayout, confirmed: @escaping @MainActor () -> Void) {
    guard let window, allows(view.primary, in: view) else { return }
    let alert = NSAlert()
    alert.messageText = "Forget this private lesson?"
    alert.informativeText = view.policy.stringValue
    let cancel = alert.addButton(withTitle: "Cancel")
    cancel.keyEquivalent = "\r"
    let forget = alert.addButton(withTitle: "Forget")
    forget.keyEquivalent = ""
    forget.hasDestructiveAction = true
    let sheet = alert.window
    sheet.defaultButtonCell = cancel.cell as? NSButtonCell
    confirmation = sheet
    alert.beginSheetModal(for: window) { [weak self, weak sheet, weak window, weak view] response in
      guard let self, let sheet, let window, let view,
        self.window === window, self.confirmation === sheet, view.window === window
      else { return }
      self.confirmation = nil
      if response == .alertSecondButtonReturn, window.isVisible, !window.isMiniaturized,
        view.primary.isEnabled && !view.isHiddenOrHasHiddenAncestor
      {
        confirmed()
      }
    }
  }
}
