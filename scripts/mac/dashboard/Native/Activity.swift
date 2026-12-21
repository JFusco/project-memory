import Foundation

// Keep the exact record filter and page in the host. Only a row on that page
// can be opened, and the engine checks it against the same filter again.
struct Activity {
  var records: [String] = []
  var filter: Object = [:]

  func request(_ action: String, _ input: Object, stamp: String?) throws -> Object {
    var args = input
    args["generation"] = nil
    args["action"] = nil
    switch action {
    case "explorer":
      guard args.count == 1, let offset = integer(args["offset"]), offset % 5 == 0
      else { throw Refusal.invalid }
    case "records":
      guard Set(args.keys).isSubset(of: ["filter", "kind", "query", "offset"]),
        let offset = integer(args["offset"]), offset % 25 == 0,
        let filter = args["filter"] as? Object,
        Set(filter.keys).isSubset(of: ["tree", "task", "agent"]),
        filter.values.allSatisfy({ $0 is String }),
        filter["task"] == nil || filter["tree"] != nil
      else { throw Refusal.invalid }
      if let value = args["query"] {
        guard let q = value as? String, (1...120).contains(q.utf16.count) else {
          throw Refusal.invalid
        }
      }
      if let value = args["kind"] {
        guard let k = value as? String, ["prompt", "tool", "stop", "checkpoint"].contains(k)
        else { throw Refusal.invalid }
      }
    case "record":
      guard args.count == 1, let index = integer(args["index"]), records.indices.contains(index),
        let stamp
      else { throw Refusal.invalid }
      args = filter
      args["id"] = records[index]
      args["stamp"] = stamp
    case "daily":
      guard args.isEmpty || (args.count == 2 && args["tree"] is String && args["task"] is String)
      else { throw Refusal.invalid }
    case "baseline":
      guard args.isEmpty else { throw Refusal.invalid }
    default: throw Refusal.invalid
    }
    args["action"] = action
    return args
  }

  mutating func remember(_ value: Object, request: Object) {
    records = (value["items"] as? [Object] ?? []).compactMap { $0["id"] as? String }
    filter = request.filter { ["filter", "kind", "query"].contains($0.key) }
  }

  static func valid(_ value: Any, _ action: String) -> Bool {
    switch action {
    case "explorer":
      guard let result = value as? Object, let totals = result["totals"] as? Object,
        let links = result["links"] as? [Object], let reasons = result["skipReasons"] as? Object
      else { return false }
      return flag(result["more"]) != nil && integer(result["skipped"]) != nil
        && reasons.values.allSatisfy { integer($0) != nil }
        && ["prompt", "tool", "stop", "checkpoint", "total"].allSatisfy {
          integer(totals[$0]) != nil
        }
        && links.allSatisfy {
          scope($0) && integer($0["treeTotal"]) != nil && integer($0["records"]) != nil
            && flag($0["automatic"]) != nil
        }
    case "records":
      guard let page = value as? Object, let rows = page["items"] as? [Object] else { return false }
      return flag(page["more"]) != nil && rows.count <= 25 && rows.allSatisfy(record)
    case "record":
      guard let item = value as? Object else { return false }
      return record(item) && item["revision"] is String
    case "daily":
      guard let rows = value as? [Object] else { return false }
      return rows.allSatisfy {
        $0["day"] is String && $0["outcome"] is String && $0["band"] is String
          && integer($0["collector"]) != nil && integer($0["total"]) != nil
      }
    case "baseline":
      guard let rows = value as? [Object] else { return false }
      return rows.allSatisfy {
        $0["section"] is String && $0["source"] is String && flag($0["current"]) != nil
          && ($0["text"] is String || $0["reason"] is String)
      }
    default: return false
    }
  }

  private static func scope(_ row: Object) -> Bool {
    ["tree", "worktree", "task", "agent"].allSatisfy { row[$0] is String }
  }

  private static func record(_ row: Object) -> Bool {
    scope(row) && row["details"] is Object && row["id"] is String && row["kind"] is String
      && integer(row["created"]) != nil
  }
}
