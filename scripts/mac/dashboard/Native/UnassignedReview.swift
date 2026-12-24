import AppKit

@MainActor final class UnassignedReview {
  private weak var workspace: LessonWorkspace?
  private let selection: () -> Selection?
  private let contents: URL
  private var dark: Bool
  private let inline: Bool
  var editing: Bool { exchange != nil }
  private let receipt: LessonReceipt
  private var reader: LessonChannel?
  private var exchange: UnassignedExchange?
  private var page: UnassignedPage?
  private var number = 0
  private var leave: (() -> Void)?

  init(_ pane: LessonWorkspace, _ selection: @escaping () -> Selection?, _ contents: URL,
    _ dark: Bool, _ receipt: LessonReceipt, inline: Bool = false) {
    workspace = pane
    self.inline = inline
    self.selection = selection
    self.contents = contents
    self.dark = dark
    self.receipt = receipt
  }

  func start(_ leave: @escaping @MainActor () -> Void) {
    self.leave = leave
    // A cancelled decision can still be winding down after navigation.
    // Reserve the section now, but do not read until the channel closes.
    guard let view = busy() else { return }
    Task {
      while self.leave != nil && receipt.nativeBusy {
        try? await Task.sleep(for: .milliseconds(40))
      }
      guard self.leave != nil, workspace?.unassignedView === view else { return }
      if receipt.desktopInterrupted != nil { display(view, nil, nil, .refresh) }
      else { load(waiting: view) }
    }
  }

  // Apply a rail theme change when rebuilding the list. Leave the native
  // challenge, edited fields, deadline and reply channel untouched.
  func setReturnTheme(_ dark: Bool) {
    if inline { self.dark = dark }
  }

  func close() {
    leave = nil
    reader?.cancel()
    reader = nil
    exchange?.cancel()
    exchange = nil
    workspace?.hideUnassigned()
    workspace = nil
    page = nil
  }

  // A press that began before a refresh must never select a replacement.
  private func busy() -> UnassignedView? {
    guard let workspace, leave != nil else { return nil }
    page = nil
    let view = UnassignedView(frame: workspace.bounds, dark: dark, inline: inline)
    view.back.target = self
    view.back.action = #selector(choose(_:))
    workspace.showUnassigned(view)
    return view
  }

  private func display(
    _ view: UnassignedView, _ result: UnassignedPage?, _ notice: String?, _ focus: UnassignedView.Focus,
    failure: String? = nil
  ) {
    guard workspace?.unassignedView === view else { return }
    page = result
    view.populate(result, number: number, notice: notice, failure: failure)
    if let pending = receipt.desktopInterrupted {
      let status = notice == "uncertain" ? "" : view.status.stringValue
      view.status.stringValue = [status, pending.message].filter { !$0.isEmpty }.joined(separator: " ")
    }
    for button in view.controls {
      button.target = self
      button.action = #selector(choose(_:))
    }
    view.configureFocus(focus)
    view.announce()
  }

  private func load(_ notice: String? = nil, focus: UnassignedView.Focus = .back, waiting: UnassignedView? = nil) {
    guard let view = waiting ?? busy() else { return }
    func failed(_ reason: String = "unavailable") {
      // A later reload failure never changes the acknowledged decision.
      display(view, nil, notice ?? reason, .refresh, failure: notice == nil ? nil : reason)
    }
    guard let job = try? LessonChannel(contents: contents, opening: false) else {
      failed()
      return
    }
    reader = job
    Task {
      defer { job.cancel() }
      var request = selection()?.draftDestination ?? [:]
      if let pending = receipt.desktopInterrupted {
        let inspection = pending.inspection(request)
        if inspection == nil || inspection == "queue" { request = [:] }
        request["inspection"] = inspection
      }
      request["action"] = "unassignedList"
      request["page"] = number
      let ok = await job.begin(request, current: { self.reader === job })
      let raw = ok ? await job.receive() : nil
      let ended = raw != nil ? await job.finished() : false
      guard reader === job else { return }
      reader = nil
      guard ended, let raw, let reply = try? JSONSerialization.jsonObject(with: raw) as? Object else {
        failed()
        return
      }
      if let checked = try? UnassignedPage(reply) {
        receipt.inspectedDesktop(checked, request: request)
        display(view, checked, notice, focus)
      } else {
        let state = reply.count == 1 ? reply["state"] as? String ?? "" : ""
        failed(["clock", "recovery"].contains(state) ? state : "unavailable")
      }
    }
  }

  @objc private func choose(_ sender: LessonPanelButton) {
    guard let workspace, workspace.sourceView == nil, workspace.editor == nil,
      let view = workspace.unassignedView, let window = view.window,
      window.isVisible, !window.isMiniaturized, window.attachedSheet == nil,
      sender.isDescendant(of: view), sender.isEnabled, !sender.isHiddenOrHasHiddenAncestor
    else { return }
    if sender === view.back {
      leave?()
      return
    }
    guard reader == nil, exchange == nil else { return }
    if sender === view.primary {
      load(focus: .refresh)
      return
    }
    guard let page else { return }
    if sender === view.previous && number > 0 {
      number -= 1
      load(focus: .previous)
    } else if sender === view.next && page.more && number < 499 {
      number += 1
      load(focus: .next)
    } else if let i = view.rows.firstIndex(of: sender), page.items.indices.contains(i) {
      guard let loading = busy() else { return }
      loading.status.stringValue = "Opening draft…"
      loading.announce()
      let session = UnassignedExchange(workspace, selection, dark, receipt)
      exchange = session
      Task {
        guard exchange === session else { return }
        let state = await session.open(page.items[i], number: number, contents: contents)
        guard exchange === session else { return }
        exchange = nil
        workspace.hideEditor()
        if ["saved", "dismissed", "cancelled", "duplicate", "invalid-edit"].contains(state) {
          if ["saved", "dismissed"].contains(state) && page.items.count == 1 && number > 0 {
            number -= 1
          }
          load(state, focus: .row(i))
        } else if let view = loading.colors.dark == dark ? loading : busy() {
          display(view, nil, state, .refresh)
        }
      }
    }
  }
}
