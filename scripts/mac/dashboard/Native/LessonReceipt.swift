import Foundation

// Shared across replacement web views. No draft, project or receipt is persisted.
@MainActor
final class LessonReceipt {
  private var submitting: LessonChannel?
  private(set) var action: String?
  private(set) var interrupted = false
  // Desktop decisions have no web-facing action or interruption flag.
  enum DesktopInterruption {
    case save(checkout: String, folder: String, pair: String)
    case dismiss

    var message: String {
      switch self {
      case .save:
        return "Result unknown. Select the original checkout and saved folder, refresh Desktop drafts, and check Saved before trying again."
      case .dismiss: return "Dismissal result unknown. Refresh Desktop drafts before trying again."
      }
    }

    func inspection(_ selection: Object) -> String? {
      switch self {
      case .dismiss: return "queue"
      case .save(let checkout, let folder, let pair):
        guard let root = selection["checkout"] as? String, let source = selection["source"] as? String,
          root.utf8.elementsEqual(checkout.utf8), source.utf8.elementsEqual(folder.utf8)
        else { return nil }
        return pair
      }
    }
  }

  var desktopDecision: LessonChannel?
  private(set) var desktopInterrupted: DesktopInterruption?
  var desktopSaveInterrupted: Bool {
    if case .save? = desktopInterrupted { return true }
    return false
  }

  func interruptDesktop(_ decision: DesktopInterruption) {
    if !desktopSaveInterrupted { desktopInterrupted = decision }
  }

  func inspectedDesktop(_ page: UnassignedPage, request: Object) {
    guard page.inspected, let pending = desktopInterrupted,
      let inspection = pending.inspection(request), request["inspection"] as? String == inspection
    else { return }
    desktopInterrupted = nil
  }

  var waiting: Bool { submitting != nil }
  var nativeBusy: Bool { waiting || desktopDecision != nil }

  func submit(_ choice: String, on channel: LessonChannel) {
    submitting = channel
    action = choice
  }

  func interrupt(_ channel: LessonChannel?) {
    if let channel, submitting === channel, action != "cancel" { interrupted = true }
  }

  func finish(_ channel: LessonChannel) {
    if submitting === channel {
      submitting = nil
      action = nil
    }
  }

  // A list reply can be lost during navigation or renderer replacement.
  // Keep the content-free reminder until another review actually opens.
  func presented() { interrupted = false }

  static func terminalState(_ reply: Object?, action: String?, pending: Bool, open: Bool,
    selectionChanged: Bool) -> String?
  {
    let status: String?
    if let reply, reply.count == 1, let state = reply["state"] as? String,
      matches(state, action: action, pending: pending, open: open) {
      status = state
    } else {
      status = nil
    }
    guard selectionChanged else { return status }
    guard open, let action, ["save", "dismiss", "forget"].contains(action)
    else { return "checkout-changed" }
    // A completed write may have preceded the physical selection change.
    guard let status else { return "uncertain" }
    switch status {
    case "saved", "dismissed", "forgotten", "uncertain", "needs-recovery": return status
    default: return "checkout-changed"
    }
  }

  static func matches(_ status: String, action: String?, pending: Bool, open: Bool) -> Bool {
    switch status {
    case "saved": return open && pending && action == "save"
    case "dismissed": return open && pending && action == "dismiss"
    case "forgotten": return open && !pending && action == "forget"
    case "invalid-edit": return open && pending && action == "save"
    case "blocked": return open && pending
    case "cancelled", "uncertain": return open
    case "unavailable", "busy", "incompatible", "checkout-changed", "learning-off", "disabled",
      "stale", "no-inbox", "needs-recovery", "unsupported", "wrong-project": return true
    default: return false
    }
  }
}
