import AppKit

@MainActor private final class ClientChoice: NSButton {
  override var acceptsFirstResponder: Bool { isEnabled }
  override var canBecomeKeyView: Bool { isEnabled && !isHiddenOrHasHiddenAncestor }
}

// Only native controls can preview and submit a change of enrollment.
@MainActor final class ProposalSettingsView: LessonPanelSurface {
  let confirm = LessonPanelButton(), refresh = LessonPanelButton(), desktop = LessonPanelButton()
  let target = LessonPanelPicker(), operation = LessonPanelPicker()
  let status = NSTextField(wrappingLabelWithString: "Checking this project…")
  let help = NSTextField(wrappingLabelWithString:
    "Choose who can suggest private lessons. Approval doesn’t confirm a connection. You decide what to save.")
  let detail = NSTextField(wrappingLabelWithString: "")
  let clients: [NSButton] = ProposalEnrollment.clients.map {
    ClientChoice(checkboxWithTitle: LessonPanelInput.clients[$0]!, target: nil, action: nil)
  }
  let states = ProposalEnrollment.clients.map { _ in NSTextField(labelWithString: "") }
  let inactive = ProposalEnrollment.clients.map { NSTextField(labelWithString: LessonPanelInput.clients[$0]!) }
  private let heading = NSTextField(labelWithString: "Lesson sources")
  private let caption = NSTextField(labelWithString: "Clients on this Mac")
  private let change = NSTextField(labelWithString: "Action")
  private let checkout = NSTextField(labelWithString: "Checkout")
  private let other = NSTextField(wrappingLabelWithString: "")
  private let related = NSScrollView()
  private let rows = (0..<3).map { _ in NSView() }

  init(frame: NSRect, dark: Bool) {
    super.init(frame: frame, colors: LessonPanelColors(dark: dark), context: "Manage on Mac")
    label(heading, 27, colors.bright, .bold)
    label(caption, 17, colors.bright, .semibold)
    for title in [change, checkout] { label(title, 13, colors.bright, .semibold) }
    for field in [help, detail, status, other] {
      field.font = .systemFont(ofSize: field === status ? 13 : 14, weight: .regular)
      field.textColor = colors.muted
      field.lineBreakMode = field === other ? .byCharWrapping : .byWordWrapping
      if field !== other { addSubview(field) }
    }
    related.drawsBackground = false
    related.hasVerticalScroller = true
    related.autohidesScrollers = true
    other.isSelectable = true
    related.documentView = other
    related.isHidden = true
    addSubview(related)
    for rule in rows { surface(rule, colors.line) }
    for (i, box) in clients.enumerated() {
      box.setAccessibilityLabel(box.title)
      box.alignment = .left
      box.controlSize = .regular
      addSubview(box)
      label(states[i], 13, colors.muted, .medium, .right)
      label(inactive[i], 14, colors.muted, .semibold)
      inactive[i].setAccessibilityElement(false)
    }
    picker(target)
    picker(operation)
    target.setAccessibilityLabel("Checkout")
    operation.setAccessibilityLabel("Action")
    button(back, "←  Back", colors.mint)
    button(refresh, "Refresh", colors.bright)
    button(desktop, "Desktop drafts", colors.bright)
    button(cancel, "Go back", colors.bright)
    style(primary, "Preview")
    style(confirm, "Confirm")
    confirm.isHidden = true
    cancel.isHidden = true
  }
  required init?(coder: NSCoder) { nil }

  func configureFocus() {
    let header: [NSView] = [back, desktop, refresh, operation, target]
    let footer: [NSView] = [other, cancel, primary, confirm, folder.text, scope.text]
    let order: [NSView] = header + clients + footer
    for (item, next) in zip(order, order.dropFirst() + [back]) { item.nextKeyView = next }
  }

  func style(_ item: NSButton, _ title: String) {
    button(item, title, colors.onAccent, main: true)
    item.setAccessibilityLabel(title)
  }

  func explain(_ text: String, choice: Bool = false, locations: [String] = []) {
    detail.stringValue = text
    detail.textColor = choice ? colors.bright : colors.muted
    other.stringValue = locations.joined(separator: "\n")
    related.isHidden = locations.isEmpty
    related.contentView.scroll(to: .zero)
    needsLayout = true
  }

  func paths(_ root: String, _ home: String) {
    let name = (root as NSString).lastPathComponent
    let prefix = name.utf16.count > 16 ? "Checkout" : name + "   ·"
    scope.configure(root.isEmpty ? "Choose a checkout in Project settings" : prefix + "   " + root,
      size: 13, colors: colors)
    folder.configure(home.isEmpty ? "" : "Saved folder   " + home, size: 12, colors: colors)
    target.toolTip = root
    if window != nil { configureFocus() }
  }

  override func layout() {
    super.layout()
    let w = bounds.width, h = bounds.height
    let l = inset, r = w - inset, span = w - 2 * inset
    let headingTop = headingY
    heading.font = .systemFont(ofSize: small ? 23 : 27, weight: .bold)
    place(heading, l, headingTop, span - 260, 36)
    place(desktop, r - 244, headingTop - 2, 138, 36)
    place(refresh, r - 94, headingTop - 2, 94, 36)
    place(help, l, headingTop + 40, span, 38)
    let controls = headingTop + (small ? 84 : 96)
    place(change, l, controls + 7, 55, 20)
    placePicker(operation, l + 57, controls, 218)
    checkout.isHidden = target.isHidden
    place(checkout, l + 295, controls + 7, 73, 20)
    placePicker(target, l + 370, controls, span - 370)
    place(detail, l, controls + 45, span, 40)
    let section = controls + (small ? 88 : 103)
    let stride: CGFloat = small ? 38 : 46
    let col = (span - 32) / 2
    place(caption, l, section, span, 23)
    for (i, line) in rows.enumerated() {
      place(line, l, section + 30 + CGFloat(i) * stride, span, 1)
    }
    for (i, row) in clients.enumerated() {
      let x = i < 3 ? l : l + col + 32
      let y = section + 30 + CGFloat(i % 3) * stride + (stride - 26) / 2
      place(row, x, y, col - 146, 26)
      place(inactive[i], x + 20, y + 4, col - 166, 20)
      place(states[i], x + col - 145, y + 5, 145, 20)
    }
    let start = section + 32 + stride * 3
    place(related, l, start, span, max(0, h - 128 - start))
    if !related.isHidden {
      let width = related.contentSize.width - 16
      other.preferredMaxLayoutWidth = width
      other.frame = NSRect(x: 0, y: 0, width: width, height: ceil(other.intrinsicContentSize.height))
    }
    place(status, l, h - 120, span, 40)
    place(cancel, r - 140, h - 58, 140, 39)
    place(confirm, r - 354, h - 58, 196, 39)
    place(primary, r - 140, h - 58, 140, 39)
  }
}
