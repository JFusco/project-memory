import WebKit

// Observe the actual signed WebKit round trip. Forward every message and
// response unchanged. Keep counters only, never a response body.
@MainActor final class UnassignedBridgeCheck: NSObject, WKScriptMessageHandlerWithReply {
  private let bridge: Bridge
  private var sent = 0
  private var returned = 0
  private var other = 0
  private var invalid = false

  init(_ bridge: Bridge) throws {
    self.bridge = bridge
    super.init()
    guard let web = bridge.owner else { throw Refusal.invalid }
    let controller = web.configuration.userContentController
    controller.removeScriptMessageHandler(forName: "dashboard", contentWorld: .page)
    controller.addScriptMessageHandler(self, contentWorld: .page, name: "dashboard")
  }

  func userContentController(
    _ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
    replyHandler: @escaping @MainActor (Any?, String?) -> Void
  ) {
    let input = message.body as? Object
    let opening = input?["action"] as? String == "lessonUnassigned"
    if opening {
      sent += 1
      if input?.count != 3 || integer(input?["generation"]) == nil || flag(input?["dark"]) == nil {
        invalid = true
      }
    } else {
      other += 1
    }
    bridge.userContentController(userContentController, didReceive: message) { [self] result, error in
      if opening {
        returned += 1
        if error != nil || (result as? Object)?.isEmpty != true { invalid = true }
      }
      replyHandler(result, error)
    }
  }

  // Reset only after choosing a project. In the welcome case we also
  // observe the initial Lessons navigation, which needs just "view".
  func reset() { other = 0 }

  func verify(_ expected: Int, welcome: Bool = false) async throws {
    for _ in 0..<50 where returned < expected { try await Smoke.pause(50) }
    guard !invalid, sent == expected, returned == expected, other == (welcome ? 1 : 0) else {
      print("Unexpected bridge exchange while reviewing unassigned drafts", sent, returned, other)
      throw Refusal.invalid
    }
    try await Smoke.verify("""
      !/last appointment|All-day appointments|final appointment|calendar identifier|event counts/i
        .test(document.body.innerText + JSON.stringify(snapshot))
    """)
  }
}
