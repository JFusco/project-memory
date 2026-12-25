import Foundation

// The comparison has no route back to a writable selection. Only a native
// folder choice can replace Bridge.selection. Never retain a saved-task grant.
@MainActor
final class WindowProjects {
  private var folders = [String: Selection]()
  private var reader: Reader?

  func cancel() {
    reader?.cancel()
    reader = nil
  }

  func clear() {
    cancel()
    folders.removeAll()
  }

  func remember(_ selection: Selection, closing: Bool = false) {
    guard let checkout = selection.checkout else { return }
    let key = checkout.physicalPath ?? checkout.path
    if closing {
      folders[key] = nil
      return
    }
    let previous = folders[key]
    let pinned = previous?.checkout?.current == true ? previous?.checkoutID : nil
    folders[key] = Selection(
      checkout: checkout, activity: selection.activity, useDefault: selection.useDefault,
      checkoutID: selection.checkoutID ?? pinned)
  }

  func compare(_ action: String, contents: URL, current: () -> Bool) async throws -> Object {
    guard reader == nil, current() else { throw Refusal.invalid }
    let command = action == "projectTotals" ? "explorer" : "clientActivity"
    var rows = [Object]()
    let keys = folders.keys.sorted()
    for key in keys {
      guard var item = folders[key], let checkout = item.checkout else { throw Refusal.invalid }
      var row: Object = ["name": checkout.name, "state": "unavailable"]
      defer { rows.append(row) }
      guard checkout.current else { row["state"] = "checkout-changed"; continue }
      guard !item.nonlocalSource("activity") else { row["state"] = "local-only"; continue }
      guard let source = item.source("activity") else {
        if item.activity == nil { row["state"] = "missing" }
        continue
      }
      var request: Object = ["action": command, "checkout": checkout.path, "source": source]
      if command == "explorer" { request["offset"] = 0 }
      request["checkoutId"] = item.checkoutID
      let bytes = try JSONSerialization.data(withJSONObject: request)
      let job = Reader(contents: contents, deadline: 10)
      reader = job
      let raw = await job.read(bytes)
      guard reader === job else { throw Refusal.invalid }
      reader = nil
      guard current() else { throw Refusal.invalid }
      guard checkout.current, item.source("activity") == source, !item.nonlocalSource("activity"),
        let reply = try? Reply(raw, action: command) else { continue }
      guard let data = reply.data else { row["state"] = reply.state; continue }
      guard item.bind(data, key: "activity") else { row["state"] = "checkout-changed"; continue }
      folders[key]?.checkoutID = item.checkoutID
      row["state"] = nil
      row["value"] = try Self.summary(data, command)
    }
    // A folder may have been replaced while a subsequent row was reading.
    for (i, key) in keys.enumerated() where rows[i]["value"] != nil {
      guard let item = folders[key], item.checkout?.current == true,
        item.source("activity") != nil, !item.nonlocalSource("activity") else {
        rows[i]["value"] = nil
        rows[i]["state"] = "unavailable"
        continue
      }
    }
    return ["value": rows]
  }

  static func summary(_ data: Object, _ command: String) throws -> Any {
    if command == "explorer", let value = data["value"] as? Object,
      let totals = value["totals"] as? Object, let skipped = integer(value["skipped"]) {
      return ["totals": totals.filter { ["prompt", "tool", "stop", "checkpoint", "total"].contains($0.key) },
              "skipped": skipped] as Object
    }
    let agents: Set<String> = ["claude", "codex", "cursor", "grok", "grok-build"]
    guard command == "clientActivity", let rows = data["value"] as? [Object],
      Set(rows.compactMap { $0["agent"] as? String }) == agents else { throw Refusal.invalid }
    return rows.map { row in row.filter { ["agent", "total", "latest"].contains($0.key) } }
  }
}
