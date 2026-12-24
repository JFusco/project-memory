import Foundation

// Only native controls can answer a challenge on the app's private channel.
@MainActor final class LessonReview {
  weak var workspace: LessonWorkspace?
  private var offer: LessonOffer?
  private var job: LessonChannel?
  private var lastGeneration: Int?
  private var active = false
  var presenting: Bool { active || unassigned?.editing == true }
  private var unassigned: UnassignedReview?
  let receipt: LessonReceipt

  init(_ receipt: LessonReceipt) { self.receipt = receipt }

  // Foundation can present /private/var as /var. Use the same physical path
  // as the engine when binding an offer, without relaxing CLI validation.
  private func canonical(_ path: String) throws -> String {
    guard let pointer = realpath(path, nil) else { throw Refusal.invalid }
    defer { free(pointer) }
    guard let resolved = String(validatingCString: pointer) else { throw Refusal.invalid }
    return resolved
  }

  func showUnassigned(_ contents: URL, dark: Bool, inline: Bool = false, selection: @escaping () -> Selection?) {
    if inline, let unassigned, unassigned.editing {
      unassigned.setReturnTheme(dark)
      return
    }
    guard !presenting, inline || !receipt.nativeBusy, job == nil, let workspace else { return }
    unassigned?.close()
    let review = UnassignedReview(workspace, selection, contents, dark, receipt, inline: inline)
    unassigned = review
    active = !inline
    review.start { [weak self, weak review] in
      guard let self, let review, self.unassigned === review else { return }
      review.close()
      self.unassigned = nil
      self.active = false
    }
  }

  func clear() {
    unassigned?.close()
    unassigned = nil
    offer = nil
    receipt.interrupt(job)
    job?.cancel()
    job = nil
    active = false
    workspace?.hideEditor()
  }

  func request(_ input: Object, _ action: String, selection: Selection, contents: URL) async throws
    -> (Object, Object?, Bool)
  {
    guard let generation = integer(input["generation"]) else { throw Refusal.invalid }
    let open = action == "lessonOpen"
    let old = offer
    if !presenting { offer = nil }
    var request: Object
    if open {
      guard lastGeneration == generation, input.count == 4, flag(input["dark"]) != nil,
        let i = integer(input["index"]) else { throw Refusal.invalid }
      // Only an actual project opening can have a duplicate. A private
      // Desktop review never contributes to a web-facing busy response.
      if active && job != nil { return (["state": "busy"], nil, false) }
      guard let old else { throw Refusal.invalid }
      request = try old.opening(i)
    } else {
      guard lastGeneration != generation, input.count == 4, let kind = input["kind"] as? String,
        ["pending", "saved"].contains(kind),
        let page = integer(input["page"]), page <= 100_000_000
      else { throw Refusal.invalid }
      guard selection.saved != nil else { return (["state": "missing"], nil, false) }
      request = ["action": "list", "kind": kind, "page": page]
    }
    // A competing request cannot supersede the editor, consume its
    // underlying project offer or queue a delayed action for after Cancel.
    guard job == nil, !presenting else { throw Refusal.invalid }
    if !open { lastGeneration = generation }
    guard let checkout = selection.checkout, checkout.current,
      let source = selection.source("saved")
    else { return (["state": selection.saved == nil ? "missing" : "checkout-changed"], nil, false) }
    if selection.nonlocalSource("saved") { return (["state": "local-only"], nil, false) }
    request["source"] = try canonical(source)
    request["checkout"] = try canonical(checkout.path)
    request["checkoutId"] = selection.checkoutID
    request["revisionId"] = selection.revisionID
    let deadline = ProcessInfo.processInfo.systemUptime + 600
    let reader = try LessonChannel(contents: contents, opening: open)
    if open {
      unassigned?.close()
      unassigned = nil
    }
    job = reader
    active = open
    defer {
      reader.cancel()
      receipt.finish(reader)
      if job === reader {
        job = nil
        active = false
        if open { workspace?.hideEditor() }
      }
    }
    let result = await exchange(reader, request: request, dark: flag(input["dark"]), deadline: deadline)
    if open && receipt.waiting && result == nil {
      reader.cancel()
      _ = await reader.finished()
    }
    guard job === reader else { return (["state": "checkout-changed"], nil, false) }
    let selectionChanged = !checkout.current || selection.nonlocalSource("saved")
      || selection.source("saved") != source
    let reply = result.flatMap { try? JSONSerialization.jsonObject(with: $0) as? Object }
    if let state = LessonReceipt.terminalState(reply, action: receipt.action,
      pending: request["kind"] as? String == "pending", open: open, selectionChanged: selectionChanged) {
      return (["state": state], nil, selectionChanged)
    }
    let fallback: Object = ["state": open ? "uncertain" : "unavailable"]
    guard !selectionChanged, !open, let reply, reply.count == 1,
      let data = reply["data"] as? Object, let kind = request["kind"] as? String,
      let page = integer(request["page"])
    else { return (fallback, nil, false) }
    let current = try LessonOffer(
      data: data, kind: kind, page: page, folder: source, checkout: checkout)
    offer = current
    return (["value": current.value, "treeLabel": current.label], current.headers, false)
  }

  private func exchange(_ channel: LessonChannel, request: Object, dark: Bool?, deadline: TimeInterval) async -> Data? {
    guard await channel.begin(request, current: { self.job === channel }) else { return nil }
    var seen = Set<String>()
    while let bytes = await channel.receive() {
      guard let message = try? JSONSerialization.jsonObject(with: bytes) as? Object else { return nil }
      if message.count == 1 {
        guard await channel.finished() else { return nil }
        return bytes
      }
      guard job === channel, presenting, let workspace, let dark, message.count == 2,
        let nonce = message["nonce"] as? String, UUID(uuidString: nonce) != nil,
        seen.insert(nonce).inserted, let value = message["display"] as? Object,
        let data = try? JSONSerialization.data(withJSONObject: value),
        let input = LessonPanelInput.parse(data),
        input.kind == request["kind"] as? String, input.folder == request["source"] as? String,
        input.checkout == request["checkout"] as? String,
        seen.count <= 16, (seen.count == 1) == (input.correction == nil),
        seen.count == 1 || receipt.action == "save",
        ProcessInfo.processInfo.systemUptime < deadline
      else { return nil }
      receipt.finish(channel)
      var sent = false
      workspace.display(input, dark: dark, deadline: deadline) { [weak self, weak channel] decision in
        guard let self, let channel, self.job === channel, !sent, let action = decision["action"] else { return }
        sent = true
        self.receipt.submit(action, on: channel)
        Task {
          do {
            let frame: Object = ["nonce": nonce, "choice": decision]
            try await channel.send(JSONSerialization.data(withJSONObject: frame))
          } catch { channel.cancel() }
        }
      }
      receipt.presented()
    }
    return nil
  }
}
