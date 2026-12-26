import WebKit

@MainActor
final class Bridge: NSObject {
  weak var owner: WKWebView?
  weak var dashboard: Dashboard?
  private let contents: URL
  private let choose: @MainActor (String) -> URL?
  private let installationChecks: [String: @Sendable () -> String]
  let review: LessonReview
  let remembered: RememberedLessons
  private var checkingInstallation = false, readingConnectionDiagnostics = false
  private let projects: WindowProjects
  private var selection = Selection()
  private var mayEnroll: Bool { !review.presenting && !review.receipt.nativeBusy }
  var enrollmentSelection: Selection? { mayEnroll ? selection.enrollment : nil }
  func rememberEnrollment(_ id: String) -> Bool { mayEnroll && selection.rememberEnrollment(id) }
  private var timeline = Activity()
  private var generation = 0
  private var jobs = [String: Reader]()

  init(
    contents: URL, choose: @escaping @MainActor (String) -> URL?, receipt: LessonReceipt, overviewHome: String,
    installationChecks: [String: @Sendable () -> String]
  ) {
    remembered = RememberedLessons(home: overviewHome, contents: contents)
    projects = WindowProjects(home: overviewHome)
    self.contents = contents
    review = LessonReview(receipt)
    self.choose = choose
    self.installationChecks = installationChecks
  }

  func invalidate() {
    remembered.cancel()
    projects.cancel()
    review.clear()
    timeline = Activity()
    generation += 1
    for job in jobs.values { job.cancel() }
    jobs.removeAll()
  }
  func close() {
    invalidate()
    selection = Selection()
    projects.clear()
    owner = nil
  }

