import AppKit

extension Smoke {
  // Simulate an interrupted decision without sending one. A second list
  // must still warn if the first list reply was dropped by the renderer.
  static func interruptedList() async throws {
    let channel = try LessonChannel(contents: host.contents, opening: false)
    let receipt = host.lessonReceipt
    receipt.submit("save", on: channel)
    receipt.interrupt(channel)
    channel.cancel()
    receipt.finish(channel)
    for _ in 0..<2 {
      try await press("refresh")
      try await expect("An earlier review ended before confirmation")
      try await verify("document.querySelectorAll('#lesson-outcome').length === 1")
    }
    let panel = try await openDraft()
    guard !receipt.interrupted else { throw Refusal.invalid }
    panel.view.cancel.performClick(nil)
    try await outcome("Review cancelled")
    try await verify("!document.body.innerText.includes('An earlier review')")
  }

  static func checkRail(_ panel: LessonPanelController) async throws {
    guard let initial = panel.view.superview?.bounds.size else { throw Refusal.invalid }
    for width in [1081, 1080, 981, 980, Int(initial.width)] {
      host.window.setContentSize(NSSize(width: CGFloat(width), height: initial.height))
      try await pause(320)
      let edgeX = try await js("document.querySelector('.sidebar').getBoundingClientRect().right")
      guard Double(edgeX) == panel.view.frame.minX, panel.view.frame.maxX == CGFloat(width) else {
        print("FAIL rail", width, edgeX, panel.view.frame.minX)
        throw Refusal.invalid
      }
    }
  }

  // Exercise both challenges from the original signed sender. Replaying a
  // choice after a correction must leave both synthetic drafts untouched.
  static func rejectReplay() async throws {
    func receive(_ channel: LessonChannel) async throws -> Object {
      guard let frame = await channel.receive(),
        let value = try JSONSerialization.jsonObject(with: frame) as? Object
      else { throw Refusal.invalid }
      return value
    }
    func exchange(_ request: Object, wrong: Bool = false) async throws -> (LessonChannel, Object) {
      let channel = try LessonChannel(contents: host.contents, opening: request["action"] as? String == "open")
      let hello = try await receive(channel)
      guard let challenge = hello["challenge"] as? String else { throw Refusal.invalid }
      let answer: Object = [
        "version": 1, "challenge": wrong ? UUID().uuidString : challenge, "request": request,
      ]
      try await channel.send(JSONSerialization.data(withJSONObject: answer))
      return (channel, try await receive(channel))
    }
    let list: Object = [
      "checkout": args[4], "source": args[5], "action": "list", "kind": "pending", "page": 0,
    ]
    let (wrong, refusal) = try await exchange(list, wrong: true)
    defer { wrong.cancel() }
    guard refusal.count == 1, refusal["state"] as? String == "unavailable", await wrong.finished()
    else { throw Refusal.invalid }
    let (reader, page) = try await exchange(list)
    defer { reader.cancel() }
    guard await reader.finished(), let data = page["data"] as? Object,
      let value = data["value"] as? Object, let items = value["items"] as? [Object],
      items.count == 2, let ref = items.first?["ref"] as? String else { throw Refusal.invalid }
    var request = list
    request["action"] = "open"
    request["ref"] = ref
    for key in ["checkoutId", "revisionId", "binding"] { request[key] = data[key] }
    let (channel, first) = try await exchange(request)
    defer { channel.cancel() }
    guard let nonce = first["nonce"] as? String, let display = first["display"] as? Object
    else { throw Refusal.invalid }
    var choice = display.filter { ["problem", "check", "operation", "symptom"].contains($0.key) }
    choice["action"] = "save"
    choice["fix"] = "Omit the password label"
    try await channel.send(JSONSerialization.data(withJSONObject: ["nonce": nonce, "choice": choice] as Object))
    let second = try await receive(channel)
    guard let fresh = second["nonce"] as? String, fresh != nonce, second["display"] is Object
    else { throw Refusal.invalid }
    let replay: Object = ["nonce": nonce, "choice": ["action": "dismiss"]]
    try await channel.send(JSONSerialization.data(withJSONObject: replay))
    let result = try await receive(channel)
    guard result.count == 1, result["state"] as? String == "unavailable", await channel.finished()
    else { throw Refusal.invalid }
    try await challenge(foreign: false)
  }
}
