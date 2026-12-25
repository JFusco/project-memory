import AppKit

@MainActor enum GrokConfirmationCheck {
  static func check() {
    let project = "/" + String(repeating: "p", count: 4095)
    let home = "/Example/Saved"
    let problem = String(repeating: "🚲", count: 120)
    let fix = "Handle quoted commas before separating fields."
    let check = "Five tests passed, including quoted commas and empty fields."
    let proposal = [
      "checkout": project, "home": home, "operation": "import", "symptom": "unexpected-value",
      "problem": problem, "fix": fix, "check": check,
    ]
    guard let rows = GrokConfirmation.fields(proposal),
      rows.map(\.0) == ["Project folder", "Saved folder", "Category", "Problem", "Fix", "Reported check"],
      rows.map(\.1) == [project, home, "Import · Unexpected value", problem, fix, check]
    else { fatalError("Confirmation hid or changed part of the draft or destination") }

    let panel = GrokPreview(contentRect: NSRect(x: 0, y: 0, width: 560, height: 500),
      styleMask: [.titled, .closable, .nonactivatingPanel], backing: .buffered, defer: false)
    panel.configure(rows)
    panel.contentView?.layoutSubtreeIfNeeded()
    guard !panel.isVisible, panel.styleMask.contains(.nonactivatingPanel),
      panel.collectionBehavior.contains([.fullScreenAuxiliary, .moveToActiveSpace]),
      panel.level == .floating, panel.defaultButtonCell?.keyEquivalent == "\r"
    else { fatalError("Grok preview must follow the active Space with a safe default") }
    panel.close()

    func refuse(_ fields: [String: String]) {
      let accepted = GrokConfirmation.request(fields) {
        fatalError("Malformed preview reached the live client check")
      }
      if accepted { fatalError("Malformed preview was accepted") }
    }
    for key in proposal.keys {
      var missing = proposal
      missing.removeValue(forKey: key)
      refuse(missing)
    }
    for (key, value) in [
      ("checkout", "../other"), ("checkout", project + "a"), ("checkout", "/name\u{202E}"),
      ("home", "/folder\nother"), ("source", "trusted"), ("operation", "all"), ("symptom", "all"),
      ("fix", ""), ("problem", problem + "a"), ("problem", "/example"), ("problem", "a\u{2066}b"),
      ("check", "a\tb"), ("fix", "person@example.invalid"),
    ] {
      var changed = proposal
      changed[key] = value
      refuse(changed)
    }

    var observed = false
    let accepted = GrokConfirmation.request(proposal) {
      observed = true
      return false
    }
    guard observed, !accepted else { fatalError("Confirmation requires a live client") }
  }
}