  func handle(_ input: Object) async throws -> Object {
    guard let pane = review.workspace, owner?.superview === pane, pane.sourceView == nil, let action = input["action"] as? String else { throw Refusal.invalid }
    let navigation = ["view", "refresh", "project", "saved", "activity", "default", "same", "close"]
    if navigation.contains(action) {
      guard input.count == 1, !pane.keepEditing() else { throw Refusal.invalid }
      invalidate()
      let token = generation
      if action == "project" || action == "close" { projects.remember(selection, closing: action == "close") }
      var cancelled = false
      if ["project", "saved", "activity"].contains(action) {
        let url = choose(action)
        guard generation == token else { throw Refusal.invalid }
        cancelled = url == nil
        if let url { try selection.select(action, folder: Folder(url)) }
      } else if action != "view" {
        try selection.select(action)
      }
      selection.resetDetails()
      projects.remember(selection)
      var reply = remembered.snapshot(selection)
      reply["generation"] = generation
      reply["labels"] = selection.labels
      reply["cancelled"] = cancelled
      return reply
    }

    guard integer(input["generation"]) == generation, jobs[action] == nil else { throw Refusal.invalid }
    let token = generation
    if ["lessonUnassigned", "lessonSection", "lessonSources"].contains(action) {
      guard input.count == 3, let dark = flag(input["dark"]) else { throw Refusal.invalid }
      if action == "lessonSources" { dashboard?.showSources(dark: dark) }
      else { review.showUnassigned(contents, dark: dark, inline: action == "lessonSection") { [weak self] in self?.selection } }
      return [:]
    }
    guard pane.unassignedView?.inline != false else { throw Refusal.invalid }
    if ["rememberedCount", "rememberLessons", "forgetLessons", "openRemembered"].contains(action) {
      func live() -> Bool {
        owner?.superview === pane && pane.sourceView == nil && pane.editor == nil
          && pane.unassignedView?.inline != false && generation == token && mayEnroll
      }
      guard live() else { throw Refusal.invalid }
      if action == "rememberedCount" { return try await remembered.count(input, current: live) }
      let (reply, replacement) = try await remembered.change(
        input, action: action, selection: selection, current: live)
      guard live() else { throw Refusal.invalid }
      if reply["state"] as? String == "done" {
        invalidate()
        if let replacement {
          projects.remember(selection, closing: replacement.checkout == nil)
          selection = replacement
        }
      }
      return reply
    }
    if ["lessonList", "lessonOpen"].contains(action) {
      // Only a previous, retiring writer can delay a new project read.
      while selection.saved != nil && !review.presenting && review.receipt.nativeBusy {
        try await Task.sleep(for: .milliseconds(40))
        guard owner != nil, token == generation else { throw Refusal.invalid }
      }
      let (reply, headers, selectionChanged) = try await review.request(
        input, action, selection: selection, contents: contents)
      var result = reply
      guard owner != nil, token == generation else { throw Refusal.invalid }
      if selectionChanged { return changed(reply) }
      if let headers, !selection.bind(headers, key: "saved") { return changed() }
      if headers != nil && review.receipt.interrupted { result["interrupted"] = true }
      if result["state"] as? String == "checkout-changed" { return changed() }
      return result
    }
    guard pane.unassignedView == nil, pane.editor == nil else { throw Refusal.invalid }
    func current() -> Bool {
      owner?.superview === pane && pane.sourceView == nil && token == generation
        && pane.unassignedView == nil && pane.editor == nil
    }
    if ["projectTotals", "projectClients", "projectDirectory"].contains(action) {
      guard input.count == 2 else { throw Refusal.invalid }
      return try await projects.compare(action, contents: contents, current: current)
    }
    if let check = installationChecks[action] {
      guard input.count == 2, !checkingInstallation else { throw Refusal.invalid }
      checkingInstallation = true
      defer { checkingInstallation = false }
      let result = await Task.detached(priority: .userInitiated) { check() }.value
      guard owner != nil, token == generation else { throw Refusal.invalid }
      return ["state": ["verified", "missing"].contains(result) ? result : "unverified"]
    }
    if action == "connectionDiagnostics" {
      guard input.count == 2, !readingConnectionDiagnostics else { throw Refusal.invalid }
      readingConnectionDiagnostics = true
      defer { readingConnectionDiagnostics = false }
      let reply = try await ConnectionDiagnostics.read(contents, selection: selection, current: current)
      guard current() else { throw Refusal.invalid }
      return reply
    }
    let key = ["permissions", "catalog", "handoff", "lessons"].contains(action) ? "saved" : "activity"
    var request: Object = ["action": action]
    switch action {
    case "catalog", "permissions", "clientActivity", "lessons":
      guard input.count == 2 else { throw Refusal.invalid }
    case "handoff":
      guard input.count == 3, let i = integer(input["index"]),
        let entries = selection.entries, entries.indices.contains(i),
        let stamp = selection.stamps[key]
      else { throw Refusal.invalid }
      request["entries"] = entries
      request["index"] = i
      request["stamp"] = stamp
    default: request = try timeline.request(action, input, stamp: selection.stamps[key])
    }
    guard let checkout = selection.checkout, checkout.current else { return changed() }
    if selection.nonlocalSource(key) { return ["state": "local-only"] }
    guard let source = selection.source(key) else { return ["state": "unavailable"] }
    request["checkout"] = checkout.path
    request["source"] = source
    request["checkoutId"] = selection.checkoutID
    request["revisionId"] = selection.revisionID
    let bytes = try JSONSerialization.data(withJSONObject: request)
    let reader = Reader(contents: contents)
    jobs[action] = reader
    let raw = await reader.read(bytes)
    guard token == generation, jobs[action] === reader else { throw Refusal.invalid }
    jobs[action] = nil
    guard pane.unassignedView == nil, pane.editor == nil else { throw Refusal.invalid }
    guard checkout.current else { return changed() }
    guard !selection.nonlocalSource(key), selection.source(key) == source,
      let reply = try? Reply(raw, action: action)
    else { return ["state": "unavailable"] }
    guard let data = reply.data else {
      if reply.state == "checkout-changed" { return changed() }
      return ["state": reply.state ?? "unavailable"]
    }
    guard selection.bind(data, key: key) else { return changed() }
    if action == "records", let page = data["value"] as? Object { timeline.remember(page, request: request) }
    if action == "record" {
      guard let row = data["value"] as? Object, row["id"] as? String == request["id"] as? String
      else { throw Refusal.invalid }
    }
    if action == "catalog" {
      guard (data["available"] as? Object)?["catalog"] as? Bool == true,
        let entries = data["value"] as? [Object]
      else { return ["state": "unsupported"] }
      selection.entries = entries
      return ["value": entries.compactMap { $0["title"] as? String }]
    }
    var result: Object = ["value": data["value"]!, "available": data["available"]!]
    if action == "lessons" { result["treeLabel"] = data["treeLabel"] }
    return result
  }

  private func changed(_ reply: Object = ["state": "checkout-changed"]) -> Object {
    invalidate()
    selection.resetDetails()
    return reply
  }
}
