import AppKit

// The dashboard owns the sidebar. This view covers its entire content pane.
@MainActor
final class LessonPanelLayout: LessonPanelSurface {
  let fields: [LessonPanelField]
  let operation = LessonPanelPicker(), symptom = LessonPanelPicker()
  private let taskLabel = NSTextField(labelWithString: "Operation")
  private let issueLabel = NSTextField(labelWithString: "Symptom")
  let dismiss = LessonPanelButton()
  let hint = NSTextField(labelWithString: ""), time = NSTextField(labelWithString: "")
  let guide = NSTextField(labelWithString: ""), policy = NSTextField(labelWithString: "")
  private let badge = NSTextField(labelWithString: "Unverified")
  private let title = NSTextField(labelWithString: ""), source = NSTextField(labelWithString: "")
  private let pill = NSView()

  init(_ input: LessonPanelInput, dark: Bool) {
    let palette = LessonPanelColors(dark: dark)
    fields = zip(LessonPanelInput.titles, input.original).map {
      LessonPanelField($0, $1, editable: input.pending, colors: palette)
    }
    super.init(frame: NSRect(x: 0, y: 0, width: 692, height: 640), colors: palette, context: "Review on Mac")
    surface(pill, colors.badge, 13)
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
    if input.pending {
      label(taskLabel, 13, colors.bright, .semibold)
      label(issueLabel, 13, colors.bright, .semibold)
      operation.configure(taskLabel.stringValue, LessonPanelInput.operations, input.operation)
      symptom.configure(issueLabel.stringValue, LessonPanelInput.symptoms, input.symptom)
      picker(operation)
      picker(symptom)
    } else {
      label(title, 27, colors.bright, .bold)
    }
    label(badge, 12, colors.badgeText, .semibold, .center)
    label(source, 14, colors.muted)
    source.toolTip = source.stringValue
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
    let ink = input.pending ? colors.onAccent : colors.error
    button(primary, input.pending ? "Save privately" : "Forget…", ink, main: input.pending)
    primary.hasDestructiveAction = !input.pending
    primary.keyEquivalent = ""
  }

  required init?(coder: NSCoder) { nil }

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
    let l = inset, r = w - inset, span = w - 2 * inset, heading = headingY
    if dismiss.isHidden {
      let size: CGFloat = small ? 23 : 27
      if title.font?.pointSize != size { title.font = .systemFont(ofSize: size, weight: .bold) }
      place(title, l, heading, span - 118, small ? 34 : 40)
    } else {
      place(taskLabel, l, heading + 6, 75, 20)
      placePicker(operation, l + 77, heading - 3, 138)
      place(issueLabel, l + 231, heading + 6, 75, 20)
      placePicker(symptom, l + 306, heading - 3, 205)
    }
    place(pill, r - 100, heading + 2, 100, 26)
    place(badge, r - 100, heading + 7, 100, 18)
    place(source, l, heading + 41, span, 21)
    let first = heading + (small ? 68 : 86)
    let foot = h - 139
    let stride = floor((foot - first) / 3)
    for (index, field) in fields.enumerated() {
      place(field, l, first + CGFloat(index) * stride, span, stride - 13)
    }
    place(guide, l, foot, span, 17)
    place(policy, l, foot + 18, span, 17)
    place(hint, l, foot + 36, span, 17)
    place(dismiss, l, h - 58, 100, 39)
    place(time, dismiss.isHidden ? l : l + 114, h - 47, 210, 18)
    place(cancel, r - 244, h - 58, 92, 39)
    place(primary, r - 140, h - 58, 140, 39)
  }
}
