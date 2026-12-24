import AppKit

private final class DraftRows: NSView {
  override var isFlipped: Bool { true }
}

@MainActor final class UnassignedView: LessonPanelSurface {
  enum Focus { case back, refresh, previous, next, row(Int) }
  override var acceptsFirstResponder: Bool { true }
  let status = NSTextField(wrappingLabelWithString: "Checking drafts…")
  let previous = LessonPanelButton(), next = LessonPanelButton()
  private(set) var rows = [LessonPanelButton]()
  private let heading = NSTextField(labelWithString: "Unassigned")
  private let intro = NSTextField(wrappingLabelWithString: "Review a Desktop draft and confirm the project before you save.")
  private let warning = NSTextField(wrappingLabelWithString: "")
  private let counter = NSTextField(labelWithString: "")
  private let scroll = NSScrollView()
  private let content = DraftRows()
  private var summaries = [(NSTextField, NSTextField, NSView)]()

  init(frame: NSRect, dark: Bool) {
    super.init(frame: frame, colors: LessonPanelColors(dark: dark), context: "Review on Mac")
    label(heading, 27, colors.bright, .bold)
    folder.isHidden = true
    scope.isHidden = true
    intro.font = .systemFont(ofSize: 14)
    intro.textColor = colors.muted
    addSubview(intro)
    label(counter, 13, colors.muted)
    for field in [status, warning] {
      field.font = .systemFont(ofSize: 13, weight: .medium)
      field.textColor = field === warning ? colors.error : colors.muted
      addSubview(field)
    }
    status.setAccessibilityIdentifier("unassigned-status")
    button(back, "←  Lessons", colors.mint)
    button(primary, "Refresh", colors.bright)
    button(previous, "Previous", colors.bright)
    button(next, "Next", colors.bright)
    for (control, name) in [(back, "back"), (primary, "refresh"), (previous, "previous"), (next, "next")] {
      control.setAccessibilityIdentifier("unassigned-" + name)
    }
    primary.isEnabled = false
    primary.alphaValue = 0.55
    previous.isHidden = true
    next.isHidden = true
    scroll.drawsBackground = false
    scroll.hasVerticalScroller = true
    scroll.autohidesScrollers = true
    scroll.documentView = content
    addSubview(scroll)
  }
  required init?(coder: NSCoder) { nil }

  func populate(_ page: UnassignedPage?, number: Int, notice: String?, failure: String? = nil) {
    status.stringValue = notice.map(UnassignedPage.message) ?? ""
    if let page {
      previous.isHidden = number == 0
      next.isHidden = !page.more
      if page.more || number > 0 { counter.stringValue = "Page \(number + 1)" }
      if page.items.isEmpty {
        intro.stringValue = number == 0 && !page.more && page.withheld == 0
          ? "No unassigned drafts are waiting for review." : "No visible drafts on this page."
      }
      warning.stringValue = page.caution
      for (index, entry) in page.items.enumerated() {
        let action = LessonPanelButton()
        let date = entry.created.formatted(date: .abbreviated, time: .shortened)
        let detail = entry.project + "  ·  " + date
        button(action, "Review", colors.onAccent, main: true)
        action.setAccessibilityLabel("Review " + entry.problem + " · " + detail)
        action.setAccessibilityIdentifier("unassigned-open-\(index)")
        rows.append(action)
        let problem = NSTextField(labelWithString: entry.problem)
        let meta = NSTextField(labelWithString: detail), line = NSView()
        label(problem, 15, colors.bright, .semibold)
        problem.lineBreakMode = .byTruncatingTail
        label(meta, 13, colors.muted)
        surface(line, colors.line)
        summaries.append((problem, meta, line))
        for child in [action, problem, meta, line] as [NSView] { content.addSubview(child) }
      }
    } else {
      intro.stringValue = failure.map(UnassignedPage.message) ?? "Refresh to check waiting drafts."
    }
    primary.isEnabled = true
    primary.alphaValue = 1
    needsLayout = true
  }

  func announce() {
    let text = [status.stringValue, warning.stringValue].filter { !$0.isEmpty }.joined(separator: " ")
    guard let window, !text.isEmpty else { return }
    NSAccessibility.post(element: window, notification: .announcementRequested, userInfo: [
      .announcement: text, .priority: NSAccessibilityPriorityLevel.medium.rawValue,
    ])
  }

  var controls: [LessonPanelButton] { [back, primary] + rows + [previous, next] }

  func configureFocus(_ preferred: Focus?) {
    let order = controls.filter { !$0.isHidden && $0.isEnabled }
    for (item, next) in zip(order, order.dropFirst() + [back]) { item.nextKeyView = next }
    layoutSubtreeIfNeeded()
    guard let preferred else {
      // While a request is pending, Space must never activate a replacement.
      nextKeyView = back
      window?.makeFirstResponder(self)
      return
    }
    guard let window, window.firstResponder === self else { return }
    let target: LessonPanelButton
    switch preferred {
    case .row(let index) where !rows.isEmpty: target = rows[min(index, rows.count - 1)]
    case .back: target = back
    case .next where !next.isHidden: target = next
    case .previous where !previous.isHidden: target = previous
    default: target = primary
    }
    if rows.contains(target) { target.scrollToVisible(target.bounds.insetBy(dx: -4, dy: -10)) }
    window.makeFirstResponder(target)
  }

  func retire() {
    for control in controls { control.invalidate() }
  }

  override func cancelOperation(_ sender: Any?) { back.performClick(sender) }

  override func layout() {
    super.layout()
    let width = bounds.width - 2 * inset, r = bounds.width - inset
    let h = bounds.height, y = headingY
    place(heading, inset, y, width - 120, 36)
    place(primary, r - 98, y, 98, 36)
    func height(_ field: NSTextField) -> CGFloat {
      guard !field.stringValue.isEmpty else { return 0 }
      field.preferredMaxLayoutWidth = max(1, width)
      return ceil(field.intrinsicContentSize.height) + 2
    }
    let hint = height(intro), caution = height(warning), result = height(status)
    place(intro, inset, y + 42, width, hint)
    place(warning, inset, y + 50 + hint, width, caution)
    let start = y + 59 + hint + caution
    let foot = h - (result == 0 ? 88 : 104 + result)
    place(scroll, inset, start, width, max(0, foot - start))
    let stride: CGFloat = small ? 66 : 76
    let span = scroll.contentSize.width
    content.frame = NSRect(x: 0, y: 0, width: span, height: CGFloat(rows.count) * stride)
    for (i, row) in summaries.enumerated() {
      let top = CGFloat(i) * stride
      place(row.2, 0, top, span, 1)
      place(row.0, 0, top + stride / 2 - 21, span - 120, 20)
      place(row.1, 0, top + stride / 2 + 4, span - 120, 18)
      place(rows[i], span - 111, top + stride / 2 - 18, 94, 36)
    }
    place(status, inset, h - 88 - result, width, result)
    place(counter, inset, h - 47, width - 240, 20)
    place(previous, next.isHidden ? r - 106 : r - 218, h - 58, 106, 39)
    place(next, r - 100, h - 58, 100, 39)
  }
}
