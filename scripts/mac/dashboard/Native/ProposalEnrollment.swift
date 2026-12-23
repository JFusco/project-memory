import Foundation

// Only the native menu can open this exchange. The client transport has no
// enrollment method. Every change consumes the preview shown by the app.
struct ProposalEnrollment: Decodable, Sendable {
  let token, state, checkout, setupId: String
  let denialOnly: Bool
  let learning: Bool
  let active, related, missing, paused, affected: [String]
  static let clients = ["claude", "codex", "codex-desktop", "cursor", "grok", "grok-build"]
  static let reasons = [
    "ready": "Learning is on",
    "store-changed": "The saved store changed. Revoke its old approvals before allowing suggestions again.",
    "learning-changed": "The learning permission changed. Revoke the old approvals before allowing suggestions again.",
    "checkout-missing": "A checkout is missing or has changed. Review its approvals.",
    "learning-off": "Learning is off for this project.",
    "enrollment-incomplete": "A change was interrupted. Reconcile affected clients before enabling them.",
    "client-changed": "A client changed. Check the new version before renewing access.",
    "route-unsupported": "One or more clients have no supported connection.",
  ]

  static func path(_ value: String) throws -> String {
    guard let result = Folder.resolve(value), safe(result) else { throw Refusal.invalid }
    return result
  }

  static func safe(_ value: String) -> Bool {
    value.hasPrefix("/") && value.utf8.count <= 4096 &&
      value.unicodeScalars.allSatisfy {
        ![.control, .format, .lineSeparator, .paragraphSeparator].contains($0.properties.generalCategory)
      }
  }

  @MainActor static func exchange(
    _ channel: LessonChannel, _ request: Object, limit: Int, current: () -> Bool,
    maySend: () -> Bool = { true }
  ) async throws -> Data {
    guard let hello = await channel.receive(),
      let greeting = try JSONSerialization.jsonObject(with: hello) as? Object,
      greeting.count == 2, integer(greeting["version"]) == 1,
      let nonce = greeting["challenge"] as? String, UUID(uuidString: nonce) != nil,
      current(), maySend()
    else { throw Refusal.invalid }
    let frame: Object = ["version": 1, "challenge": nonce, "request": request]
    try await channel.send(JSONSerialization.data(withJSONObject: frame))
    guard let data = await channel.receive(), data.count <= limit, await channel.finished(), current()
    else { throw Refusal.invalid }
    return data
  }

  @MainActor static func request(
    _ channel: LessonChannel, home: String, checkout: String, builds: [String: String],
    setup: String, setupId: String?, action: String, agents: [String], expected: String?, current: () -> Bool
  ) async throws -> Self {
    defer { channel.cancel() }
    guard safe(home), safe(checkout), safe(setup), (action == "status") == (expected == nil)
    else { throw Refusal.invalid }
    var request: Object = [
      "home": home, "checkout": checkout, "setup": setup, "builds": builds,
      "action": action, "agents": agents,
    ]
    if let setupId { request["setupId"] = setupId }
    if let expected { request["expected"] = expected }
    let data = try await exchange(channel, request, limit: 65536, current: current)
    let reply = try JSONDecoder().decode(Self.self, from: data)
    guard reply.token.count == 64, reply.token.allSatisfy({ $0.isHexDigit }),
      reply.setupId.count == 64, reply.setupId.allSatisfy({ $0.isHexDigit }),
      setupId == nil || reply.setupId == setupId,
      reply.checkout == checkout || reply.checkout == setup, safe(reply.checkout),
      reasons[reply.state] != nil, reply.active.allSatisfy({ clients.contains($0) }),
      reply.paused.allSatisfy({ reply.active.contains($0) }),
      reply.affected.allSatisfy({ clients.contains($0) }),
      Set(reply.affected).count == reply.affected.count,
      (reply.related + reply.missing).allSatisfy(safe)
    else { throw Refusal.invalid }
    return reply
  }
}
