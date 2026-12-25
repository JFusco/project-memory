import AppKit

// Desktop offers arrive only on a challenged native channel. Keep this
// contract independent of the project list and the optional hint controls.
extension LessonPanelInput {
  var desktopDraft: Bool { kind == "unassigned" }
  var permitsSave: Bool { !desktopDraft || canSave == true }

  static func unassigned(_ value: Object) -> Self? {
    let correction = (value["correction"] as? String).flatMap(Correction.init(rawValue:))
    let same = flag(value["sameRevision"])
    let confirm = value["canConfirm"] != nil
    let pair = value["savePair"] as? String
    guard
      value["kind"] as? String == "unassigned",
      let save = flag(value["canSave"]), correction == nil || save,
      !confirm || (!save && flag(value["canConfirm"]) == true),
      value.count == 11 + (save || confirm ? 1 : 0) + (correction == nil ? 0 : 1),
      save ? pair.map(UnassignedPage.validBinding) == true : value["savePair"] == nil,
      save ? same != nil : value["sameRevision"] is NSNull,
      let project = value["project"] as? String, plain(project, 255, path: true), !project.contains("/"),
      let root = value["checkout"] as? String, let folder = value["folder"] as? String,
      [root, folder].allSatisfy({ plain($0, 4096, path: true) && $0.hasPrefix("/") }),
      let operation = value["operation"] as? String, operations.contains(operation),
      let symptom = value["symptom"] as? String, symptoms.contains(symptom),
      let problem = value["problem"] as? String, let fix = value["fix"] as? String,
      let check = value["check"] as? String, [problem, fix, check].allSatisfy(validText)
    else { return nil }
    return Self(kind: "unassigned", project: project, checkout: root, folder: folder,
      operation: operation, symptom: symptom, problem: problem, fix: fix, check: check,
      agents: [], sameRevision: same, correction: correction, measurement: nil,
      hintOptIn: nil, canSave: save, canConfirm: confirm, savePair: pair)
  }

  var reviewSource: String {
    if desktopDraft {
      if canConfirm == true { return project }
      if !permitsSave { return project + "  ·  Read only" }
      let note = sameRevision == false ? " since this draft arrived. Check the fix again." : ""
      return project + "  ·  " + revision + note
    }
    let names = agents.compactMap { agent in
      agent == "grok" ? "Grok CLI (source unverified)" : Self.clients[agent]
    }.sorted()
    return names.joined(separator: ", ") + "  ·  " + revision
  }

  var reviewGuide: String {
    guard desktopDraft else { return guidance }
    if canConfirm == true { return "Confirm to edit. Nothing is saved yet." }
    return permitsSave
      ? "Saving keeps this lesson private and unverified."
      : "If the project changed, reopen Lessons and choose Refresh. Otherwise check the saved folder."
  }

  var reviewPolicy: String {
    desktopDraft ? "Cancel keeps this draft. Dismiss hides matching drafts until expiry." : policy
  }
}

extension LessonPanelLayout {
  func configureActions(_ input: LessonPanelInput) {
    let desktop = input.desktopDraft
    button(back, desktop ? "←  For review" : input.pending ? "←  For review" : "←  Saved", colors.mint)
    button(dismiss, desktop ? "Dismiss this draft" : "Dismiss", colors.bright)
    dismiss.isHidden = !input.pending
    dismiss.setAccessibilityHelp(input.reviewPolicy)
    button(cancel, input.pending ? "Cancel" : "Done", input.pending ? colors.bright : colors.onAccent, main: !input.pending)
    cancel.keyEquivalent = "\r"
    let ink = input.pending ? colors.onAccent : colors.error
    let action = input.pending ? "Save privately" : "Forget…"
    button(primary, action, ink, main: input.pending)
    if desktop { primary.setAccessibilityHelp(input.reviewGuide) }
    primary.hasDestructiveAction = !input.pending
    primary.keyEquivalent = ""
  }
}
