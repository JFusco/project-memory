import AppKit

// WebKit reserves the same area for every state, including failures. Only
// AppKit knows whether there are drafts or what any of them contain.
extension UnassignedView {
  func configureSection() {
    hideChrome()
    surface(sectionLine, colors.line)
    heading.stringValue = "Desktop drafts"
    heading.font = .systemFont(ofSize: 17, weight: .semibold)
    for field in [intro, status, warning] { content.addSubview(field) }
    intro.isHidden = true
    setAccessibilityIdentifier("desktop-drafts")
  }

  func layoutSection() {
    // Match #screen's side padding, rail breakpoint and .sheet maximum.
    let compact = (superview?.bounds.width ?? bounds.width) <= 1080
    let left = max(compact ? 20 : 30, (bounds.width - 1120) / 2)
    let right = bounds.width - left
    place(sectionLine, 0, 0, bounds.width, 1)
    place(heading, left, 14, 175, 24)
    place(counter, left + 160, 17, max(0, right - left - 460), 20)
    place(primary, right - 96, 9, 96, 34)
    place(previous, right - (next.isHidden ? 206 : 288), 9, 100, 34)
    place(next, right - 178, 9, 72, 34)
    place(scroll, left, 52, right - left, max(0, bounds.height - 56))
    let width = max(1, scroll.contentSize.width - 16)
    intro.isHidden = !rows.isEmpty || !primary.isEnabled || intro.stringValue.isEmpty
    var y: CGFloat = 0
    for field in [status, warning, intro] {
      if field !== intro { field.isHidden = field.stringValue.isEmpty }
      guard !field.isHidden else { continue }
      field.preferredMaxLayoutWidth = width
      let height = ceil(field.intrinsicContentSize.height) + 3
      place(field, 0, y + 4, width, height)
      y += height + 8
    }
    layoutRows(64, start: y)
  }

  func layoutRows(_ stride: CGFloat, start: CGFloat) {
    let span = scroll.contentSize.width
    content.frame = NSRect(x: 0, y: 0, width: span, height: start + CGFloat(rows.count) * stride)
    for (i, row) in summaries.enumerated() {
      let top = start + CGFloat(i) * stride
      place(row.2, 0, top, span, 1)
      place(row.0, 0, top + stride / 2 - 21, span - 120, 20)
      place(row.1, 0, top + stride / 2 + 4, span - 120, 18)
      place(rows[i], span - 111, top + stride / 2 - 18, 94, 36)
    }
  }
}
