import AppKit

// The dashboard owns the sidebar. This view covers its entire content pane.
@MainActor
final class LessonPanelLayout: LessonPanelSurface {
  let fields: [LessonPanelField]
  let operation = LessonPanelPicker(), symptom = LessonPanelPicker()
  let taskLabel = NSTextField(labelWithString: "Operation")
  let issueLabel = NSTextField(labelWithString: "Symptom")
  let dismiss = LessonPanelButton(), confirmProject = LessonPanelButton()
  let classification = LessonPanelButton(), evidence = LessonPanelButton()
  let claim = LessonPanelButton(checkboxWithTitle:
    "Check for missed Node test files in subfolders when I open this lesson. No tests will run.",
    target: nil, action: nil)
  let recall = LessonPanelButton(checkboxWithTitle: "", target: nil, action: nil)
  let disclosure = NSTextField(labelWithString:
    "If a later commit misses nested Node test files again, this reveals a saved match. No lesson text is sent.")
  let revoke = "To stop hints, forget this lesson or choose Revoke access in Lesson Sources."
  let savedHints = NSTextField(labelWithString: ""), stopHints = NSTextField(labelWithString: "")
  let hint = NSTextField(labelWithString: ""), time = NSTextField(labelWithString: "")
  let guide = NSTextField(labelWithString: ""), policy = NSTextField(labelWithString: "")
  let badge = NSTextField(labelWithString: "Unverified")
  let source = NSTextField(labelWithString: ""), detail = NSTextField(labelWithString: "")
  let title = NSTextField(labelWithString: "")
  let pill = NSView()
  let destinationBox = NSView(), readingBox = NSView()
  let projectLabel = NSTextField(labelWithString: "Project folder")
  let savedLabel = NSTextField(labelWithString: "Saved folder")
  let unassigned: Bool

  init(_ input: LessonPanelInput, dark: Bool) {
    unassigned = input.desktopDraft
    let palette = LessonPanelColors(dark: dark)
    let titles = input.pending ? LessonPanelInput.titles : ["Reported problem", "Reported fix", "Reported check"]
    fields = zip(titles, input.original).map {
      LessonPanelField($0, $1, editable: input.pending && input.permitsSave, colors: palette)
    }
    super.init(frame: NSRect(x: 0, y: 0, width: 692, height: 640), colors: palette, context: "Review on Mac")
    surface(pill, colors.badge, 13)
    folder.configure("Saved folder   \(input.folder)", size: 12, colors: colors)
    let checkoutLabel = !unassigned && input.project.utf16.count > 16 ? "Checkout" : input.project + "   ·"
    scope.configure("\(checkoutLabel)   \(input.checkout)", size: 13, colors: colors)
    guide.stringValue = input.reviewGuide
    if let receipt = input.reportReceipt {
      guide.toolTip = receipt
      guide.setAccessibilityLabel("Reported automatically. Private. Receipt " + receipt)
    }
    policy.stringValue = input.reviewPolicy
    configureHeader(input)
    for field in fields { addSubview(field) }
    label(guide, 12, colors.muted)
    label(policy, 12, colors.muted)
    label(hint, 12, colors.error, .medium)
    label(time, 12, colors.muted)
    configureActions(input)
    if unassigned { configureDestination(input) }
  }

  required init?(coder: NSCoder) { nil }

  func updateClaim(_ input: LessonPanelInput, valid: Bool, choice: inout LessonMeasurementChoice) {
    let eligible = !unassigned && input.pending && input.sameRevision == true
      && LessonMeasurement.applies(operation.value, symptom.value)
    claim.isEnabled = eligible && valid
    if !claim.isEnabled || claim.state != .on || !choice.matches(fields.map({ $0.text.string })) {
      choice = .init()
      claim.state = .off
    }
    let offer = choice.linked && input.hintRecipients != nil
    recall.isEnabled = offer
    if !offer || recall.state != .on || !choice.sendHint {
      choice.sendHint = false
      recall.state = .off
    }
    if claim.isHidden == eligible || recall.isHidden == offer {
      claim.isHidden = !eligible
      recall.isHidden = !offer
      disclosure.isHidden = !offer
      guide.stringValue = offer ? revoke : input.guidance
      needsLayout = true
      if window != nil { configureFocus() }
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
    let l = inset, r = w - inset, span = w - 2 * inset, heading = headingY
    let first = unassigned ? layoutDestination(span) : layoutHeader(heading, span: span)
    let foot = h - (unassigned ? 111 : 139)
    // Revealing the second checkbox keeps it out of the first click's hit area.
    let extra: CGFloat = recall.isHidden ? 0 : 54
    place(claim, l, foot - 33 - extra, span, 25)
    place(recall, l, foot - 59, span, 25)
    place(disclosure, l + 20, foot - 31, span - 20, 17)
    let notice: CGFloat = savedHints.superview == nil ? 0 : 49
    place(savedHints, l, foot - 49, span, 19)
    place(stopHints, l, foot - 28, span, 17)
    let stride = floor((foot - first - notice - (claim.isHidden ? 0 : 33 + extra)) / 3)
    var y = first
    for field in fields where !field.grouped {
      let height = field.rowHeight(span, limit: stride)
      place(field, l, y, span, height - (small && !recall.isHidden ? 6 : 13))
      y += height
    }
    if unassigned {
      layoutDraft(first, foot: foot, span: span)
    } else if recall.isHidden { place(guide, l, foot, span, 17) }
    else { place(guide, l + 20, foot - 12, span - 20, 17) }
    if !unassigned {
      place(policy, l, foot + 18, span, 17)
      place(hint, l, foot + 36, span, 17)
    }
    if dismiss.isHidden {
      place(primary, l, h - 58, 108, 39)
      place(time, l + 124, h - 47, span - 232, 18)
      place(cancel, r - 92, h - 58, 92, 39)
      return
    }
    let save: CGFloat = 140
    let start: CGFloat = l + (unassigned ? 164 : 114)
    place(dismiss, l, h - 58, unassigned ? 152 : 100, 39)
    place(time, start, h - 47, r - save - 112 - start, 18)
    place(cancel, r - save - 104, h - 58, 92, 39)
    place(primary, r - save, h - 58, save, 39)
  }
}

extension LessonPanelLayout {
  func freeze() {
    for button in [primary, dismiss, back, cancel, claim, recall, classification, evidence, confirmProject] { button.invalidate() }
    for picker in [operation, symptom] {
      picker.isEnabled = false
      picker.menu?.cancelTracking()
    }
    for field in fields { field.text.isEditable = false }
  }

  func configureFocus() {
    let actions = [claim, recall, dismiss, cancel, primary].filter { !$0.isHidden && $0.superview != nil }
    let controls: [NSView] = [back, confirmProject, classification, operation, symptom, evidence]
    let header = controls.filter { !$0.isHidden && $0.superview != nil }
    let order: [NSView] = header + fields.map(\.text) + actions + [folder.text, scope.text]
    for (item, next) in zip(order, order.dropFirst() + [back]) { item.nextKeyView = next }
    layoutSubtreeIfNeeded()
  }
}
