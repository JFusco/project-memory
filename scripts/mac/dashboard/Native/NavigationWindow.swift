import WebKit

// The local app has one document. Page navigation is never a WebKit URL load.
@MainActor final class NavigationWindow: NSWindow {
  let journey = SwipeNavigation()
  override func sendEvent(_ event: NSEvent) {
    if !journey.consume(event) { super.sendEvent(event) }
  }
}

@MainActor final class SwipeNavigation: NSObject, WKScriptMessageHandler {
  weak var web: WKWebView?
  private var revision = 0
  private var back = false, forward = false
  private var panLeft = false, panRight = false
  private var tracking = false
  private var deciding = false

  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    guard let web, message.webView === web, message.frameInfo.isMainFrame,
      message.frameInfo.request.url == LocalAssets.entry, web.url == LocalAssets.entry,
      let state = message.body as? [Any], state.count == 5, let token = integer(state[0]),
      let previous = flag(state[1]), let next = flag(state[2]),
      let left = flag(state[3]), let right = flag(state[4]) else { return }
    panLeft = left
    panRight = right
    revision = token
    back = previous
    forward = next
  }

  private var available: Bool {
    guard let web, !web.isHidden, let pane = web.superview as? LessonWorkspace,
      let window = pane.window, window.isKeyWindow, window.attachedSheet == nil,
      pane.editor == nil, pane.sourceView == nil, pane.unassignedView?.inline != false
    else { return false }
    return true
  }

  static func direction(_ delta: CGFloat, vertical: CGFloat, back: Bool, forward: Bool) -> Bool? {
    guard abs(delta) > max(0.5, abs(vertical) * 1.6), delta < 0 ? forward : back else { return nil }
    return delta < 0
  }

  func move(_ next: Bool) {
    guard available, next ? forward : back else { return }
    web?.evaluateJavaScript("void moveDashboard(\(next), \(revision))")
  }

  func consume(_ event: NSEvent) -> Bool {
    guard event.type == .scrollWheel || event.type == .swipe, !tracking, available,
      let web, let pane = web.superview else { return false }
    let discrete = event.type == .swipe
    if !discrete {
      // Classify only the first movement. A vertical scroll can drift sideways.
      if event.phase == .began { deciding = true }
      guard deciding, NSEvent.isSwipeTrackingFromScrollEventsEnabled,
        event.phase == .began || event.phase == .changed,
        event.momentumPhase.isEmpty,
        max(abs(event.scrollingDeltaX), abs(event.scrollingDeltaY)) > 0.5
      else { return false }
      deciding = false
    }
    guard let next = Self.direction(discrete ? event.deltaX : event.scrollingDeltaX,
      vertical: discrete ? event.deltaY : event.scrollingDeltaY, back: back, forward: forward)
    else { return false }
    if !discrete && (next ? panRight : panLeft) { return false }
    let feedback = SwipeFeedback(pane.bounds, forward: next)
    pane.addSubview(feedback, positioned: .above, relativeTo: nil)
    let token = revision
    tracking = true
    if discrete {
      feedback.update(1, forward: next)
      move(next)
      feedback.finish(committed: true)
      tracking = false
      return true
    }
    event.trackSwipeEvent(options: [.lockDirection, .clampGestureAmount],
      dampenAmountThresholdMin: next ? -1 : 0, max: next ? 0 : 1
    ) { [weak self, weak web] amount, phase, complete, stop in
      guard let self, let web, self.web === web, self.available, self.revision == token,
        phase != .cancelled else {
        stop.pointee = true
        self?.tracking = false
        feedback.finish(committed: false)
        return
      }
      feedback.update(amount, forward: next)
      if complete {
        self.tracking = false
        let committed = abs(amount) >= 0.999
        feedback.finish(committed: committed)
        if committed { self.move(next) }
      }
    }
    return true
  }
}
