import AppKit

// The dashboard owns the sidebar. This view covers its entire content pane.
@MainActor
final class LessonPanelLayout: NSView {
  override var isFlipped: Bool { true }
  let colors: LessonPanelColors
  let fields: [LessonPanelField]
  let operation = LessonPanelPicker(), symptom = LessonPanelPicker()
  private let taskLabel = NSTextField(labelWithString: "Operation")
  private let issueLabel = NSTextField(labelWithString: "Symptom")
  let back = LessonPanelButton(), dismiss = LessonPanelButton()
  let cancel = LessonPanelButton(), primary = LessonPanelButton()
  let hint = NSTextField(labelWithString: ""), time = NSTextField(labelWithString: "")
  private let notice = NSTextField(labelWithString: "●   Local only   ·   Review on Mac")
  let folder = LessonPanelPath(), scope = LessonPanelPath()
  let guide = NSTextField(labelWithString: ""), policy = NSTextField(labelWithString: "")
  private let badge = NSTextField(labelWithString: "Unverified")
  private let title = NSTextField(labelWithString: ""), source = NSTextField(labelWithString: "")
  private let bar = NSView(), divider = NSView(), rule = NSView(), pill = NSView()

  init(_ input: LessonPanelInput, dark: Bool) {
    let palette = LessonPanelColors(dark: dark)
    colors = palette
    fields = zip(LessonPanelInput.titles, input.original).map {
      LessonPanelField($0, $1, editable: input.pending, colors: palette)
    }
    super.init(frame: NSRect(x: 0, y: 0, width: 692, height: 640))
    appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
    wantsLayer = true
    layer?.backgroundColor = colors.color(0x08131F, 0xF3F7FA).cgColor
    surface(bar, colors.color(0x0B1927, 0xFFFFFF))
    surface(divider, colors.line)
    surface(rule, colors.line)
    surface(pill, colors.color(0x1F3040, 0xE2EBF1), 13)
    folder.configure("Saved folder   \(input.folder)", size: 12, colors: colors)
    let checkoutLabel = input.project.utf16.count > 16 ? "Checkout" : input.project + "   ·"
    scope.configure("\(checkoutLabel)   \(input.checkout)", size: 13, colors: colors)
    guide.stringValue = input.guidance
    policy.stringValue = input.policy
    title.stringValue = input.category
    let names = input.agents.compactMap { LessonPanelInput.clients[$0] }.sorted()
    source.stringValue =
      input.pending
      ? names.joined(separator: ", ") + "  ·  " + input.revision : "Saved privately on this Mac"
    label(notice, 12, colors.mint, .semibold)
    addSubview(folder)
    addSubview(scope)
    if input.pending {
      label(taskLabel, 13, colors.bright, .semibold)
      label(issueLabel, 13, colors.bright, .semibold)
      operation.configure(taskLabel.stringValue, LessonPanelInput.operations, input.operation)
      symptom.configure(issueLabel.stringValue, LessonPanelInput.symptoms, input.symptom)
      addSubview(operation)
      addSubview(symptom)
    } else {
      label(title, 27, colors.bright, .bold)
    }
    label(badge, 12, colors.color(0xC5D6E2, 0x3C5668), .semibold, .center)
    label(source, 14, colors.muted)
    for field in fields { addSubview(field) }
    label(guide, 12, colors.muted)
    label(policy, 12, colors.muted)
    label(hint, 12, colors.error, .medium)
    label(time, 12, colors.muted)
    button(back, input.pending ? "←  For review" : "←  Saved", colors.mint)
    button(dismiss, "Dismiss", colors.bright)
    dismiss.isHidden = !input.pending
    dismiss.setAccessibilityHelp(input.policy)
    button(cancel, "Cancel", colors.bright)
    cancel.keyEquivalent = "\r"
    let ink = input.pending ? colors.color(0x09231F, 0xFFFFFF) : colors.error
    button(primary, input.pending ? "Save privately" : "Forget…", ink, main: input.pending)
    primary.hasDestructiveAction = !input.pending
    primary.keyEquivalent = ""
  }

  required init?(coder: NSCoder) { nil }

  private func surface(_ view: NSView, _ color: NSColor, _ radius: CGFloat = 0) {
    view.wantsLayer = true
    view.layer?.backgroundColor = color.cgColor
    view.layer?.cornerRadius = radius
    addSubview(view)
  }

  private func label(
    _ field: NSTextField, _ size: CGFloat, _ color: NSColor,
    _ weight: NSFont.Weight = .regular, _ align: NSTextAlignment = .left
  ) {
    field.font = .systemFont(ofSize: size, weight: weight)
    field.textColor = color
    field.alignment = align
    field.lineBreakMode = .byTruncatingMiddle
    field.maximumNumberOfLines = 1
    if field === source { field.toolTip = field.stringValue }
    addSubview(field)
  }

  private func button(_ button: NSButton, _ text: String, _ color: NSColor, main: Bool = false) {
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
      if !main {
        button.layer?.borderWidth = 1
        button.layer?.borderColor = colors.line.cgColor
      }
    }
  }

  override func cancelOperation(_ sender: Any?) { cancel.performClick(sender) }
  override func performKeyEquivalent(with event: NSEvent) -> Bool {
    guard event.keyCode == 53, cancel.isEnabled, window?.attachedSheet == nil
    else { return super.performKeyEquivalent(with: event) }
    if !event.isARepeat { cancelOperation(nil) }
    return true
  }

  override func layout() {
    super.layout()
    let (w, h) = (bounds.width, bounds.height)
    let small = h < 700
    let l: CGFloat = small ? 22 : 32
    let (r, span) = (w - l, w - 2 * l)
    func place(_ item: NSView, _ x: CGFloat, _ y: CGFloat, _ width: CGFloat, _ height: CGFloat) {
      item.frame = NSRect(x: x, y: y, width: width, height: height)
    }
    place(bar, 0, 0, w, 43)
    place(notice, l, 13, 216, 18)
    place(folder, l + 224, 13, span - 224, 18)
    place(divider, 0, 42, w, 1)
    let top: CGFloat = small ? 58 : 68
    place(back, l, top - 7, 128, 32)
    place(scope, l + 142, top, span - 142, 20)
    let heading = top + (small ? 29 : 37)
    if dismiss.isHidden {
      let size: CGFloat = small ? 23 : 27
      if title.font?.pointSize != size { title.font = .systemFont(ofSize: size, weight: .bold) }
      place(title, l, heading, span - 118, small ? 34 : 40)
    } else {
      place(taskLabel, l, heading + 6, 75, 20)
      place(operation, l + 77, heading - 3, 138, 34)
      place(issueLabel, l + 231, heading + 6, 75, 20)
      place(symptom, l + 306, heading - 3, 205, 34)
    }
    place(pill, r - 100, heading + 2, 100, 26)
    place(badge, r - 100, heading + 7, 100, 18)
    place(source, l, heading + (small ? 32 : 40), span, 21)
    let first = heading + (small ? 68 : 86)
    let foot = h - 139
    let stride = floor((foot - first) / 3)
    for (index, field) in fields.enumerated() {
      place(field, l, first + CGFloat(index) * stride, span, stride - 13)
    }
    place(guide, l, foot, span, 17)
    place(policy, l, foot + 18, span, 17)
    place(hint, l, foot + 36, span, 17)
    place(rule, l, h - 76, span, 1)
    place(dismiss, l, h - 58, 100, 39)
    place(time, dismiss.isHidden ? l : l + 114, h - 47, 210, 18)
    place(cancel, r - 244, h - 58, 92, 39)
    place(primary, r - 140, h - 58, 140, 39)
  }
}
