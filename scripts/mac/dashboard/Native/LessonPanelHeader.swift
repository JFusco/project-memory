import AppKit

extension LessonPanelLayout {
  func configureHeader(_ input: LessonPanelInput) {
    label(title, 24, colors.bright, .bold)
    title.stringValue = input.category
    claim.isHidden = true
    claim.isEnabled = false
    recall.isHidden = true
    recall.isEnabled = false
    disclosure.isHidden = true
    if input.pending {
      source.stringValue = input.reviewSource
      label(taskLabel, 13, colors.bright, .semibold)
      label(issueLabel, 13, colors.bright, .semibold)
      operation.configure(taskLabel.stringValue, LessonPanelInput.operations, input.operation)
      symptom.configure(issueLabel.stringValue, LessonPanelInput.symptoms, input.symptom)
      for control in [operation, symptom] {
        picker(control)
        control.isEnabled = input.permitsSave
      }
      claim.alignment = .left
      claim.setAccessibilityLabel(claim.title)
      claim.setAccessibilityHelp("Checks file selection only. No tests run. Editing clears this choice.")
      if !unassigned { addSubview(claim) }
      if let names = input.hintRecipients {
        recall.title = "Let " + names + " request a prewritten hint automatically"
        recall.alignment = .left
        recall.setAccessibilityLabel(recall.title)
        recall.setAccessibilityHelp(disclosure.stringValue + " " + revoke)
        addSubview(recall)
        label(disclosure, 12, colors.muted)
      }
    } else if let result = input.measurement {
      badge.stringValue = result.badge
      source.stringValue = result.statement
      detail.stringValue = result.detail
      label(detail, 13, colors.muted)
      badge.setAccessibilityLabel([result.badge + ".", result.statement, result.detail].joined(separator: " "))
      source.setAccessibilityElement(false)
      detail.setAccessibilityElement(false)
      if input.hintOptIn == true {
        savedHints.stringValue = "You opted in to automatic hints. Each request still needs a match and current access."
        stopHints.stringValue = revoke
        label(savedHints, 13, colors.bright, .semibold)
        label(stopHints, 12, colors.muted)
      }
    }
    label(badge, 12, colors.badgeText, .semibold, .center)
    label(source, 14, input.pending ? colors.muted : colors.bright)
    source.toolTip = source.stringValue
    confirmProject.isHidden = !input.desktopDraft || input.canConfirm != true
    if !confirmProject.isHidden {
      button(confirmProject, "Confirm project", colors.onAccent, main: true)
      confirmProject.setAccessibilityLabel("Confirm project " + input.project)
      confirmProject.setAccessibilityHelp("Unlock editing for this checkout and saved folder. Nothing is saved.")
    }
    classification.isHidden = !input.pending || !input.permitsSave
    evidence.isHidden = input.measurement != .unassociated
    if !classification.isHidden {
      button(classification, "Edit category", colors.bright)
      classification.setAccessibilityLabel("Edit category, " + title.stringValue)
      classification.target = self
      classification.action = #selector(toggleCategory(_:))
    }
    for item in [operation, symptom, taskLabel, issueLabel] as [NSView] { item.isHidden = true }
    if !evidence.isHidden {
      source.isHidden = true
      detail.isHidden = true
      button(evidence, "Details", colors.bright)
      evidence.target = self
      evidence.action = #selector(toggleEvidence(_:))
    }
  }

  @objc private func toggleCategory(_ sender: LessonPanelButton) {
    guard sender === classification, sender.isEnabled, !sender.isHiddenOrHasHiddenAncestor,
      let window, window.attachedSheet == nil else { return }
    let expand = operation.isHidden
    for item in [operation, symptom, taskLabel, issueLabel] as [NSView] { item.isHidden = !expand }
    title.isHidden = expand
    if let task = operation.titleOfSelectedItem, let issue = symptom.titleOfSelectedItem {
      title.stringValue = task + " · " + issue
    }
    button(classification, expand ? "Done" : "Edit category", colors.bright)
    classification.setAccessibilityLabel(expand ? "Done editing category" : "Edit category, " + title.stringValue)
    needsLayout = true
    configureFocus()
    window.makeFirstResponder(expand ? operation : classification)
  }

  @objc private func toggleEvidence(_ sender: LessonPanelButton) {
    guard sender === evidence, sender.isEnabled, !sender.isHiddenOrHasHiddenAncestor,
      let window, window.attachedSheet == nil else { return }
    source.isHidden.toggle()
    detail.isHidden = source.isHidden
    button(evidence, source.isHidden ? "Details" : "Hide details", colors.bright)
    needsLayout = true
    window.makeFirstResponder(sender)
  }

  func layoutHeader(_ heading: CGFloat, span: CGFloat) -> CGFloat {
    let l = inset, r = bounds.width - inset
    let saved = dismiss.isHidden
    let expanded = !saved && !operation.isHidden
    let size: CGFloat = small || span < 700 ? 21 : 24
    if title.font?.pointSize != size { title.font = .systemFont(ofSize: size, weight: .bold) }
    let width: CGFloat = saved ? 164 : 100
    let badgeY = heading + (expanded ? 41 : 3)
    place(pill, r - width, badgeY, width, 26)
    place(badge, r - width, badgeY + 5, width, 18)
    if expanded {
      place(taskLabel, l, heading + 6, 75, 20)
      placePicker(operation, l + 77, heading - 3, 138)
      place(issueLabel, l + 231, heading + 6, 75, 20)
      placePicker(symptom, l + 306, heading - 3, 205)
      place(classification, r - 90, heading, 90, 34)
    } else {
      let extra: CGFloat = !classification.isHidden ? 133 : !evidence.isHidden ? 117 : 0
      place(title, l, heading, span - width - extra - 12, 34)
      place(classification, r - width - 133, heading, 121, 34)
      place(evidence, r - width - 117, heading, 105, 34)
    }
    place(source, l, heading + (expanded ? 44 : 41), span - (expanded ? 110 : 0), 21)
    place(detail, l, heading + 63, span, 20)
    let offset: CGFloat = source.isHidden ? 0 : saved ? 48 : 26
    return heading + (small ? 44 : 57) + offset
  }
}

extension LessonPanelInput {
  var guidance: String {
    if pending { return "Saving keeps this lesson private. It doesn’t verify or share it." }
    if let reportReceipt {
      return "Reported automatically  ·  Private  ·  Receipt " + reportReceipt.prefix(16)
    }
    return "Reviewed and saved privately. Kept until you forget it, turn off learning or disable the project."
  }

  var policy: String {
    if pending {
      return "Dismiss discards edits and hides matching originals from currently approved writers for 30 days."
    }
    if reportReceipt != nil {
      return "Forget deletes the lesson and receipt. A fingerprint blocks automatic repeats for 30 days."
    }
    return "Forget removes this checkout’s save. It can be suggested again when any dismissals expire."
  }
}
