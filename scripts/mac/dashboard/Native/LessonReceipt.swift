import Foundation

// Shared across replacement web views. No draft, project or receipt is persisted.
@MainActor
final class LessonReceipt {
  private var submitting: LessonChannel?
  private(set) var action: String?
  private(set) var interrupted = false
  var waiting: Bool { submitting != nil }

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
