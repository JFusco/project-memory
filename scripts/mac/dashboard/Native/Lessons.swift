import Foundation

// Validate the local operator's projection before sending any of it to WebKit.
enum Lessons {
  static func valid(_ value: Any) -> Bool {
    guard let result = value as? Object, result.count == 3,
      let learning = flag(result["learning"]), let withheld = integer(result["withheld"]),
      let items = result["items"] as? [Object], items.count <= 200, withheld <= 200 - items.count,
      learning || (items.isEmpty && withheld == 0)
    else { return false }
    return items.allSatisfy(validItem)
  }

  private static func prose(_ raw: Any?) -> String? {
    guard let text = raw as? String, !text.isEmpty, text.utf16.count <= 240,
      text.trimmingCharacters(in: .whitespacesAndNewlines) == text,
      text.rangeOfCharacter(from: .controlCharacters) == nil
    else { return nil }
    let normalized = text.precomposedStringWithCompatibilityMapping
    guard normalized.utf16.count <= 240,
      normalized.rangeOfCharacter(from: .newlines.union(CharacterSet(charactersIn: "/\\@"))) == nil
    else { return nil }
    return text
  }

  private static func validItem(_ item: Object) -> Bool {
    let operations = ["import", "export", "query", "build", "test", "render", "configure", "deploy"]
    let symptoms = [
      "incomplete-result", "duplicate-result", "unexpected-value", "invalid-format",
      "missing-dependency", "timeout",
    ]
    let clients = ["claude", "codex", "codex-desktop", "cursor", "grok", "grok-build", "unknown"]
    guard item.count == 11,
      let operation = item["operation"] as? String, operations.contains(operation),
      let symptom = item["symptom"] as? String, symptoms.contains(symptom),
      let agent = item["agent"] as? String, clients.contains(agent),
      let failed = prose(item["failed"]), let fix = prose(item["resolution"]),
      !failed.utf8.elementsEqual(fix.utf8), prose(item["reportedCheck"]) != nil,
      let created = integer(item["created"]), created <= 8_640_000_000_000_000,
      item["sameRevision"] is NSNull || flag(item["sameRevision"]) != nil,
      let approvals = integer(item["approvals"]), approvals <= 20,
      let evidence = item["evidence"] as? String
    else { return false }
    if let checked = integer(item["checked"]) {
      return checked >= created && checked <= 8_640_000_000_000_000
        && (evidence == "verified" || (evidence == "disputed" && approvals == 0))
    }
    guard item["checked"] is NSNull else { return false }
    return evidence == "unavailable"
      || (approvals == 0 && ["reported", "disputed"].contains(evidence))
  }
}
