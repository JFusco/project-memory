import Foundation

func integer(_ value: Any?) -> Int? {
  guard let number = value as? NSNumber, CFGetTypeID(number) != CFBooleanGetTypeID(),
    let n = number as? Int, n >= 0, n <= 9_007_199_254_740_991
  else { return nil }
  return n
}

func flag(_ value: Any?) -> Bool? {
  guard let n = value as? NSNumber, CFGetTypeID(n) == CFBooleanGetTypeID() else { return nil }
  return n.boolValue
}

struct Reply {
  static let failures = [
    "disabled", "wrong-project", "incompatible", "checkout-changed",
    "busy", "needs-recovery", "too-many", "incomplete", "stale-selection",
    "unsupported", "unavailable",
  ]
  let data: Object?
  let state: String?

  init(_ raw: Data?, action: String) throws {
    guard let raw, raw.count <= 1_048_576,
      let reply = try JSONSerialization.jsonObject(with: raw) as? Object,
      reply.count == 2, let ok = flag(reply["ok"])
    else { throw Refusal.invalid }
    if !ok {
      guard let message = reply["state"] as? String, Self.failures.contains(message)
      else { throw Refusal.invalid }
      state = message
      data = nil
      return
    }
    guard let item = reply["data"] as? Object, item.count == (action == "lessons" ? 7 : 6),
      ["stamp", "checkoutId", "revisionId"].allSatisfy({ key in
        guard let token = item[key] as? String else { return false }
        return token.utf8.count == 64 && token.allSatisfy { $0.isASCII && $0.isHexDigit }
      }),
      flag(item["events"]) != nil, let flags = item["available"] as? Object,
      ["catalog", "baseline", "daily", "reasons"].allSatisfy({ flag(flags[$0]) != nil }),
      let value = item["value"], Self.valid(value, action)
    else { throw Refusal.invalid }
    if action == "lessons" {
      guard let label = item["treeLabel"] as? String, label.utf8.count == 12,
        label.utf8.allSatisfy({ (48...57).contains($0) || (97...102).contains($0) })
      else { throw Refusal.invalid }
    }
    state = nil
    data = item
  }

  static func valid(_ value: Any, _ action: String) -> Bool {
    if action == "lessons" { return Lessons.valid(value) }
    if action == "handoff" {
      guard let task = value as? Object else { return false }
      return flag(task["untrusted"]) == true && integer(task["savedAt"]) != nil
        && task["done"] is Object && task["checked"] is Object && task["blocked"] is Object
        && task["warnings"] is [String]
    }
    if ["explorer", "record", "records", "daily", "baseline"].contains(action) {
      return Activity.valid(value, action)
    }
    guard let rows = value as? [Object] else { return false }
    switch action {
    case "catalog":
      return rows.count <= 20
        && rows.allSatisfy {
          $0["title"] is String && $0["task"] is String && $0["checkpoint"] is String
            && integer($0["version"]) != nil
        }
    case "permissions":
      return rows.count == 6
        && rows.allSatisfy { $0["agent"] is String && integer($0["approved"]) != nil }
    case "clientActivity":
      return rows.count == 5
        && rows.allSatisfy {
          $0["agent"] is String && flag($0["shared"]) != nil && integer($0["total"]) != nil
            && integer($0["skipped"]) != nil
            && ($0["latest"] is NSNull || integer($0["latest"]) != nil)
        }
    default: return false
    }
  }
}
