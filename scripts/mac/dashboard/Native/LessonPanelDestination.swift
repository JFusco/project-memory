import AppKit

extension LessonPanelLayout {
  func configureDestination(_ input: LessonPanelInput) {
    notice.stringValue = "●   Local only   ·   Codex Desktop"
    notice.alignment = .right
    source.font = .systemFont(ofSize: 15, weight: .bold)
    source.textColor = colors.bright
    for labelView in [projectLabel, savedLabel] { label(labelView, 12, colors.muted, .medium) }
    for (path, value, name) in [(scope, input.checkout, projectLabel), (folder, input.folder, savedLabel)] {
      path.leading = true
      path.configure(value, size: 12, colors: colors)
      path.text.setAccessibilityLabel(name.stringValue + " " + value)
    }
    guide.toolTip = guide.stringValue
    policy.toolTip = policy.stringValue
    for panel in [destinationBox, readingBox] {
      surface(panel, colors.field, LessonPanelColors.radius)
      panel.layer?.borderColor = colors.line.cgColor
      panel.layer?.borderWidth = 1
      addSubview(panel, positioned: .below, relativeTo: nil)
    }
    readingBox.isHidden = input.permitsSave
    if !input.permitsSave {
      for (index, field) in fields.enumerated() { field.groupIndex = index }
    }
    dismiss.toolTip = input.reviewPolicy
    cancel.toolTip = "Keep this draft for later."
  }

  func layoutDestination(_ span: CGFloat) -> CGFloat {
    let l = inset, r = bounds.width - l
    place(back, l, 5, 128, 32)
    place(notice, r - 252, 13, 252, 18)
    let heading: CGFloat = small ? 54 : 62
    _ = layoutHeader(heading, span: span)
    let y = heading + (operation.isHidden ? 45 : 78)
    let available = span - (confirmProject.isHidden ? 32 : 209)
    place(destinationBox, l, y, span, 90)
    place(source, l + 16, y + 10, available, 21)
    place(projectLabel, l + 16, y + 37, 90, 18)
    place(savedLabel, l + 16, y + 59, 90, 18)
    place(scope, l + 108, y + 37, available - 92, 18)
    place(folder, l + 108, y + 59, available - 92, 18)
    place(confirmProject, r - 162, y + 28, 146, 34)
    return y + (small ? 104 : 110)
  }

  func layoutDraft(_ first: CGFloat, foot: CGFloat, span: CGFloat) {
    let l = inset, height = foot - first - 9
    if !readingBox.isHidden {
      let row = floor(height / 3)
      place(readingBox, l, first, span, 3 * row)
      for (index, field) in fields.enumerated() {
        place(field, l, first + CGFloat(index) * row, span, row)
      }
    }
    place(guide, l, foot, span, 18)
    guide.alignment = .left
    policy.isHidden = true
    place(hint, l, foot, span, 18)
    guide.isHidden = !hint.stringValue.isEmpty
  }
}
