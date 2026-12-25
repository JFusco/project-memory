import AppKit

// Only the Grok helper has a persistent control socket and a native panel.
// Keep one serial worker for the connection and pump AppKit until it exits.
enum GrokApplication {
  @MainActor static func run(_ serve: @escaping @Sendable () -> Bool) -> Never {
    let app = NSApplication.shared
    guard app.setActivationPolicy(.accessory) else { exit(1) }
    app.disableRelaunchOnLogin()
    let delegate = OpenDashboard()
    app.delegate = delegate
    DispatchQueue.global(qos: .userInitiated).async {
      let success = serve()
      DispatchQueue.main.async { exit(success ? 0 : 1) }
    }
    withExtendedLifetime(delegate) { app.run() }
    exit(1)
  }

  // Launch Services may route a normal bundle open to this helper. Keep
  // dashboard access in a separate regular process with no client arguments.
  @MainActor private final class OpenDashboard: NSObject, NSApplicationDelegate {
    private var opening = false

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows: Bool) -> Bool {
      sender.setActivationPolicy(.accessory)
      guard !opening, let id = Bundle.main.bundleIdentifier else { return false }
      let bundle = Bundle.main.bundleURL.resolvingSymlinksInPath()
      if let dashboard = NSRunningApplication.runningApplications(withBundleIdentifier: id).first(where: {
        $0.processIdentifier != getpid() && $0.activationPolicy == .regular &&
          $0.bundleURL?.resolvingSymlinksInPath() == bundle
      }) {
        dashboard.activate()
        return false
      }
      let config = NSWorkspace.OpenConfiguration()
      config.createsNewApplicationInstance = true
      opening = true
      NSWorkspace.shared.openApplication(at: bundle, configuration: config) { [weak self] _, _ in
        DispatchQueue.main.async { self?.opening = false }
      }
      return false
    }
  }

  // A synchronous selector lets the panel run its nested event loop without
  // occupying the main dispatch queue. The worker waits for exactly one result.
  private final class Request: NSObject {
    let show: @MainActor () -> Bool
    private(set) var accepted = false
    init(_ show: @escaping @MainActor () -> Bool) { self.show = show }
    @MainActor @objc func present() { accepted = show() }
  }

  static func preview(_ fields: [String: String], live: @escaping () -> Bool) -> Bool {
    guard !Thread.isMainThread else { return false }
    let request = Request { GrokConfirmation.request(fields, live: live) }
    request.performSelector(onMainThread: #selector(Request.present), with: nil, waitUntilDone: true)
    return request.accepted
  }
}
