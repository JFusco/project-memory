import AppKit

@main @MainActor struct Launch {
  static func main() {
    if ProposalLaunch.desktopMode(CommandLine.arguments) {
      exit(ProposalLaunch.runDesktop(DesktopDraftClient.capture) ? 0 : 1)
    }
    if CommandLine.arguments.dropFirst().contains(where: { $0.hasPrefix("--desktop") }) {
      exit(1)
    }
    if ProposalLaunch.confirmationMode(CommandLine.arguments) {
      guard let candidate = GrokCandidate.capture() else { exit(1) }
      GrokApplication.run {
        ProposalLaunch.runConfirmation { prompt in
          guard let folder = try? Folder(URL(fileURLWithPath: candidate.checkout)),
            ProposalLaunch.checkoutPath(folder, expected: candidate.checkout) != nil
          else { return nil }
          let live = { prompt.available() && folder.current && candidate.stillRunning() }
          return ProposalExchange(
            agent: candidate.agent, build: candidate.build, mode: .confirmation,
            stillRunning: live, current: candidate.current,
            preview: { fields in
              guard fields["checkout"]?.utf8.elementsEqual(candidate.checkout.utf8) == true
              else { return false }
              return prompt.present { GrokApplication.preview(fields, live: live) }
            })
        }
      }
    }
    if let recall = ProposalLaunch.recallMode(CommandLine.arguments) {
      exit(ProposalLaunch.run(recall: recall) ? 0 : 1)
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
