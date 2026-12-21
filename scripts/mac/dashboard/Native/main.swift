import AppKit

@main @MainActor struct Launch {
  static func main() {
    let app = NSApplication.shared
    let delegate = Dashboard()
    app.setActivationPolicy(.regular)
    app.delegate = delegate
    withExtendedLifetime(delegate) { app.run() }
  }
}
