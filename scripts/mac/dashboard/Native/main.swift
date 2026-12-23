import AppKit

@main @MainActor struct Launch {
  static func main() {
    if CommandLine.arguments.dropFirst().first == "--lesson-proposals" {
      guard CommandLine.arguments.count == 2 else { exit(1) }
      exit(ProposalLaunch.run() ? 0 : 1)
    }
    if CommandLine.arguments.dropFirst().first == "--check-lesson-host" {
      guard CommandLine.arguments.count == 2 else { exit(1) }
      exit(LessonPeer.permitted() ? 0 : 1)
    }
    if CommandLine.arguments.dropFirst().contains(where: { $0.hasPrefix("--") && $0.contains("lesson") }) {
      exit(1)
    }
    let app = NSApplication.shared
    let delegate = Dashboard()
    app.setActivationPolicy(.regular)
    app.delegate = delegate
    withExtendedLifetime(delegate) { app.run() }
  }
}
