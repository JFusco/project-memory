import AppKit

// Only native controls can preview and submit a change of enrollment.
@MainActor final class ProposalSettingsView: NSView {
  override var isFlipped: Bool { true }
  let colors = LessonPanelColors(dark: true)
  let back = LessonPanelButton(), primary = LessonPanelButton()
  let confirm = LessonPanelButton()
  let refresh = LessonPanelButton(), cancel = LessonPanelButton()
  let target = NSPopUpButton(), operation = NSPopUpButton()
  let project = NSTextField(labelWithString: "")
  let heading = NSTextField(labelWithString: "Lesson sources")
  let status = NSTextField(wrappingLabelWithString: "Checking this project…")
  let help = NSTextField(wrappingLabelWithString:
    "Choose who may suggest private lessons. Approval doesn’t confirm a connection. You decide what to keep in For review.")
  let caption = NSTextField(labelWithString: "CLIENTS ON THIS MAC")
  let scope = NSTextField(labelWithString: "PROJECT MEMORY     /     LOCAL ONLY")
  let preview = NSScrollView()
  let detail = NSTextView()
  let clients = ProposalEnrollment.clients.map {
    NSButton(checkboxWithTitle: LessonPanelInput.clients[$0]!, target: nil, action: nil)
  }
  let states = ProposalEnrollment.clients.map { _ in NSTextField(labelWithString: "") }
  let inactive = ProposalEnrollment.clients.map { NSTextField(labelWithString: LessonPanelInput.clients[$0]!) }
  private let separator = NSBox()

  override init(frame: NSRect) {
    super.init(frame: frame)
    wantsLayer = true
    layer?.backgroundColor = colors.color(0x08131F, 0xF3F7FA).cgColor
    appearance = NSAppearance(named: .darkAqua)
    for label in [scope, heading, help, status, caption, project] {
      addSubview(label)
      label.font = .systemFont(ofSize: 14)
      label.textColor = colors.muted
    }
    heading.font = .systemFont(ofSize: 27, weight: .bold)
    heading.textColor = colors.bright
    project.font = .systemFont(ofSize: 17, weight: .semibold)
    project.textColor = colors.bright
    project.lineBreakMode = .byTruncatingMiddle
    for label in [scope, caption] {
      label.font = .monospacedSystemFont(ofSize: 11, weight: .semibold)
      label.textColor = colors.mint
    }
    preview.hasVerticalScroller = true
    preview.drawsBackground = false
    preview.wantsLayer = true
    preview.layer?.cornerRadius = 9
    preview.layer?.borderColor = colors.inputBorder.cgColor
    preview.layer?.borderWidth = 1
    detail.textContainerInset = NSSize(width: 15, height: 14)
    detail.isEditable = false
    detail.isSelectable = true
    detail.isVerticallyResizable = true
    detail.isHorizontallyResizable = false
    detail.autoresizingMask = [.width]
    detail.textContainer?.widthTracksTextView = true
    detail.backgroundColor = colors.field
    detail.setAccessibilityLabel("Checkout, saved folder and proposed changes")
    preview.documentView = detail
    addSubview(preview)
    separator.boxType = .separator
    addSubview(separator)
    for (box, state) in zip(clients, states) {
      box.font = .systemFont(ofSize: 14, weight: .semibold)
      box.attributedTitle = NSAttributedString(string: box.title, attributes: [
        .font: NSFont.systemFont(ofSize: 14, weight: .semibold), .foregroundColor: colors.bright,
      ])
      box.setAccessibilityLabel(box.title)
      box.alignment = .left
      state.font = .systemFont(ofSize: 12)
      addSubview(box)
      addSubview(state)
    }
    for label in inactive {
      label.font = .systemFont(ofSize: 14, weight: .semibold)
      label.textColor = colors.muted
      label.setAccessibilityElement(false)
      addSubview(label)
    }
    for item in [back, refresh, cancel, primary, confirm] { addSubview(item) }
    for item in [target, operation] {
      item.font = .systemFont(ofSize: 14)
      addSubview(item)
    }
    style(back, "Done")
    style(refresh, "Refresh")
    style(cancel, "Go back")
    style(primary, "Preview", main: true)
    confirm.isHidden = true
    target.setAccessibilityLabel("Checkout")
    operation.setAccessibilityLabel("Change")
    cancel.isHidden = true
  }
  required init?(coder: NSCoder) { nil }

  func style(_ button: NSButton, _ title: String, main: Bool = false) {
    button.title = title
    button.isBordered = false
    button.wantsLayer = true
    button.layer?.cornerRadius = 9
    button.layer?.backgroundColor = (main ? colors.mint : colors.field).cgColor
    button.attributedTitle = NSAttributedString(string: title, attributes: [
      .foregroundColor: main ? colors.field : colors.bright,
      .font: NSFont.systemFont(ofSize: 14, weight: .semibold),
    ])
    button.setAccessibilityLabel(title)
  }

  func explain(_ text: String) {
    let style = NSMutableParagraphStyle()
    style.paragraphSpacing = 10
    style.lineSpacing = 3
    detail.textStorage?.setAttributedString(NSAttributedString(string: text, attributes: [
      .font: NSFont.systemFont(ofSize: 14, weight: .medium),
      .foregroundColor: colors.bright, .paragraphStyle: style,
    ]))
    detail.scrollToBeginningOfDocument(nil)
  }

  override func layout() {
    super.layout()
    let width = bounds.width - 88, end = bounds.height - 68
    func place(_ v: NSView, _ x: CGFloat, _ top: CGFloat, _ w: CGFloat, _ h: CGFloat) {
      v.frame = NSRect(x: 44+x, y: top, width: w, height: h)
    }
    place(scope, 0, 30, width-120, 20)
    place(back, width-90, 22, 90, 36)
    place(heading, 0, 65, width, 37)
    place(help, 0, 109, width, 38)
    place(target, -2, 148, width-132, 30)
    place(project, 0, 149, width-132, 28)
    place(refresh, width-108, 143, 108, 36)
    place(preview, 0, 193, width, end-451)
    place(caption, 0, end-234, width, 18)
    let col = (width - 24) / 2
    for (i, row) in clients.enumerated() {
      let x = i < 3 ? CGFloat(0) : col+24
      let y = end-208+CGFloat(i%3)*40
      place(row, x, y, col * 0.45, 30)
      place(inactive[i], x+20, y+5, col * 0.45-20, 22)
      place(states[i], x+col * 0.45, y+6, col * 0.55, 21)
    }
    place(status, 0, end-75, width, 50)
    place(separator, 0, end-18, width, 1)
    place(operation, -2, end+4, 246, 30)
    place(cancel, width-140, end, 140, 38)
    place(confirm, width-364, end, 176, 38)
    place(primary, width-174, end, 174, 38)
  }
}
