import AppKit

// Desktop offers arrive only on a challenged native channel. Keep this
// contract independent of the project list and the optional hint controls.
extension LessonPanelInput {
  var desktopDraft: Bool { kind == "unassigned" }
  var permitsSave: Bool { !desktopDraft || canSave == true }

  static func unassigned(_ value: Object) -> Self? {
    let correction = (value["correction"] as? String).flatMap(Correction.init(rawValue:))
    let same = flag(value["sameRevision"])
    let pair = value["savePair"] as? String
    guard
      value["kind"] as? String == "unassigned",
      let save = flag(value["canSave"]), correction == nil || save,
      value.count == 11 + (save ? 1 : 0) + (correction == nil ? 0 : 1),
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
      hintOptIn: nil, canSave: save, savePair: pair)
  }

  var reviewSource: String {
    if desktopDraft {
      if !permitsSave { return "Codex Desktop  ·  Choose \(project) to save this draft." }
      let note = sameRevision == false ? " since this draft arrived. Check the fix again." : ""
      return "Codex Desktop  ·  " + revision + note
    }
    let names = agents.compactMap { Self.clients[$0] }.sorted()
    return names.joined(separator: ", ") + "  ·  " + revision
  }

  var reviewGuide: String {
    guard desktopDraft else { return guidance }
    return permitsSave
      ? "Save confirms both the project shown above and your edits. It doesn’t verify or share this lesson."
      : "Cancel, choose the project shown above, then select its saved folder in Project settings."
  }

  var reviewPolicy: String {
    desktopDraft ? "Dismiss hides this draft and matching repeats until its original expiry. Cancel keeps it for later." : policy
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
    let action = desktop ? "Save privately to this project" : input.pending ? "Save privately" : "Forget…"
    button(primary, action, ink, main: input.pending)
    if desktop { primary.setAccessibilityHelp(input.reviewGuide) }
    primary.hasDestructiveAction = !input.pending
    primary.keyEquivalent = ""
  }
}
