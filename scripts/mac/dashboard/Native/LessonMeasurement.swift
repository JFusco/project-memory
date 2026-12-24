// Only the native reader receives this result. Never infer it from the lesson text.
enum LessonMeasurement: String, Decodable {
  case verified, compared, contradicted, unsupported, unavailable, unassociated

  static let claim = "node-test-inventory/v1"
  static let hintClaim = "node-test-inventory-hint/v1"
  static func applies(_ operation: String?, _ symptom: String?) -> Bool {
    operation == "test" && symptom == "incomplete-result"
  }

  func allows(_ operation: String, _ symptom: String) -> Bool {
    self == .unassociated || self == .unavailable || Self.applies(operation, symptom)
  }

  var badge: String {
    switch self {
    case .verified: return "Fix verified"
    case .compared: return "Search compared"
    case .contradicted: return "Contradicted"
    case .unsupported: return "Unsupported"
    case .unavailable: return "Unavailable"
    case .unassociated: return "No independent check"
    }
  }

  var statement: String {
    switch self {
    case .verified:
      return "The saved commit selected all matching test files. Its parent missed some in subfolders."
    case .compared:
      return "On one commit, a recursive search found test files a top-level search missed."
    case .contradicted:
      return "At this commit, the pattern missed files or found no more than a top-level search."
    case .unsupported:
      return "This commit has no supported Node test file pattern."
    case .unavailable:
      return "Project Memory couldn’t check Node test file selection for the saved commit."
    case .unassociated:
      return "This lesson has no independent check linked to it."
    }
  }

  var detail: String {
    switch self {
    case .verified, .contradicted:
      return "When you opened this lesson, only Node test file selection was checked. No tests ran."
    case .compared:
      return "This compared Node test file searches when you opened the lesson. No fix was verified. No tests ran."
    case .unsupported, .unavailable:
      return "No result was available when you opened this lesson. No tests ran."
    case .unassociated:
      return "The text below is a report. No tests ran when you opened this lesson."
    }
  }
}

// A control's displayed state cannot create consent. Keep the exact text
// from the link action and require a separate hint action for that link.
struct LessonMeasurementChoice {
  private let text: [String]?
  var sendHint = false
  init(_ text: [String]? = nil) { self.text = text }

  var linked: Bool { text != nil }
  var claim: String? {
    guard linked else { return nil }
    return sendHint ? LessonMeasurement.hintClaim : LessonMeasurement.claim
  }

  func matches(_ values: [String]) -> Bool {
    guard let text, values.count == text.count else { return false }
    return zip(values, text).allSatisfy { $0.utf8.elementsEqual($1.utf8) }
  }
}
