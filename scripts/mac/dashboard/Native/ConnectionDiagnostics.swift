import Foundation

enum ConnectionDiagnostics {
  static let routes = ["claude", "codex", "grok", "codex-desktop"]

  // The Web view may ask for a read. It supplies neither the source nor the builds.
  @MainActor static func read(
    _ contents: URL, selection: Selection, current: () -> Bool
  ) async throws -> Object {
    guard let checkout = selection.checkout, let saved = selection.saved,
      let root = checkout.physicalPath, let home = saved.physicalPath,
      let checkoutID = selection.checkoutID, let revisionID = selection.revisionID
    else { return ["state": "unavailable"] }
    func valid() -> Bool {
      current() && checkout.current && saved.current && !selection.nonlocalSource("saved")
    }
    guard valid() else { throw Refusal.invalid }
    let (builds, desktop) = await Task.detached {
      (ProposalClient.builds(), DesktopDraftClient.installedBuild())
    }.value
    guard valid() else { throw Refusal.invalid }
    var request: Object = [
      "checkout": root, "home": home, "checkoutId": checkoutID,
      "revisionId": revisionID, "builds": builds,
    ]
    if let desktop { request["desktop"] = desktop }
    guard let channel = try? LessonChannel(contents: contents, opening: false, enrollment: .diagnostics)
    else { return ["state": "unavailable"] }
    defer { channel.cancel() }
    let data = try? await ProposalEnrollment.exchange(channel, request, limit: 4096, current: valid)
    guard valid() else { throw Refusal.invalid }
    guard let data else { return ["state": "unavailable"] }
    return ["value": try rows(data)]
  }

  static func rows(_ data: Data) throws -> [[String: String]] {
    guard let values = try JSONSerialization.jsonObject(with: data) as? [[String: String]],
      values.count == routes.count else { throw Refusal.invalid }
    for (route, row) in zip(routes, values) {
      guard row.count == 6, row["route"] == route,
        row["registration"] == "unknown", row["reachability"] == "unknown",
        ["unknown", "unapproved", "approved", "renew"].contains(row["authority"]),
        ["unknown", "unconfirmed"].contains(row["delivery"]),
        ["unknown", "none", "present"].contains(row["pending"])
      else { throw Refusal.invalid }
    }
    return values
  }
}
