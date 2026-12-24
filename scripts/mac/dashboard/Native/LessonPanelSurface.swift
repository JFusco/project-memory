import AppKit

// Shared native Lessons chrome. Both screens leave the existing navigation
// rail in place and keep private controls outside the web document.
@MainActor class LessonPanelSurface: NSView {
  override var isFlipped: Bool { true }
  let colors: LessonPanelColors
  let back = LessonPanelButton(), cancel = LessonPanelButton(), primary = LessonPanelButton()
  let folder = LessonPanelPath(), scope = LessonPanelPath()
  let notice = NSTextField(labelWithString: "")
  private let bar = NSView(), divider = NSView(), rule = NSView()
  var small: Bool { bounds.height < 700 }
  var inset: CGFloat { small ? 22 : 32 }
  var top: CGFloat { small ? 58 : 68 }
  var headingY: CGFloat { top + (small ? 29 : 37) }

  init(frame: NSRect, colors: LessonPanelColors, context: String) {
    self.colors = colors
    super.init(frame: frame)
    appearance = NSAppearance(named: colors.dark ? .darkAqua : .aqua)
    wantsLayer = true
    layer?.backgroundColor = colors.canvas.cgColor
    surface(bar, colors.bar)
    surface(divider, colors.line)
    surface(rule, colors.line)
    notice.stringValue = "●   Local only   ·   " + context
    label(notice, 12, colors.mint, .semibold)
    addSubview(folder)
    addSubview(scope)
  }
  required init?(coder: NSCoder) { nil }

  func hideChrome() {
    for item in [bar, notice, divider, rule, back, folder, scope] { item.isHidden = true }
  }

  func surface(_ view: NSView, _ color: NSColor, _ radius: CGFloat = 0) {
    view.wantsLayer = true
    view.layer?.backgroundColor = color.cgColor
    view.layer?.cornerRadius = radius
    if view.superview !== self { addSubview(view) }
  }

  func label(
    _ field: NSTextField, _ size: CGFloat, _ color: NSColor,
    _ weight: NSFont.Weight = .regular, _ align: NSTextAlignment = .left
  ) {
    field.font = .systemFont(ofSize: size, weight: weight)
    field.textColor = color
    field.alignment = align
    field.lineBreakMode = .byTruncatingMiddle
    field.maximumNumberOfLines = 1
    addSubview(field)
  }

  func button(_ button: NSButton, _ text: String, _ color: NSColor, main: Bool = false) {
    button.isBordered = false
    button.setButtonType(.momentaryChange)
    button.focusRingType = .exterior
    let style = NSMutableParagraphStyle()
    style.alignment = button === back ? .left : .center
    button.alignment = style.alignment
    button.attributedTitle = NSAttributedString(
      string: text,
      attributes: [
        .foregroundColor: color, .font: NSFont.systemFont(ofSize: 14, weight: .semibold),
        .paragraphStyle: style,
      ])
    if button === back {
      addSubview(button)
    } else {
      surface(button, main ? colors.mint : colors.field, 9)
      if let control = button as? LessonPanelButton {
        control.palette = (colors, main)
      } else if !main {
        button.layer?.borderWidth = 1
        button.layer?.borderColor = colors.line.cgColor
      }
    }
  }

  func picker(_ item: LessonPanelPicker) {
    item.controlSize = .large
    item.focusRingType = .none
    item.lineBreakMode = .byTruncatingMiddle
    addSubview(item)
  }

  func placePicker(_ item: LessonPanelPicker, _ x: CGFloat, _ y: CGFloat, _ width: CGFloat) {
    place(item, x - 4, y - 4, width + 8, LessonPanelColors.height + 8)
  }

  func place(_ item: NSView, _ x: CGFloat, _ y: CGFloat, _ width: CGFloat, _ height: CGFloat) {
    item.frame = NSRect(x: x, y: y, width: width, height: height)
  }

  override func layout() {
    super.layout()
    let (w, h, l) = (bounds.width, bounds.height, inset)
    let span = w - 2 * l
    place(bar, 0, 0, w, 43)
    place(notice, l, 13, 216, 18)
    place(folder, l + 224, 13, span - 224, 18)
    place(divider, 0, 42, w, 1)
    place(back, l, top - 7, 128, 32)
    place(scope, l + 142, top, span - 142, 20)
    place(rule, l, h - 76, span, 1)
  }
}

extension LessonPanelButton {
  // Changing enabled state, including retiring a control while a decision
  // is in flight, must change both the label and its surface together.
  func updateButtonColors() {
    guard let (colors, accent) = palette else { return }
    let highlighted = isEnabled && accent
    layer?.backgroundColor = (highlighted ? colors.mint : colors.field).cgColor
    layer?.borderColor = colors.line.cgColor
    layer?.borderWidth = highlighted ? 0 : 1
    needsDisplay = true
  }
}
