import WebKit

// Observe the signed WebKit round trip. Forward every message and response
// unchanged. Keep only action names and counters, never a response body.
@MainActor final class UnassignedBridgeCheck: NSObject, WKScriptMessageHandlerWithReply {
  private let bridge: Bridge
  private var actions = [String]()
  private var sent = 0
  private var returned = 0
  private var invalid = false

  init(_ bridge: Bridge?) throws {
    guard let bridge, let web = bridge.owner else { throw Refusal.invalid }
    self.bridge = bridge
    super.init()
    let controller = web.configuration.userContentController
    controller.removeScriptMessageHandler(forName: "dashboard", contentWorld: .page)
    controller.addScriptMessageHandler(self, contentWorld: .page, name: "dashboard")
  }

  func detach() {
    guard let controller = bridge.owner?.configuration.userContentController else { return }
    controller.removeScriptMessageHandler(forName: "dashboard", contentWorld: .page)
    controller.addScriptMessageHandler(bridge, contentWorld: .page, name: "dashboard")
  }

  func userContentController(
    _ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
    replyHandler: @escaping @MainActor (Any?, String?) -> Void
  ) {
    let input = message.body as? Object
    let action = input?["action"] as? String ?? "unknown"
    actions.append(action)
    let native = ["lessonSection", "lessonSources", "lessonUnassigned"].contains(action)
    if native {
      sent += 1
      if input?.count != 3 || integer(input?["generation"]) == nil || flag(input?["dark"]) == nil {
        invalid = true
      }
    }
    bridge.userContentController(userContentController, didReceive: message) { [self] result, error in
      if native {
        returned += 1
        if error != nil || (result as? Object)?.isEmpty != true { invalid = true }
      }
      replyHandler(result, error)
    }
  }

  // Capture only the generation and controls of a disposable, synthetic section.
  func sectionToken(_ view: UnassignedView) async throws -> (Int, UnassignedView) {
    guard let token = Int(try await Smoke.js("generation")),
      bridge.review.workspace?.unassignedView === view, view.inline
    else { throw Refusal.invalid }
    return (token, view)
  }

  // The page has no project or offer. The same probes must receive the same
  // replies before, during and after private review, with no replacement of the editor.
  func checkNoProject(_ token: Int, editor: LessonPanelLayout?) async throws {
    guard let page = bridge.owner, let pane = bridge.review.workspace,
      let section = pane.unassignedView, section.inline, pane.editor?.view === editor
    else { throw Refusal.invalid }
    let matched = try await page.callAsyncJavaScript("""
      if (generation !== token || labels.project || labels.saved) return false;
      async function refused(action, fields) {
        try {
          await post(action, {generation, ...fields});
          return false;
        } catch (error) {
          return String(error).includes('Unavailable');
        }
      }
      if (!await refused('lessonOpen', {dark:true, index:0}) ||
          !await refused('lessonList', {kind:'pending', page:'0'})) return false;
      const reply = await post('lessonList', {generation, kind:'pending', page:0});
      return reply?.state === 'missing' && Object.keys(reply).length === 1;
      """, arguments: ["token": token], in: nil, contentWorld: .page)
    guard matched as? Bool == true, pane.unassignedView === section, pane.editor?.view === editor
    else { print("Project requests exposed or replaced a Desktop review"); throw Refusal.invalid }
  }

  func rejectStale(_ old: (Int, UnassignedView), current: UnassignedView) async throws {
    let stale: Object = ["action": "lessonSection", "dark": true, "generation": old.0]
    guard old.1 !== current, old.1.window == nil,
      old.1.controls.allSatisfy({ !$0.isEnabled && $0.target == nil && $0.action == nil }),
      (try? await bridge.handle(stale)) == nil,
      bridge.review.workspace?.unassignedView === current,
      bridge.review.workspace?.editor == nil
    else { print("The previous project's section could still be used"); throw Refusal.invalid }
  }

  // AppKit owns the private list, and the same area is reserved with 2, 1 or 0 drafts.
  static func checkSection(_ view: UnassignedView) async throws {
    view.layoutSubtreeIfNeeded()
    guard view.frame.height == 186, view.frame.minY == 0, view.frame.maxX == view.superview?.bounds.maxX,
      view.back.isHidden, view.primary.canBecomeKeyView,
      view.rows.isEmpty == !view.intro.isHidden
    else { print("Desktop drafts did not occupy their native section"); throw Refusal.invalid }
    try await Smoke.verify("""
      (() => {
        const workspace = $('workspace'), scroll = workspace.querySelector('.scroll');
        return workspace.hasAttribute('data-desktop-section') &&
          !workspace.getAttribute('data-desktop-section') &&
          getComputedStyle(workspace).paddingBottom === '186px' &&
          Math.abs(scroll.getBoundingClientRect().bottom - (innerHeight - 186)) <= 1 &&
          !document.querySelector('[data-action="lesson-unassigned"]');
      })()
    """)
  }

  // A failed read exposes the fallback button. Exercise the same native-only
  // response contract that applied when this was the only way to reach drafts.
  func fallback() async throws {
    reset()
    try await Smoke.js("void failed({state:'unavailable'})")
    try await Smoke.press("lesson-unassigned")
    for _ in 0..<200 {
      if let view = bridge.review.workspace?.unassignedView,
        !view.inline, !view.back.isHidden, view.primary.isEnabled, view.rows.count == 2
      {
        guard view.window?.firstResponder === view.back else { throw Refusal.invalid }
        view.back.performClick(nil)
        guard bridge.review.workspace?.unassignedView == nil else { throw Refusal.invalid }
        try await verify(["view", "lessonUnassigned"])
        return
      }
      try await Smoke.pause(100)
    }
    print("Could not reach Desktop drafts from the read failure")
    throw Refusal.invalid
  }

  // Clear only the navigation sequence. Invalid exchanges remain failures.
  func reset() { actions = [] }

  func verify(_ expected: [String]) async throws {
    for _ in 0..<50 where returned < sent { try await Smoke.pause(50) }
    guard !invalid, actions == expected, sent > 0, returned == sent else {
      print("Unexpected bridge exchange during native review", sent, returned, actions.count)
      throw Refusal.invalid
    }
    try await Smoke.verify("""
      !/last appointment|All-day appointments|final appointment|calendar identifier|event counts/i
        .test(document.body.outerHTML + JSON.stringify(snapshot)) &&
      !/No unassigned drafts|Draft dismissed|unassigned-open-/i.test(document.body.outerHTML)
    """)
  }
}

extension Smoke {
  static var unassigned: UnassignedView? { host.bridge?.review.workspace?.unassignedView }

  static func draftList(_ count: Int) async throws -> UnassignedView {
    let dark = try await js("!document.body.classList.contains('light')") == "true"
    for _ in 0..<200 {
      if let view = unassigned, view.window === host.window, !view.isHidden, view.colors.dark == dark,
        activeEditor == nil, view.primary.isEnabled, view.inline, view.back.isHidden,
        view.rows.filter({ !$0.isHidden && $0.isEnabled }).count == count
      {
        try await UnassignedBridgeCheck.checkSection(view)
        return view
      }
      try await pause(100)
    }
    print("Unassigned list did not reach expected size", count)
    throw Refusal.invalid
  }
}
