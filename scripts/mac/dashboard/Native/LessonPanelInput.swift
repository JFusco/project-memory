import Foundation

// This display-only message carries no permissions, private keys or decision token.
struct LessonPanelInput: Decodable {
  let kind, project, checkout, folder, operation, symptom: String
  let problem, fix, check: String
  let agents: [String]
  let sameRevision: Bool?
  let correction: Correction?
  let measurement: LessonMeasurement?
  let hintOptIn: Bool?
  var canSave: Bool?
  var canConfirm: Bool?
  var savePair: String?

  enum Correction: String, Decodable {
    case problem, fix, check, distinct, substantive

    var index: Int {
      switch self {
      case .problem, .distinct: return 0
      case .fix: return 1
      case .check, .substantive: return 2
      }
    }

    var message: String {
      switch self {
      case .problem: return "Revise Problem. Describe what went wrong without private details."
      case .fix: return "Revise Fix. Describe what changed without private details."
      case .check:
        return "Revise Reported check. Describe how you checked the fix without private details."
      case .distinct: return "Use different descriptions for the problem, fix and reported check."
      case .substantive: return "In Reported check, explain what you ran or what you compared."
      }
    }
  }

  static let titles = ["Problem", "Fix", "Reported check"]
  var original: [String] { [problem, fix, check] }

  var guidance: String {
    pending
      ? "Saving keeps this lesson private. It doesn’t verify or share it."
      : "This private lesson stays until you forget it, withdraw learning permission or disable the project."
  }

  var policy: String {
    pending
      ? "Dismiss discards edits and hides matching originals from currently approved writers for 30 days."
      : "Forget removes this checkout’s save. It can be suggested again when any dismissals expire."
  }

  func changed(_ text: [String], _ task: String?, _ issue: String?) -> Bool {
    pending && (text != original || correction != nil || task != operation || issue != symptom)
  }

  static func tooLong(_ text: String) -> Bool {
    text.utf16.count > 240 || text.precomposedStringWithCompatibilityMapping.utf16.count > 240
  }

  func issue(_ text: [String]) -> (index: Int, message: String)? {
    if let index = text.firstIndex(where: Self.tooLong) {
      return (
        index,
        "\(Self.titles[index]) exceeds the limit of 240 UTF-16 code units. Shorten this field to save."
      )
    }
    if let index = text.firstIndex(where: { !Self.validText($0) }) {
      return (
        index,
        "Revise \(Self.titles[index]). Use one line without paths, contact details or spaces at either end."
      )
    }
    guard let correction else { return nil }
    let unchanged =
      correction == .distinct
      ? text == original : text[correction.index] == original[correction.index]
    return unchanged ? (correction.index, correction.message) : nil
  }

  static let operations = [
    "import", "export", "query", "build", "test", "render", "configure", "deploy",
  ]
  static let symptoms = [
    "incomplete-result", "duplicate-result", "unexpected-value", "invalid-format",
    "missing-dependency", "timeout",
  ]
  static let clients = [
    "claude": "Claude Code", "codex": "Codex CLI", "codex-desktop": "Codex Desktop",
    "cursor": "Cursor", "grok": "Grok CLI", "grok-build": "Grok Build",
  ]
  var pending: Bool { kind == "pending" || kind == "unassigned" }
  // Never narrow a mixed group to a subset or treat a desktop client as its CLI.
  var hintRecipients: String? {
    guard pending, sameRevision == true, !agents.isEmpty, Set(agents).count == agents.count,
      agents.allSatisfy({ ["claude", "codex", "grok"].contains($0) })
    else { return nil }
    let names = agents.compactMap { Self.clients[$0] }
    return names.count == agents.count ? names.sorted().joined(separator: ", ") : nil
  }

  var revision: String {
    guard let sameRevision else { return "Commit unknown" }
    return sameRevision ? "Same commit" : "Different commit"
  }
  static func label(_ value: String) -> String {
    let words = value.replacingOccurrences(of: "-", with: " ")
    return words.prefix(1).uppercased() + words.dropFirst()
  }
  var category: String { Self.label(operation) + " · " + Self.label(symptom) }

  static func parse(_ data: Data, listing: Bool = false) -> Self? {
    guard data.count <= 65536,
      let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
      let input = try? JSONDecoder().decode(Self.self, from: data),
      object["sameRevision"] != nil, object["canSave"] == nil, object["canConfirm"] == nil, object["savePair"] == nil,
      object.count == (input.measurement == nil && input.correction == nil ? 11 : 12)
        + (input.hintOptIn == true ? 1 : 0),
      object["hintOptIn"] == nil || (input.hintOptIn == true && input.measurement != nil
        && input.measurement != .unassociated && LessonMeasurement.applies(input.operation, input.symptom)),
      input.correction == nil || (input.pending && !listing),
      (input.measurement != nil) == (!input.pending && !listing),
      input.measurement?.allows(input.operation, input.symptom) != false,
      ["pending", "saved"].contains(input.kind),
      operations.contains(input.operation), symptoms.contains(input.symptom),
      input.agents.allSatisfy({ clients[$0] != nil }),
      Set(input.agents).count == input.agents.count,
      input.pending ? !input.agents.isEmpty : input.agents.isEmpty && input.sameRevision == nil,
      [input.checkout, input.folder].allSatisfy({ plain($0, 4096, path: true) && $0.hasPrefix("/") }
      ),
      plain(input.project, 255, path: true), !input.project.contains("/"),
      input.original.allSatisfy(validText)
    else { return nil }
    return input
  }

  static func plain(_ text: String, _ limit: Int, path: Bool = false) -> Bool {
    guard !text.isEmpty, text.utf16.count <= limit,
      text.trimmingCharacters(in: .whitespacesAndNewlines) == text
    else { return false }
    let blocked = CharacterSet.controlCharacters.union(.newlines)
    for cluster in text {
      let scalars = cluster.unicodeScalars
      for index in scalars.indices {
        let scalar = scalars[index]
        guard
          blocked.contains(scalar) || scalar.properties.isDefaultIgnorableCodePoint
            || scalar.value == 0x2800
        else { continue }
        // Folder names may contain emoji variation selectors or joined emoji.
        // Never extend this exception to lesson text or standalone controls.
        guard path, index != scalars.startIndex else { return false }
        let previous = scalars[scalars.index(before: index)]
        if scalar.value == 0xFE0F && previous.properties.isEmoji {
          let next = scalars.index(after: index)
          if previous.value > 127 || (next != scalars.endIndex && scalars[next].value == 0x20E3) {
            continue
          }
        }
        let next = scalars.index(after: index)
        guard scalar.value == 0x200D, next != scalars.endIndex,
          previous.properties.isEmoji || previous.value == 0xFE0F,
          scalars[next].properties.isEmoji
        else { return false }
      }
    }
    return true
  }

  // The engine still validates all fields together after the human decision.
  static func validText(_ text: String) -> Bool {
    guard plain(text, 240) else { return false }
    let normalized = text.precomposedStringWithCompatibilityMapping
    return normalized.utf16.count <= 240
      && normalized.rangeOfCharacter(from: CharacterSet(charactersIn: "/\\@")) == nil
  }
}
