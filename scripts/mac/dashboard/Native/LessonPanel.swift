import AppKit

@MainActor
final class LessonPanelController: NSObject, NSTextViewDelegate {
  let view: LessonPanelLayout
  private let input: LessonPanelInput
  private let deadline: TimeInterval
  private var completion: (@MainActor ([String: String]) -> Void)?
  private var clock: Task<Void, Never>?
  private let actions = LessonPanelActions()
  private weak var discard: NSButton?
  private var choice = LessonMeasurementChoice()
  private var active = false
  private var editors: [LessonPanelText] { view.fields.map(\.text) }
  private var values: [String] { editors.map(\.string) }
  var hasChanges: Bool { active && (choice.linked || input.changed(values, view.operation.value, view.symptom.value)) }
  private var remaining: TimeInterval { deadline - ProcessInfo.processInfo.systemUptime }
  func resetDiscard() {
    discard = nil
    if view.unassigned { view.guide.isHidden = true }
  }
  init(
    _ input: LessonPanelInput, deadline: TimeInterval, dark: Bool,
    completion: @escaping @MainActor ([String: String]) -> Void
  ) {
    self.input = input
    self.deadline = deadline
    self.completion = completion
    view = LessonPanelLayout(input, dark: dark)
    super.init()
    for field in editors { field.delegate = self }
    for field in editors + [view.folder.text, view.scope.text] {
      field.cancel = { [weak self] in self?.view.cancel.performClick(nil) }
    }
    for button in [view.back, view.cancel, view.dismiss, view.confirmProject] {
      button.target = self
      button.action = #selector(choose(_:))
    }
    for picker in [view.operation, view.symptom] {
      picker.target = self
      picker.action = #selector(edited)
    }
    for box in [view.claim, view.recall] {
      box.target = self
      box.action = #selector(associate(_:))
    }
    view.primary.target = self
    view.primary.action = #selector(commit)
    update()
  }
  func activate() {
    guard !active, completion != nil, let window = view.window else { return }
    active = true
    actions.attach(view, to: window, correction: input.correction)
    tick()
    guard active else { return }
    clock = Task { @MainActor [weak self] in
      while !Task.isCancelled {
        try? await Task.sleep(for: .seconds(1))
        guard let self, self.active else { return }
        self.tick()
      }
    }
  }
  private func stop() {
    active = false
    choice = .init()
    completion = nil
    clock?.cancel()
    clock = nil
    actions.close(view)
  }
  func detach() {
    stop()
    for field in editors {
      field.delegate = nil
      field.string = ""
      field.undoManager?.removeAllActions()
    }
    view.removeFromSuperview()
  }
  private func tick() {
    let seconds = remaining
    guard seconds.isFinite, seconds > 0, seconds < Double(Int.max), view.window != nil else {
      finish(["action": "cancel"])
      return
    }
    let left = seconds > 60 ? "\(Int(ceil(seconds / 60))) min" : "\(Int(ceil(seconds))) sec"
    view.time.stringValue = left + (input.pending ? " left to review" : " left to view")
  }
  private func finish(_ response: [String: String]) {
    guard active, let completion else { return }
    let authorized = remaining > 0 && view.window != nil
    stop()
    completion(authorized ? response : ["action": "cancel"])
  }

  // Editing after a warning disarms the second click. Dismiss always applies
  // to the original suggestion, even when a correction was sent back.
  @objc private func choose(_ sender: NSButton) {
    guard active, actions.allows(sender, in: view) else { return }
    if sender === view.confirmProject && input.desktopDraft && input.canConfirm == true {
      return finish(["action": "confirm"])
    }
    guard sender === view.back || sender === view.cancel || sender === view.dismiss else { return }
    let dismiss = sender === view.dismiss
    guard !dismiss || input.pending else { return }
    if hasChanges && discard !== sender {
      discard = sender
      if view.unassigned { view.guide.isHidden = true }
      view.hint.textColor = view.colors.error
      view.hint.stringValue =
        dismiss
        ? "Select Dismiss again to discard your edits and hide the original suggestion."
        : "Your edits haven’t been saved. Select \(sender.title) again to discard them."
      return
    }
    finish(["action": dismiss ? "dismiss" : "cancel"])
  }

  @objc private func commit(_ sender: NSButton) {
    guard active, sender === view.primary, actions.allows(sender, in: view) else { return }
    guard remaining > 0 else {
      finish(["action": "cancel"])
      return
    }
    if input.pending {
      update()
      guard view.primary.isEnabled, let operation = view.operation.value,
        let symptom = view.symptom.value
      else { return }
      let text = values
      var reply = [
        "action": "save", "operation": operation, "symptom": symptom,
        "problem": text[0], "fix": text[1], "check": text[2],
      ]
      if !input.desktopDraft { reply["claim"] = choice.claim }
      finish(reply)
      return
    }
    actions.confirmForget(view) { [weak self] in self?.finish(["action": "forget"]) }
  }

  func textDidChange(_ notification: Notification) { edited() }

  @objc private func edited() {
    choice = .init()
    update()
  }

  @objc private func associate(_ sender: NSButton) {
    let on = active && sender.state == .on && actions.allows(sender, in: view)
    if sender === view.claim { choice = .init(on ? values : nil) }
    else if sender === view.recall { choice.sendHint = on }
    else { return }
    update()
  }

  private func update() {
    guard completion != nil else { return }
    discard = nil
    let issue = input.issue(values)
    view.updateClaim(input, valid: issue == nil, choice: &choice)
    let classified = !input.pending || (view.operation.value != nil && view.symptom.value != nil)
    view.primary.isEnabled = issue == nil && classified && input.permitsSave
    view.hint.stringValue = issue?.message ?? ""
    if view.unassigned { view.guide.isHidden = issue != nil }
    view.hint.textColor = issue == nil ? view.colors.muted : view.colors.error
    for (index, field) in view.fields.enumerated() {
      field.update()
      field.text.setAccessibilityHelp(index == issue?.index ? issue?.message : nil)
    }
    if let issue, let window = view.window {
      let field = editors[issue.index]
      if LessonPanelInput.tooLong(field.string), window.firstResponder !== field {
        window.makeFirstResponder(field)
      }
    }
  }
}
