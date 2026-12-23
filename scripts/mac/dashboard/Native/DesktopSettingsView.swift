import AppKit

@MainActor final class DesktopSettingsView: LessonPanelSurface {
  let confirm = LessonPanelButton(), refresh = LessonPanelButton(), manage = LessonPanelButton()
  let target = LessonPanelPicker()
  let installation = NSTextField(labelWithString: "")
  let permission = NSTextField(wrappingLabelWithString: "")
  let detail = NSTextField(wrappingLabelWithString: "")
  let status = NSTextField(wrappingLabelWithString: "")
  let capacity = NSTextField(wrappingLabelWithString: "")
  let retention = NSTextField(wrappingLabelWithString:
    "Drafts stay on this Mac for up to 30 days by its clock. Cleanup waits while offline. Turning drafts off deletes this checkout’s unsaved drafts.")
  let disclosure = NSTextField(wrappingLabelWithString:
    "Codex may keep a copy in its tool history. A mislabeled automated session could also send a draft.")
  private let heading = NSTextField(labelWithString: "Codex Desktop drafts")
  private let privacy = NSTextField(labelWithString: "Privacy on this Mac")
  private let divider = NSView()

  init(frame: NSRect, colors: LessonPanelColors) {
    super.init(frame: frame, colors: colors, context: "Manage on Mac")
    label(heading, 27, colors.bright, .bold)
    label(installation, 14, colors.muted, .medium)
    label(privacy, 16, colors.bright, .semibold)
    surface(divider, colors.line)
    for field in [permission, detail, capacity, status, retention, disclosure] {
      field.font = .systemFont(ofSize: 14)
      field.textColor = colors.muted
      field.lineBreakMode = .byWordWrapping
      addSubview(field)
    }
    permission.font = .systemFont(ofSize: 18, weight: .semibold)
    picker(target)
    target.setAccessibilityLabel("Approved checkout")
    target.autoenablesItems = false
    button(back, "←  Lesson sources", colors.mint)
    button(refresh, "Refresh", colors.bright)
    button(cancel, "Cancel", colors.bright)
    button(manage, "Manage approvals", colors.bright)
    button(primary, "", colors.onAccent, main: true)
    button(confirm, "", colors.onAccent, main: true)
    paths("", "")
  }
  required init?(coder: NSCoder) { nil }

  func configureFocus() {
    let controls: [NSView] = [back, refresh, target, manage, cancel, primary, confirm, folder.text, scope.text]
    for item in controls { item.nextKeyView = nil }
    let order = controls.filter {
      !$0.isHiddenOrHasHiddenAncestor && ($0 as? NSControl)?.isEnabled != false
        && ($0 as? NSTextView)?.string.isEmpty != true
    }
    guard order.count > 1 else { return }
    for (item, next) in zip(order, order.dropFirst() + [back]) { item.nextKeyView = next }
  }

  func paths(_ root: String, _ home: String) {
    scope.configure(root, size: 13, colors: colors)
    folder.configure(home.isEmpty ? "" : "Saved folder   " + home, size: 12, colors: colors)
  }

  func showPrivacy(_ show: Bool) {
    for field in [privacy, retention, disclosure] { field.isHidden = !show }
  }

  func name(_ item: NSButton, _ title: String, main: Bool = true) {
    button(item, title, main ? colors.onAccent : colors.bright, main: main)
    item.setAccessibilityLabel(title)
  }

  override func layout() {
    super.layout()
    let l = inset, r = bounds.width - inset, h = bounds.height, span = r - l
    heading.font = .systemFont(ofSize: small ? 23 : 27, weight: .bold)
    place(heading, l, headingY, span - 110, 36)
    place(refresh, r - 94, headingY - 2, 94, 36)
    place(installation, l, headingY + 42, span, 20)
    let section = headingY + (small ? 95 : 111)
    place(divider, l, section - (small ? 18 : 25), span, 1)
    place(permission, l, section, span, 26)
    placePicker(target, l, section + 36, span)
    let start = section + (target.isHidden ? 34 : 90)
    place(detail, l, start, span, 72)
    place(capacity, l, start + 76, span, 42)
    let notes = section + (capacity.stringValue.isEmpty ? 124 : (small ? 164 : 188))
    place(privacy, l, notes, span, 23)
    place(retention, l, notes + 30, span, 55)
    place(disclosure, l, notes + 87, span, 43)
    place(status, l, h - 125, span, 43)
    // Keep both destructive confirmation controls away from the first click.
    place(cancel, r - 618, h - 58, 86, 39)
    place(confirm, r - 520, h - 58, 256, 39)
    place(primary, r - 252, h - 58, 252, 39)
    place(manage, l, h - 58, 184, 39)
  }
}
