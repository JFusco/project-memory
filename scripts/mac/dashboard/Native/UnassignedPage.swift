import Foundation

// This projection stays in AppKit. A button can open only the opaque
// reference from its own page, never a row supplied by the web view.
struct UnassignedPage {
  struct Item {
    let ref, problem, project: String
    let created: Date
  }

  let items: [Item]
  let withheld: Int
  let more: Bool
  let capacity: String
  let inspected: Bool
  let setup: String?

  var emptyMessage: String {
    if let setup {
      let reason = setup == "not-configured"
        ? "Desktop drafts haven’t been set up on this Mac." : "No checkout is approved for Desktop drafts."
      return reason + " Choose a Git folder and saved tasks folder, then open Lesson sources → Desktop drafts."
    }
    return "No unassigned drafts are waiting for review. Check Lessons for project drafts and saved items. If you expected a new draft, check Client access for approval and delivery status."
  }

  static func validBinding(_ ref: String) -> Bool {
    ref.utf8.count == 64 && ref.utf8.allSatisfy { (48...57).contains($0) || (97...102).contains($0) }
  }

  init(_ value: Object) throws {
    let inspected = flag(value["inspected"]) == true
    setup = value["setup"] as? String
    guard value.count == (inspected ? 6 : 5) + (setup == nil ? 0 : 1),
      value["inspected"] == nil || inspected,
      value["setup"] == nil || setup == "not-configured" || setup == "no-approvals",
      value["state"] as? String == "list",
      let rows = value["items"] as? [Object], rows.count <= 8,
      let withheld = integer(value["withheld"]), withheld + rows.count <= 8,
      let more = flag(value["more"]), let capacity = value["capacity"] as? String,
      setup == nil || (rows.isEmpty && !more && withheld == 0 && (setup == "no-approvals" || capacity == "available")),
      ["available", "pending", "combined", "installation"].contains(capacity)
    else { throw Refusal.invalid }

    var seen = Set<String>()
    self.items = try rows.map { row in
      guard row.count == 4, let ref = row["ref"] as? String, Self.validBinding(ref),
        seen.insert(ref).inserted, let created = integer(row["created"]),
        let problem = row["problem"] as? String, LessonPanelInput.validText(problem),
        let project = row["project"] as? String, LessonPanelInput.plain(project, 255, path: true),
        !project.contains("/")
      else { throw Refusal.invalid }
      return Item(ref: ref, problem: problem, project: project,
        created: Date(timeIntervalSince1970: Double(created) / 1000))
    }
    self.withheld = withheld
    self.more = more
    self.capacity = capacity
    self.inspected = inspected
  }

  var caution: String {
    let warning: String
    switch capacity {
    case "pending": warning = "A checkout is full. Save or dismiss drafts to make space."
    case "combined": warning = "A checkout is full. New drafts must wait for older entries to expire."
    case "installation": warning = "This Mac’s draft storage is full. Older entries must expire first."
    default: warning = ""
    }
    if withheld == 0 { return warning }
    return "\(withheld) withheld for safety. " + warning
  }

  static func message(_ state: String) -> String {
    switch state {
    case "saved": return "Saved privately. Open Saved in the project to read the lesson."
    case "dismissed": return "Draft dismissed. Matching repeats stay hidden until the original expiry."
    case "cancelled": return "Review cancelled. No changes were made."
    case "duplicate": return "A matching lesson already exists. Check For review and Saved in the project."
    case "stale": return "The draft or checkout changed. Refresh before reviewing again."
    case "clock": return "Check this Mac’s time, then open Lesson Sources in Connections."
    case "recovery":
      return "Recovery needed. Select the original project and saved folder, then refresh Desktop drafts. If still blocked, leave the files in place."
    case "invalid-edit": return "The edit wasn’t accepted. Reopen the draft and check the three fields."
    case "uncertain": return "Result unknown. Refresh this list and check Saved in the project before trying again."
    default: return "Couldn’t check unassigned drafts. Try refreshing."
    }
  }
}
