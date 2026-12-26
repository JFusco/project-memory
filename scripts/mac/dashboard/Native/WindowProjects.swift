import Foundation

// The comparison has no route back to a writable selection. Only a native
// folder choice can replace Bridge.selection. Never retain a saved-task grant.
@MainActor
final class WindowProjects {
  private var folders = [String: Selection]()
  private var reader: Reader?
  private let home: String
  private let activityURL: URL

  init(home: String) {
    self.home = home
    activityURL = URL(fileURLWithPath: home).appendingPathComponent("Library/Application Support/Project Memory")
  }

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
    // Default activity is already represented once per project, across worktrees.
    let isDefault = Folder.resolve(activityURL.path).map { selection.activity?.physicalPath == $0 } ?? false
    if closing || selection.useDefault || selection.activity == nil || isDefault {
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
    // The rail uses automatic activity only. Never reopen custom folders.
    let keys = action == "projectDirectory" ? [] : folders.keys.sorted()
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
    let automatic = try await overview(action, contents: contents, current: current)
    // A folder may have been replaced while a subsequent row was reading.
    for (i, key) in keys.enumerated() where rows[i]["value"] != nil {
      guard let item = folders[key], item.checkout?.current == true,
        item.source("activity") != nil, !item.nonlocalSource("activity") else {
        rows[i]["value"] = nil
        rows[i]["state"] = "unavailable"
        continue
      }
    }
    // A rail click can inspect these same aggregates without resolving a
    // display name against a second, potentially reordered directory.
    return ["value": rows, "automatic": automatic.rows, "incomplete": automatic.incomplete]
  }

  // Refresh reads the current capture policy. It cannot set a selected checkout.
  private func overview(_ action: String, contents: URL, current: () -> Bool) async throws -> CaptureOverview {
    let url = activityURL
    let path = url.standardizedFileURL.path
    guard let folder = try? Folder(url), folder.path == path, !Selection.nonlocalDirectory(url) else {
      do { _ = try FileManager.default.attributesOfItem(atPath: path) }
      catch CocoaError.fileReadNoSuchFile { return CaptureOverview() }
      catch { return CaptureOverview(incomplete: true) }
      return CaptureOverview(incomplete: true)
    }
    let clients = action == "projectClients"
    let bytes = try JSONSerialization.data(withJSONObject: ["action": clients ? "captureClients" : "captureTotals"])
    let job = Reader(contents: contents, deadline: 20, home: home)
    reader = job
    let raw = await job.read(bytes)
    guard reader === job else { throw Refusal.invalid }
    reader = nil
    guard current() else { throw Refusal.invalid }
    guard folder.current, !Selection.nonlocalDirectory(url), let raw,
      let result = try? CaptureOverview(raw, clients: clients) else {
      return CaptureOverview(incomplete: true)
    }
    return result
  }

  nonisolated static func summary(_ data: Object, _ command: String) throws -> Any {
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
