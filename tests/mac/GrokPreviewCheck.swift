import AppKit

// Only the signed disposable window driver can run this exercise. It uses
// its own controls and never sends a lesson or interacts with a real client.
enum GrokPreviewCheck {
  @MainActor private static var windowID: CGWindowID?

  @MainActor private static func button(_ title: String, _ view: NSView) -> NSButton? {
    if let b = view as? NSButton, b.attributedTitle.string == title { return b }
    for child in view.subviews {
      if let match = button(title, child) { return match }
    }
    return nil
  }

  @MainActor private static func select(_ name: String) {
    windowID = nil
    let timer = Timer(timeInterval: 0.1, repeats: true) { timer in
      MainActor.assumeIsolated {
        guard let panel = NSApp.windows.compactMap({ $0 as? GrokPreview })
          .first(where: { $0.isVisible && $0.occlusionState.contains(.visible) }),
          let body = panel.contentView, let control = button(name, body) else { return }
        timer.invalidate()
        windowID = CGWindowID(panel.windowNumber)
        control.performClick(nil)
      }
    }
    RunLoop.main.add(timer, forMode: .common)
  }

  @MainActor private static func closed() -> Bool {
    guard let id = windowID,
      !NSApp.windows.contains(where: { $0 is GrokPreview && $0.isVisible }),
      let rows = CGWindowListCopyWindowInfo(.optionIncludingWindow, id) as? [[String: Any]]
    else { return false }
    return rows.isEmpty || rows.allSatisfy { ($0[kCGWindowIsOnscreen as String] as? Bool) == false }
  }

  private static func attempt(_ send: Bool) -> Bool {
    guard !Thread.isMainThread else { return false }
    DispatchQueue.main.sync { select(send ? "Send to For review" : "Cancel") }
    let fields = [
      "checkout": "/Example/Checkout", "home": "/Example/Saved",
      "operation": "import", "symptom": "unexpected-value",
      "problem": send ? "Quoted commas split the input." : "The last quoted field was omitted.",
      "fix": "Handle quoted commas before separating fields.",
      "check": "Five tests passed, including quoted commas and empty fields.",
    ]
    guard GrokApplication.preview(fields, live: { true }) == send else { return false }

    // Simulate an idle peer. The next request must not be needed to dismiss
    // the window or to service a fresh callback on the main thread.
    let idle = DispatchSemaphore(value: 0)
    DispatchQueue.main.async {
      if closed() { idle.signal() }
    }
    return idle.wait(timeout: .now() + 3) == .success
  }

  @MainActor static func run() -> Never {
    GrokApplication.run {
      guard attempt(true), attempt(false) else { return false }
      print("PASS Grok preview dismissed after Send and Cancel on one idle connection")
      return true
    }
  }
}
