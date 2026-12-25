import Foundation

// This is a separate contract from a checkout reply. There are no paths,
// grant identifiers, session keys, saved tasks or other selectable handles.
struct CaptureOverview {
  let rows: [Object]
  let incomplete: Bool

  init(incomplete: Bool = false) {
    rows = []
    self.incomplete = incomplete
  }

  init(_ raw: Data, clients: Bool) throws {
    guard raw.count <= 1_048_576, let result = try JSONSerialization.jsonObject(with: raw) as? Object,
      result.count == 2, let partial = flag(result["incomplete"]), let items = result["rows"] as? [Object]
    else { throw Refusal.invalid }
    incomplete = partial
    rows = try items.map { item -> Object in
      guard item.count == 2, let name = item["name"] as? String, (1...100).contains(name.utf16.count),
        !name.contains("/"), !name.contains("\\"), let value = item["value"] else { throw Refusal.invalid }
      if clients {
        guard let entries = value as? [Object], entries.count == 5,
          entries.allSatisfy({ entry in
            guard entry.count == 3, let total = integer(entry["total"]) else { return false }
            return total == 0 ? entry["latest"] is NSNull : integer(entry["latest"]) != nil
          }) else { throw Refusal.invalid }
      } else {
        guard let fields = value as? Object, fields.count == 2, integer(fields["skipped"]) != nil,
          let totals = fields["totals"] as? Object, totals.count == 5,
          ["total", "prompt", "tool", "stop", "checkpoint"].allSatisfy({ integer(totals[$0]) != nil })
        else { throw Refusal.invalid }
      }
      let summary = try WindowProjects.summary(item, clients ? "clientActivity" : "explorer")
      return ["name": name, "value": summary]
    }
  }
}
