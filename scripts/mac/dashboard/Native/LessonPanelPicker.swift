import AppKit

// Keep native menu tracking, keyboard navigation and accessibility. Only
// the closed control shares the editor's field, border and focus treatment.
@MainActor
final class LessonPanelPicker: NSPopUpButton {
  override var acceptsFirstResponder: Bool { isEnabled }
  override var canBecomeKeyView: Bool { isEnabled && !isHiddenOrHasHiddenAncestor }
  override func becomeFirstResponder() -> Bool {
    needsDisplay = true
    return super.becomeFirstResponder()
  }

  override func resignFirstResponder() -> Bool {
    needsDisplay = true
    return super.resignFirstResponder()
  }

  override func draw(_ dirtyRect: NSRect) {
    guard let colors = (superview as? LessonPanelSurface)?.colors else {
      super.draw(dirtyRect)
      return
    }
    let box = bounds.insetBy(dx: 4.5, dy: 4.5)
    colors.drawInput(box, focused: isEnabled && window?.firstResponder === self)
    let style = NSMutableParagraphStyle()
    style.lineBreakMode = .byTruncatingMiddle
    let text = NSAttributedString(string: titleOfSelectedItem ?? "", attributes: [
      .font: NSFont.systemFont(ofSize: LessonPanelColors.size, weight: .medium),
      .foregroundColor: isEnabled ? colors.bright : colors.muted, .paragraphStyle: style,
    ])
    let height = ceil(text.size().height)
    let inset = LessonPanelColors.inset, end = LessonPanelColors.end
    text.draw(in: NSRect(x: box.minX + inset, y: floor(box.midY - height / 2),
      width: max(0, box.width - inset - end), height: height + 1))
    let arrow = NSBezierPath()
    // Match the down icon's 24-unit viewBox in components.js.
    let unit = LessonPanelColors.icon / 24
    let x = box.maxX - end / 2, y = box.midY
    arrow.move(to: NSPoint(x: x - 5 * unit, y: y - 2 * unit))
    arrow.line(to: NSPoint(x: x, y: y + 3 * unit))
    arrow.line(to: NSPoint(x: x + 5 * unit, y: y - 2 * unit))
    arrow.lineWidth = 1.65 * unit
    arrow.lineCapStyle = .round
    arrow.lineJoinStyle = .round
    colors.muted.setStroke()
    arrow.stroke()
  }

  private var choices = [String]()
  var value: String? {
    guard choices.indices.contains(indexOfSelectedItem) else { return nil }
    return choices[indexOfSelectedItem]
  }

  func configure(_ name: String, _ values: [String], _ selected: String) {
    choices = values
    addItems(withTitles: values.map(LessonPanelInput.label))
    selectItem(withTitle: LessonPanelInput.label(selected))
    setAccessibilityLabel(name)
  }
}
