import AppKit

extension Selection {
  var enrollment: Selection? {
    guard checkout != nil, saved?.current == true, !nonlocalSource("saved")
    else { return nil }
    return self
  }
}

extension Dashboard {
  @objc func openLessonSources() {
    guard sources == nil, web?.isHidden == false, let workspace = window.contentView as? LessonWorkspace,
      workspace.editor == nil, !lessonReceipt.waiting, bridge?.review.presenting == false,
      window.attachedSheet == nil, !closed else { return }
    let panel = ProposalSettings(self, frame: workspace.bounds)
    sources = panel
    web.isHidden = true
    workspace.addSubview(panel.view)
    panel.refresh()
  }
}

@MainActor final class ProposalSettings: NSObject {
  weak var app: Dashboard?
  let view: ProposalSettingsView
  let checkout: Folder?, saved: Folder?
  let setupPath: String?
  var currentPath = "", source = ""
  var builds = [String: String]()
  var report: ProposalEnrollment?
  var setupId: String?
  var changedLessons = false
  var busy = false, confirming = false
  var job: LessonChannel?
  var live: Bool {
    guard let app, app.sources === self, !app.closed, view.window === app.window,
      let selection = app.bridge?.enrollmentSelection,
      let checkout, let saved, saved.current,
      checkout.current || (setupId != nil && selection.checkoutID == setupId),
      setupId == nil || selection.checkoutID == setupId,
      selection.checkout?.current == checkout.current,
      checkout.path.utf8.elementsEqual(selection.checkout?.path.utf8 ?? "".utf8),
      saved.path.utf8.elementsEqual(selection.saved?.path.utf8 ?? "".utf8)
    else { return false }
    return true
  }

  init(_ owner: Dashboard, frame: NSRect) {
    app = owner
    let selection = owner.bridge?.enrollmentSelection
    let pinned = selection?.checkoutID
    let selected = selection?.checkout
    setupId = pinned
    checkout = selected?.current == true || pinned != nil ? selected : nil
    if let selected, selected.current {
      setupPath = try? ProposalEnrollment.path(selected.path)
    } else {
      setupPath = pinned == nil ? nil : selected?.path
    }
    saved = selection?.saved
    view = ProposalSettingsView(frame: frame)
    super.init()
    view.autoresizingMask = [.width, .height]
    view.operation.addItems(withTitles: Self.actions.map { $0.title })
    for control in [view.back, view.cancel, view.primary, view.refresh, view.confirm] {
      control.target = self
    }
    view.back.action = #selector(detach)
    view.cancel.action = #selector(reset)
    view.primary.action = #selector(advance)
    view.confirm.action = #selector(commitChoice)
    view.refresh.action = #selector(refresh)
    view.target.target = self
    view.target.action = #selector(refresh)
    view.operation.target = self
    view.operation.action = #selector(reset)
    for box in view.clients { box.target = self; box.action = #selector(render) }
  }

  @objc func detach() {
    guard let app, app.sources === self else { return }
    job?.cancel()
    for button in [view.back, view.primary, view.refresh, view.cancel, view.confirm] { button.invalidate() }
    view.removeFromSuperview()
    app.sources = nil
    guard !app.closed, let web = app.web else { return }
    if changedLessons {
      app.bridge?.invalidate()
      // visit clears the previous cards and supersedes outstanding replies
      // synchronously, before the fresh asynchronous reads complete.
      web.evaluateJavaScript("void visit('refresh')") { _, error in
        guard app.web === web, app.sources == nil, !app.closed else { return }
        if error != nil {
          app.webViewWebContentProcessDidTerminate(web)
        } else {
          web.isHidden = false
          app.window.makeFirstResponder(web)
        }
      }
    } else {
      web.isHidden = false
      app.window.makeFirstResponder(web)
    }
  }

  @objc func refresh() {
    guard !busy else { return }
    guard let checkout, let setupPath, let saved, live, ProposalEnrollment.safe(setupPath),
      let home = try? ProposalEnrollment.path(saved.path) else {
      unavailable("Choose the project and its local saved tasks folder in Setup, then open Lesson Sources again.")
      return
    }
    source = home
    currentPath = checkout.current
      ? (view.target.selectedItem?.representedObject as? String ?? setupPath) : setupPath
    performChange("status", agents: [])
  }

  private func unavailable(_ reason: String) {
    busy = false
    confirming = false
    report = nil
    builds = [:]
    render()
    view.explain(reason)
    view.status.stringValue = "No current status. Check the selected folders before trying again."
    view.status.textColor = view.colors.error
    view.window?.makeFirstResponder(view.back)
  }

  func allows(_ action: String) -> Bool {
    if action == "status" { return true }
    guard let report, let checkout, let setupPath else { return false }
    if !checkout.current && (currentPath != setupPath || !report.denialOnly) { return false }
    if ["store-changed", "learning-changed"].contains(report.state) {
      return action == "revoke" && !report.active.isEmpty
    }
    if action == "reconcile" {
      return report.state == "enrollment-incomplete" && !report.affected.isEmpty
    }
    if report.state == "enrollment-incomplete" {
      return action == "withdraw" && !report.denialOnly && checkout.current
    }
    if report.denialOnly || !checkout.current {
      return action == "revoke" && !report.active.isEmpty
    }
    return true
  }

  func performChange(_ action: String, agents: [String]) {
    guard !busy, let app, let setupPath, live, allows(action) else { return }
    let previous = report
    let write = action != "status"
    let expected = write ? previous?.token : nil
    busy = true
    render()
    view.status.stringValue = write ? "Applying the selected change…" : "Checking installed clients…"
    Task {
      do {
        let found = await Task.detached { ProposalClient.builds() }.value
        guard self.live, self.allows(action), !write || self.builds == found else { throw Refusal.invalid }
        let connection = try LessonChannel(contents: app.contents, opening: true, enrollment: true)
        self.job = connection
        if write { self.changedLessons = true }
        let value = try await ProposalEnrollment.request(connection, home: self.source,
          checkout: self.currentPath, builds: found, setup: setupPath,
          setupId: self.setupId,
          action: action, agents: agents, expected: expected,
          current: { self.live && self.allows(action) && self.job === connection })
        self.job = nil
        guard self.live, app.bridge?.rememberEnrollment(value.setupId) == true
        else { throw Refusal.invalid }
        self.builds = found
        self.setupId = value.setupId
        self.currentPath = value.checkout
        self.report = value
        self.busy = false
        self.populate(value)
        self.reset()
        if write {
          self.view.status.stringValue = "Change confirmed. " + (ProposalEnrollment.reasons[value.state] ?? "")
        }
      } catch {
        self.job = nil
        guard app.sources === self else { return }
        self.unavailable(write
          ? "This change could not be confirmed. Refresh and check each client before acting again."
          : "Couldn’t check this checkout. Check the saved folder and the installed version of Project Memory.")
      }
    }
  }
}
