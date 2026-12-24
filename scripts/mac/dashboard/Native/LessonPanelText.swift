import AppKit

// Each editable field owns its undo history. Never put a private selection
// on the pasteboard or allow a later responder to undo a previous review.
@MainActor
final class LessonPanelText: NSTextView {
  private let history = UndoManager()
  override var undoManager: UndoManager? { history }
  var cancel: (() -> Void)?
  var focus: ((Bool) -> Void)?
  var pasteSource: () -> String? = { NSPasteboard.general.string(forType: .string) }

  func configure(_ value: String, editable: Bool, color: NSColor) {
    isEditable = editable
    isSelectable = true
    isRichText = false
    importsGraphics = false
    allowsUndo = editable
    usesFindPanel = false
    writingToolsBehavior = .none
    inlinePredictionType = .no
    isAutomaticTextCompletionEnabled = false
    isContinuousSpellCheckingEnabled = false
    isGrammarCheckingEnabled = false
    isAutomaticQuoteSubstitutionEnabled = false
    isAutomaticDashSubstitutionEnabled = false
    isAutomaticSpellingCorrectionEnabled = false
    isAutomaticLinkDetectionEnabled = false
    isAutomaticTextReplacementEnabled = false
    isAutomaticDataDetectionEnabled = false
    isHorizontallyResizable = false
    isVerticallyResizable = true
    autoresizingMask = [.width]
    maxSize = NSSize(
      width: CGFloat.greatestFiniteMagnitude, height: CGFloat.greatestFiniteMagnitude)
    textContainer?.widthTracksTextView = true
    textContainerInset = NSSize(width: 10, height: 9)
    font = .systemFont(ofSize: 15)
    textColor = color
    insertionPointColor = color
    drawsBackground = false
    string = value
  }

  override func becomeFirstResponder() -> Bool {
    guard super.becomeFirstResponder() else { return false }
    focus?(true)
    return true
  }
  override func resignFirstResponder() -> Bool {
    guard super.resignFirstResponder() else { return false }
    focus?(false)
    return true
  }
  override func menu(for event: NSEvent) -> NSMenu? { nil }
  override func startSpeaking(_ sender: Any?) {}
  override var writablePasteboardTypes: [NSPasteboard.PasteboardType] { [] }
  override func cut(_ sender: Any?) {}
  override func copy(_ sender: Any?) {}
  override func insertTab(_ sender: Any?) { window?.selectNextKeyView(sender) }
  override func insertBacktab(_ sender: Any?) { window?.selectPreviousKeyView(sender) }
  override func cancelOperation(_ sender: Any?) { cancel?() }
  override func insertNewline(_ sender: Any?) { window?.selectNextKeyView(sender) }

  override func paste(_ sender: Any?) {
    guard isEditable, window?.firstResponder === self, let plain = pasteSource() else { return }
    insertText(plain, replacementRange: selectedRange())
  }

  override func performKeyEquivalent(with event: NSEvent) -> Bool {
    guard window?.firstResponder === self else { return super.performKeyEquivalent(with: event) }
    if event.modifierFlags.intersection(.deviceIndependentFlagsMask) == .command {
      switch event.charactersIgnoringModifiers {
      case "a": selectAll(nil)
      case "v" where isEditable: paste(nil)
      case "z" where isEditable: history.undo()
      default: return super.performKeyEquivalent(with: event)
      }
      return true
    }
    return super.performKeyEquivalent(with: event)
  }
}

@MainActor
final class LessonPanelField: NSView {
  override var isFlipped: Bool { true }
  let text = LessonPanelText(frame: NSRect(x: 0, y: 0, width: 600, height: 60))
  let count = NSTextField(labelWithString: "")
  let title = NSTextField(labelWithString: "")
  let readOnly: Bool
  var groupIndex: Int?
  var grouped: Bool { groupIndex != nil }
  private let scroll = NSScrollView()
  private let colors: LessonPanelColors
  private var focused = false

  init(_ name: String, _ value: String, editable: Bool, colors: LessonPanelColors) {
    self.colors = colors
    readOnly = !editable
    super.init(frame: .zero)
    title.stringValue = name
    title.font = .systemFont(ofSize: 14, weight: .semibold)
    title.textColor = colors.bright
    count.font = .systemFont(ofSize: 12)
    count.alignment = .right
    count.toolTip = "UTF-16 code units"
    text.configure(value, editable: editable, color: colors.bright)
    if readOnly {
      count.isHidden = true
      text.textContainerInset = .zero
      text.textContainer?.lineFragmentPadding = 0
      title.textColor = colors.muted
    }
    text.setAccessibilityLabel(name)
    text.focus = { [weak self] focused in
      self?.focused = focused
      self?.update()
    }
    scroll.drawsBackground = false
    scroll.hasVerticalScroller = true
    scroll.autohidesScrollers = true
    scroll.documentView = text
    for part in [title, count, scroll] { addSubview(part) }
    update()
  }
  required init?(coder: NSCoder) { nil }

  func rowHeight(_ width: CGFloat, limit: CGFloat) -> CGFloat {
    guard readOnly, let font = text.font else { return limit }
    let box = NSSize(width: max(1, width - 20), height: CGFloat.greatestFiniteMagnitude)
    let lines = (text.string as NSString).boundingRect(with: box, options: [.usesLineFragmentOrigin, .usesFontLeading],
      attributes: [.font: font]).height
    return min(limit, ceil(lines) + 62)
  }
  func update() {
    let over = LessonPanelInput.tooLong(text.string)
    needsDisplay = true
    count.stringValue = "\(text.string.utf16.count) / 240"
    count.textColor = over ? colors.error : colors.muted
    count.setAccessibilityLabel(
      "\(title.stringValue), \(text.string.utf16.count) of 240 UTF-16 code units")
  }

  override func draw(_ dirtyRect: NSRect) {
    if readOnly {
      if let groupIndex, groupIndex > 0 {
        colors.line.setFill()
        NSRect(x: 14, y: 0, width: bounds.width - 28, height: 1).fill()
      }
      if focused {
        colors.mint.setStroke()
        NSBezierPath(rect: bounds.insetBy(dx: 1, dy: 1)).stroke()
      }
      return
    }
    let box = bounds.divided(atDistance: 23, from: .minYEdge).remainder.insetBy(dx: 4.5, dy: 4.5)
    colors.drawInput(box, focused: focused, invalid: LessonPanelInput.tooLong(text.string))
  }

  override func layout() {
    super.layout()
    title.frame = NSRect(x: 0, y: 0, width: bounds.width - 152, height: 21)
    count.frame = NSRect(x: bounds.width - 150, y: 1, width: 150, height: 20)
    let box: NSRect
    if grouped {
      title.frame = NSRect(x: 16, y: 15, width: 117, height: 22)
      box = NSRect(x: 144, y: 15, width: bounds.width - 160, height: bounds.height - 24)
    } else if readOnly {
      box = NSRect(x: 0, y: 25, width: bounds.width, height: bounds.height - 29)
    } else {
      box = NSRect(x: 6, y: 29, width: bounds.width - 12, height: bounds.height - 35)
    }
    guard scroll.frame != box else { return }
    scroll.frame = box
    text.minSize = NSSize(width: 0, height: scroll.contentSize.height)
    text.setFrameSize(scroll.contentSize)
    text.sizeToFit()
  }
}
