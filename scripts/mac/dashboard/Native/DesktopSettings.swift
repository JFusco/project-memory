import AppKit

extension ProposalSettings {
  @objc func openDesktop() {
    guard let window = view.window, window.isKeyWindow, window.attachedSheet == nil,
      window.occlusionState.contains(.visible) else { return }
    displayDesktop()?.refresh()
  }

  func displayDesktop() -> DesktopSettings? {
    guard desktop == nil, !busy, !confirming, let app, app.sources === self, !app.closed,
      app.window === view.window, let pane = view.superview as? LessonWorkspace, pane.sourceView === view
    else { return nil }
    let page = DesktopSettings(self)
    desktop = page
    pane.showDesktop(page.view)
    return page
  }
}

@MainActor final class DesktopSettings: NSObject {
  private weak var owner: ProposalSettings?
  let view: DesktopSettingsView
  private var job: LessonChannel?
  private var sending = false
  private(set) var report: DesktopEnrollment?
  private(set) var preview: DesktopEnrollment.Change?
  private(set) var busy = false, managing = false

  init(_ owner: ProposalSettings) {
    self.owner = owner
    view = DesktopSettingsView(frame: owner.view.frame, colors: owner.view.colors)
    super.init()
    for item in [view.back, view.refresh, view.manage, view.cancel, view.primary, view.confirm] { item.target = self }
    view.back.action = #selector(detach)
    view.refresh.action = #selector(refresh)
    view.cancel.action = #selector(reset)
    view.primary.action = #selector(advance)
    view.confirm.action = #selector(commitChoice)
    view.manage.action = #selector(toggleApprovals)
    view.target.target = self
    view.target.action = #selector(reset)
  }

  private var active: Bool {
    guard let owner, owner.desktop === self, let app = owner.app, app.sources === owner,
      !app.closed, let window = view.window, window === app.window, !view.isHiddenOrHasHiddenAncestor,
      let pane = window.contentView as? LessonWorkspace, pane.sourceView === owner.view, view.superview === pane
    else { return false }
    return true
  }

  private var visible: Bool {
    guard active, let window = view.window else { return false }
    return window.isKeyWindow && window.isVisible && window.attachedSheet == nil && window.occlusionState.contains(.visible)
  }

  // Use the selected Setup folders only. The CLI's related-checkout picker
  // is independent and its path must never become a Desktop enrollment.
  var selection: DesktopEnrollment.Target? {
    guard let owner, owner.live, let root = owner.checkout, root.current, let saved = owner.saved,
      let checkout = try? ProposalEnrollment.path(root.path), let home = try? ProposalEnrollment.path(saved.path),
      checkout.utf8.elementsEqual(root.physicalPath?.utf8 ?? "".utf8),
      home.utf8.elementsEqual(saved.physicalPath?.utf8 ?? "".utf8),
      owner.setupId == owner.app?.bridge?.enrollmentSelection?.checkoutID,
      owner.setupId.map(DesktopEnrollment.hash) != false else { return nil }
    return .init(checkout: checkout, home: home, checkoutId: owner.setupId)
  }
  @objc func detach() {
    guard owner?.desktop === self else { return }
    if busy && sending {
      owner?.view.status.stringValue = "Desktop change unconfirmed. Reopen Desktop drafts to check before acting again."
      owner?.view.status.textColor = view.colors.error
    }
    job?.cancel()
    view.target.target = nil
    view.target.action = nil
    for item in [view.back, view.refresh, view.manage, view.cancel, view.primary, view.confirm] { item.invalidate() }
    (view.superview as? LessonWorkspace)?.hideDesktop()
    owner?.desktop = nil
  }
  @objc func refresh() {
    guard !busy, preview == nil, active else { return }
    performChange(nil)
  }
  @objc func toggleApprovals() {
    guard !busy, active, preview == nil, view.manage.isEnabled else { return }
    managing.toggle()
    view.target.selectItem(at: 0)
    render()
    view.window?.makeFirstResponder(managing ? view.target : view.manage)
  }
  @objc func reset() {
    guard !busy, active else { return }
    let wasPreview = preview != nil
    preview = nil
    render()
    if wasPreview { view.window?.makeFirstResponder(managing ? view.target : view.back) }
  }
  @objc func advance() {
    if let change = begin() { performChange(change) }
  }

  // The visible checkout, build and policy are the preview for a grant.
  // Freeze the exact request on the first click. Only deletion needs a second.
  func begin() -> DesktopEnrollment.Change? {
    guard visible, !busy, preview == nil, view.primary.isEnabled, !view.primary.isHidden,
      let change = choice, let report else { return nil }
    guard report.target == selection else { unavailable(); return nil }
    preview = change
    if !change.action.destructive { return change }
    render()
    view.window?.makeFirstResponder(view.cancel)
    return nil
  }
  @objc func commitChoice() {
    guard visible, !busy, let preview, preview.action.destructive, view.confirm.isEnabled, !view.confirm.isHidden,
      view.window?.firstResponder !== view.primary, let report else { return }
    guard preview == choice, report.target == selection else { unavailable(); return }
    performChange(preview)
  }

  func show(_ value: DesktopEnrollment, changed: Bool = false) {
    report = value
    preview = nil
    busy = false
    managing = false
    populate()
    render()
    if changed { view.status.stringValue = "Change confirmed. " + view.status.stringValue }
    view.window?.makeFirstResponder(view.back)
  }

  func unavailable(write: Bool = false) {
    report = nil
    preview = nil
    busy = false
    managing = false
    populate()
    render()
    if write { view.status.stringValue = "Change unconfirmed. It may have taken effect. Refresh before acting again." }
    view.window?.makeFirstResponder(view.refresh)
  }

  private func performChange(_ change: DesktopEnrollment.Change?) {
    guard let app = owner?.app else { return }
    let target = selection, previous = report
    sending = false
    busy = true
    render()
    view.window?.makeFirstResponder(view.back)
    Task {
      guard active else { unavailable(); return }
      do {
        let build = await Task.detached { DesktopDraftClient.installedBuild() }.value
        guard active, selection == target, change == nil || visible && previous?.build == build
        else { throw Refusal.invalid }
        let channel = try LessonChannel(contents: app.contents, opening: true, enrollment: .desktop)
        job = channel
        let value = try await DesktopEnrollment.request(channel, target: target, build: build,
          previous: previous, change: change, current: {
            self.active && self.job === channel && self.selection == target
          }, maySend: {
            // Changing apps after confirmation must not discard a valid reply.
            guard let change else { return true }
            self.sending = self.visible && change == self.preview && change == self.choice
            // Even a lost reply can mean the drafts were deleted.
            if self.sending { self.owner?.changedLessons = true }
            return self.sending
          })
        job = nil
        show(value, changed: change != nil)
      } catch {
        job = nil
        unavailable(write: sending)
      }
    }
  }
}
