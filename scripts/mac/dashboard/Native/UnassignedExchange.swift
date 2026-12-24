import AppKit

// One native session, one chosen draft. No result from this exchange is
// returned to the dashboard. The editor never holds a database reservation.
@MainActor final class UnassignedExchange {
  private let selection: () -> Selection?
  private let dark: Bool
  private let receipt: LessonReceipt
  private weak var workspace: LessonWorkspace?
  private var channel: LessonChannel?
  private var action: String?
  private var decision: LessonReceipt.DesktopInterruption?
  private var stale = false
  private var initial: Selection?
  private var confirmed: UnassignedDestination?
  private var sent: [String: String]?
  private let deadline = ProcessInfo.processInfo.systemUptime + 600

  init(_ pane: LessonWorkspace, _ selection: @escaping () -> Selection?, _ dark: Bool, _ receipt: LessonReceipt) {
    workspace = pane
    self.selection = selection
    self.dark = dark
    self.receipt = receipt
  }

  func cancel() {
    guard let channel else { return }
    if receipt.desktopDecision === channel, let decision { receipt.interruptDesktop(decision) }
    self.channel = nil
    channel.cancel()
  }

  func open(_ item: UnassignedPage.Item, number: Int, contents: URL) async -> String {
    guard let reader = try? LessonChannel(contents: contents, opening: true) else { return "unavailable" }
    channel = reader
    // Until the original pair has been inspected, offer queue-only review.
    initial = receipt.desktopInterrupted == nil ? selection() : nil
    var request = receipt.desktopSaveInterrupted ? [:] : selection()?.reviewDestination ?? [:]
    request["action"] = "unassignedOpen"
    request["page"] = number
    request["ref"] = item.ref
    let reply = await exchange(item, request: request, reader: reader)
    reader.cancel()
    if receipt.desktopDecision === reader {
      if reply == nil { _ = await reader.finished() }
      receipt.desktopDecision = nil
    }
    guard channel === reader else { return "uncertain" }
    channel = nil
    if stale { return "stale" }
    let fallback = decision == nil ? "unavailable" : "uncertain"
    let terminal = reply ?? fallback
    let state: String
    switch terminal {
    case "saved" where action == "save", "dismissed" where action == "dismiss",
      "duplicate" where action == "save", "invalid-edit" where action == "save",
      "cancelled", "stale", "unavailable", "clock", "recovery": state = terminal
    default: state = fallback
    }
    if state == "uncertain", let decision { receipt.interruptDesktop(decision) }
    return state
  }

  private func canConfirm() -> Bool {
    guard let initial, let current = selection(), current.unchanged(since: initial) else { return false }
    return current.permitsConfirmation(receipt)
  }

  private func selected(_ input: LessonPanelInput, _ choice: Object) -> Bool {
    guard !receipt.desktopSaveInterrupted else { return false }
    if let confirmed { return canConfirm() && confirmed.matches(input) }
    // Folder.current rechecks physical directory identities here. The
    // engine checks the file, checkout, revision and learning period again
    // under reservation, including when the project had no prior inbox.
    guard let current = selection()?.reviewDestination,
      let checkout = choice["checkout"] as? String, let source = choice["source"] as? String,
      let root = current["checkout"] as? String, let saved = current["source"] as? String,
      current["checkoutId"] as? String == choice["checkoutId"] as? String,
      current["revisionId"] as? String == choice["revisionId"] as? String
    else { return false }
    return input.checkout.utf8.elementsEqual(checkout.utf8) && input.folder.utf8.elementsEqual(source.utf8)
      && root.utf8.elementsEqual(checkout.utf8) && saved.utf8.elementsEqual(source.utf8)
  }

  private func exchange(_ item: UnassignedPage.Item, request: Object, reader: LessonChannel) async -> String? {
    guard await reader.begin(request, current: { self.channel === reader }) else { return nil }
    var seen = Set<String>()
    while let bytes = await reader.receive() {
      guard channel === reader, let workspace,
        let message = try? JSONSerialization.jsonObject(with: bytes) as? Object else { return nil }
      if message.count == 1 {
        guard await reader.finished() else { return nil }
        return message["state"] as? String
      }
      guard message.count == 2, let nonce = message["nonce"] as? String, UUID(uuidString: nonce) != nil,
        seen.insert(nonce).inserted, seen.count <= 16,
        let value = message["display"] as? Object, var input = LessonPanelInput.unassigned(value),
        input.project.utf8.elementsEqual(item.project.utf8),
        validPresentation(input, first: seen.count == 1, item: item),
        !input.permitsSave || selected(input, request),
        ProcessInfo.processInfo.systemUptime < deadline
      else { return nil }
      if receipt.desktopDecision === reader { receipt.desktopDecision = nil }
      sent = nil
      action = nil
      decision = nil
      if input.canConfirm == true && !canConfirm() { input.canConfirm = false }
      let panel = input
      workspace.display(panel, dark: dark, deadline: deadline) { [weak self, weak reader] response in
        guard let self, let reader, self.channel === reader, self.action == nil,
          let verb = response["action"] else { return }
        let choice: [String: String]
        if verb == "confirm" {
          if self.canConfirm(), self.confirmed == nil,
            ProcessInfo.processInfo.systemUptime < self.deadline,
            let destination = UnassignedDestination(panel)
          {
            self.confirmed = destination
            choice = ["action": "confirm"]
          } else {
            self.stale = true
            choice = ["action": "cancel"]
          }
        } else if verb == "save" && (!panel.permitsSave || !self.selected(panel, request)) {
          self.stale = true
          choice = ["action": "cancel"]
        } else {
          choice = response
        }
        self.sent = choice
        self.action = choice["action"]
        if choice["action"] == "save", let pair = panel.savePair {
          self.decision = .save(checkout: panel.checkout, folder: panel.folder, pair: pair)
        } else if choice["action"] == "dismiss" {
          self.decision = .dismiss
        }
        if self.decision != nil { self.receipt.desktopDecision = reader }
        Task {
          do {
            let frame: Object = ["nonce": nonce, "choice": choice]
            try await reader.send(JSONSerialization.data(withJSONObject: frame))
          } catch { reader.cancel() }
        }
      }
    }
    return nil
  }

  private func validPresentation(_ input: LessonPanelInput, first: Bool, item: UnassignedPage.Item) -> Bool {
    if first { return input.correction == nil && item.problem.utf8.elementsEqual(input.problem.utf8) }
    if action == "confirm" { return confirmed?.permitsEditor(input) == true }
    return input.correction != nil && matchesEdit(input)
  }

  private func matchesEdit(_ input: LessonPanelInput) -> Bool {
    guard let sent, sent["action"] == "save" else { return false }
    return sent["operation"] == input.operation && sent["symptom"] == input.symptom
      && sent["problem"] == input.problem && sent["fix"] == input.fix && sent["check"] == input.check
  }
}
