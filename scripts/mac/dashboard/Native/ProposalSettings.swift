import AppKit

@MainActor final class ProposalSettings: NSObject {
  weak var app: Dashboard?
  let view: ProposalSettingsView
  let checkout: Folder?, saved: Folder?
  let setupPath: String?
  var currentPath = "", source = ""
  var builds = [String: String]()
  private var checkoutPresent = false
  var report: ProposalEnrollment? {
    didSet { checkoutPresent = report != nil && checkout?.current == true }
  }
  private static let setupHelp = "Choose the project and its local saved tasks folder in Project settings, then open Lesson Sources again."
  var setupId: String?
  var changedLessons = false
  var busy = false, confirming = false
  var job: LessonChannel?
  var desktop: DesktopSettings?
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

  init(_ owner: Dashboard, frame: NSRect, dark: Bool) {
    app = owner
    let selection = owner.bridge?.enrollmentSelection
    let pinned = selection?.checkoutID
    let selected = selection?.checkout
    setupId = pinned
    checkout = selected?.current == true || pinned != nil ? selected : nil
    setupPath = checkout?.physicalPath
    saved = selection?.saved
    view = ProposalSettingsView(frame: frame, dark: dark)
    super.init()
    view.paths(setupPath ?? "", saved?.path ?? "")
    view.operation.addItems(withTitles: Self.actions.map { $0.title })
    for control in [view.back, view.cancel, view.primary, view.refresh, view.confirm, view.desktop] {
      control.target = self
    }
    view.back.action = #selector(detach)
    view.desktop.action = #selector(openDesktop)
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
    desktop?.detach()
    for button in [view.back, view.primary, view.refresh, view.cancel, view.confirm, view.desktop] { button.invalidate() }
    if changedLessons { app.web?.isHidden = true }
    (view.superview as? LessonWorkspace)?.hideSources()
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
    guard desktop == nil, !busy else { return }
    guard let checkout, let setupPath, let saved, live, ProposalEnrollment.safe(setupPath),
      let home = try? ProposalEnrollment.path(saved.path) else {
      unavailable(Self.setupHelp)
      return
    }
    source = home
    currentPath = checkout.current
      ? (view.target.selectedItem?.representedObject as? String ?? setupPath) : setupPath
    view.paths(currentPath, source)
    view.explain("")
    report = nil
    builds = [:]
    for box in view.clients { box.state = .off }
    performChange("status", agents: [])
  }

  func unavailable(_ reason: String) {
    busy = false
    confirming = false
    report = nil
    builds = [:]
    render()
    view.explain(view.refresh.isEnabled ? reason : Self.setupHelp)
    view.status.stringValue = checkout == nil || saved == nil
      ? "Choose the Git folder and saved tasks folder first. Capture alone doesn’t enable lessons."
      : "No current status. Check the selected folders before trying again."
    view.status.textColor = view.colors.error
    view.window?.makeFirstResponder(view.back)
  }

  func validatePreview() -> Bool {
    guard live else { unavailable(Self.setupHelp); return false }
    guard report == nil || checkout?.current == checkoutPresent else {
      unavailable("The checkout changed. Refresh before choosing a new action.")
      return false
    }
    return true
  }

  func performChange(_ action: String, agents: [String]) {
    guard desktop == nil, !busy, let app, let setupPath, validatePreview() else { return }
    guard allows(action) else {
      unavailable("The checkout changed. Refresh before choosing a new action.")
      return
    }
    let write = action != "status"
    let expected = write ? report?.token : nil
    busy = true
    view.window?.makeFirstResponder(view.scope.text)
    render()
    view.status.stringValue = write ? "Applying the selected change…" : "Checking installed clients…"
    Task {
      do {
        let found = await Task.detached { ProposalClient.builds() }.value
        guard self.live, self.allows(action), !write || self.builds == found else { throw Refusal.invalid }
        let connection = try LessonChannel(contents: app.contents, opening: true, enrollment: .proposals)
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
        self.view.paths(value.checkout, self.source)
        self.report = value
        self.busy = false
        self.populate(value)
        self.reset()
        if write {
          self.view.status.stringValue = Self.confirmation(action, state: value.state)
        }
      } catch {
        self.job = nil
        guard app.sources === self else { return }
        self.unavailable(write
          ? "Refresh to check the current permissions."
          : "Couldn’t check this checkout. Check the saved folder and the installed version of Project Memory.")
        if write { self.view.status.stringValue = "Change unconfirmed. Check each client before acting again." }
      }
    }
  }
}
