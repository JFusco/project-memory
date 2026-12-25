import Foundation

// Only a position crosses WebKit. Hold the actual references here.
struct LessonOffer {
  let headers: Object
  let value: Object
  let label: String
  private let refs: [String?]
  private let binding, kind: String
  private let page: Int
  init(data: Object, kind: String, page: Int, folder: String, checkout: Folder) throws {
    guard data.count == 6, var value = data["value"] as? Object, value.count == 5,
      let list = value["items"] as? [Object], list.count <= 20,
      integer(value["withheld"]) != nil, flag(value["full"]) != nil, let more = flag(value["more"]),
      let totals = value["totals"] as? Object, totals.count == 2,
      let total = integer(totals[kind]), page >= 0, page <= 100_000_000,
      list.count == min(20, max(0, total - page * 20)), more == (total > (page + 1) * 20),
      ["pending", "saved"].allSatisfy({ totals[$0] is NSNull || integer(totals[$0]) != nil }),
      let label = data["treeLabel"] as? String, Self.hex(label, 12),
      let binding = data["binding"] as? String, Self.hex(binding),
      ["stamp", "checkoutId", "revisionId"].allSatisfy({ Self.hex(data[$0] as? String) })
    else { throw Refusal.invalid }
    var cards = [Object]()
    var keys = [String?]()
    var seen = Set<String>()
    for var item in list {
      guard item.count == 9, let ref = item.removeValue(forKey: "ref") as? String,
        Self.hex(ref), seen.insert(ref).inserted,
        let blocked = flag(item.removeValue(forKey: "blocked")),
        !blocked || kind == "pending"
      else { throw Refusal.invalid }
      let context: Object = [
        "kind": kind, "project": checkout.name, "folder": folder, "checkout": checkout.path,
      ]
      let bytes = try JSONSerialization.data(
        withJSONObject: item.merging(context) { _, fixed in fixed })
      guard let input = LessonPanelInput.parse(bytes, listing: true) else { throw Refusal.invalid }
      keys.append(blocked ? nil : ref)
      var card = item.filter {
        ["operation", "symptom", "problem", "agents", "sameRevision"].contains($0.key)
      }
      card["problem"] = Self.preview(input.problem)
      card["blocked"] = blocked
      cards.append(card)
    }
    value["items"] = cards
    self.refs = keys
    self.headers = data.filter { ["stamp", "checkoutId", "revisionId"].contains($0.key) }
    self.value = value
    self.kind = kind
    self.page = page
    self.label = label
    self.binding = binding
  }
  func opening(_ index: Int) throws -> Object {
    guard refs.indices.contains(index), let ref = refs[index] else { throw Refusal.invalid }
    return ["action": "open", "kind": kind, "page": page, "binding": binding, "ref": ref]
  }
  private static func preview(_ problem: String) -> String {
    let boundary = problem.range(of: "(?<=[.!?])\\s+", options: .regularExpression)
    let sentence = problem[..<(boundary?.lowerBound ?? problem.endIndex)]
    guard sentence.unicodeScalars.count > 140 else { return String(sentence) }
    return String(sentence.unicodeScalars.prefix(139))
      .trimmingCharacters(in: .whitespacesAndNewlines) + "…"
  }
  private static func hex(_ value: String?, _ size: Int = 64) -> Bool {
    guard let value else { return false }
    return value.utf8.count == size
      && value.utf8.allSatisfy({ (48...57).contains($0) || (97...102).contains($0) })
  }
}
