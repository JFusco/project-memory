import Darwin
import Foundation
import Synchronization

// Compiled solely into the disposable driver. The release uses the kernel
// client checks instead. Never accept a destination through process input.
enum DesktopDraftClient {
  static func installedBuild() -> String? { build.withLock { $0 } }
  static let build = Mutex<String?>(nil)
}

final class ProposalClient {
  static func builds() -> [String: String] {
    ["claude": String(repeating: "a", count: 64), "codex": String(repeating: "b", count: 64)]
  }
  static func capture() -> Self? { nil }
  let agent: String
  var build: String { String(repeating: agent == "claude" ? "a" : "b", count: 64) }
  let checkout: String
  private let denyBegin: Bool
  private var joined = false
  init(agent: String, checkout: String, denyBegin: Bool = false) {
    self.agent = agent
    self.checkout = checkout
    self.denyBegin = denyBegin
  }
  func stillRunning() -> Bool { FileManager.default.currentDirectoryPath == checkout }
  func current() -> Bool {
    guard stillRunning(), !denyBegin || !joined else { return false }
    if agent == "codex" && CommandLine.arguments.last == "codex-slow" {
      // Real identity checks can outlast one private socket receive.
      Thread.sleep(forTimeInterval: 3.1)
    }
    joined = true
    return true
  }
}

@main struct RelayCheck {
  static func main() async {
    let args = CommandLine.arguments
    guard args.count == 2 else { exit(2) }
    if args[1] == "--check-lesson-host" { exit(LessonPeer.permitted() ? 0 : 1) }
    guard let path = Bundle.main.object(forInfoDictionaryKey: "DisposableCheckout") as? String,
      FileManager.default.currentDirectoryPath == path else { exit(2) }
    if args[1] == "enroll" || args[1] == "enroll-confirm" {
      guard ProposalLaunch.recallMode(["app", "--lesson-recall"]) == true,
        ProposalLaunch.recallMode(["app", "--lesson-proposals"]) == false,
        ProposalLaunch.recallMode(["app", "--lesson-recall", "extra"]) == nil,
        ProposalLaunch.recallMode(["app", "--lesson-proposals", "--lesson-recall"]) == nil,
        ProposalLaunch.recallMode(["app", "--lesson-recall-other"]) == nil else { exit(7) }
      do {
        guard let home = Bundle.main.object(forInfoDictionaryKey: "DisposableHome") as? String
        else { exit(2) }
        let contents = Bundle.main.bundleURL.appendingPathComponent("Contents")
        // Cocoa may display /private/var as /var. Keep checking the exact
        // directory, including its physical identity, after normalization.
        let visible = path.hasPrefix("/private/var/") ? String(path.dropFirst(8)) : path
        let target = try Folder(URL(fileURLWithPath: visible))
        guard ProposalLaunch.checkoutPath(target, expected: path) == path,
          ProposalLaunch.checkoutPath(target, expected: home) == nil else { exit(6) }
        let builds = args[1] == "enroll-confirm"
          ? ["grok": String(repeating: "d", count: 64)]
          : ["claude": String(repeating: "a", count: 64), "codex": String(repeating: "b", count: 64)]
        func request(_ expected: String?) async throws -> ProposalEnrollment {
          let channel = try LessonChannel(contents: contents, opening: true, enrollment: .proposals)
          return try await ProposalEnrollment.request(channel, home: home, checkout: path,
            builds: builds, setup: path, setupId: nil, action: expected == nil ? "status" : "apply",
            agents: expected == nil ? [] : Array(builds.keys), expected: expected, current: { true })
        }
        let initial = try await request(nil)
        guard initial.learning, initial.active.isEmpty else { exit(3) }
        let result = try await request(initial.token)
        guard result.state == "ready", result.token != initial.token,
          Set(result.active) == Set(builds.keys) else { exit(4) }
        // The signed disposable driver's approvalDirectory is isolated from
        // the installation. Terminal grants must not enable Desktop drafts.
        let selection = DesktopEnrollment.Target(checkout: path, home: home, checkoutId: result.setupId)
        if args[1] == "enroll" {
          var selected = Selection(checkout: target, saved: try Folder(URL(fileURLWithPath: home)))
          selected.checkoutID = result.setupId
          selected.revisionID = Bundle.main.object(forInfoDictionaryKey: "DisposableRevision") as? String
          let response = try await ConnectionDiagnostics.read(contents, selection: selected, current: { true })
          guard var rows = response["value"] as? [[String: String]],
            rows[0]["authority"] == "approved", rows[1]["authority"] == "approved",
            rows[0]["delivery"] == "unconfirmed", rows[3]["authority"] == "unknown"
          else { exit(10) }
          DesktopDraftClient.build.withLock { $0 = String(repeating: "c", count: 64) }
          let withBuild = try await ConnectionDiagnostics.read(contents, selection: selected, current: { true })
          guard withBuild["value"] as? [[String: String]] == rows else { exit(14) }
          rows[0]["text"] = "must not cross"
          let invalid = try JSONSerialization.data(withJSONObject: rows)
          guard (try? ConnectionDiagnostics.rows(invalid)) == nil else { exit(11) }
          var checks = 0
          do {
            _ = try await ConnectionDiagnostics.read(contents, selection: selected, current: {
              checks += 1
              return checks < 5
            })
            exit(12)
          } catch { guard checks == 5 else { exit(13) } }
          let empty = URL(fileURLWithPath: home).deletingLastPathComponent()
            .appendingPathComponent("missing-" + UUID().uuidString)
          let files = FileManager.default
          try files.createDirectory(at: empty, withIntermediateDirectories: false,
            attributes: [.posixPermissions: 0o700])
          let launchFailure = try await ConnectionDiagnostics.read(empty, selection: selected, current: { true })
          guard launchFailure["state"] as? String == "unavailable", launchFailure.count == 1 else { exit(16) }
          selected.saved = try Folder(empty)
          let missing = try await ConnectionDiagnostics.read(contents, selection: selected, current: { true })
          guard missing["state"] as? String == "unavailable", missing.count == 1,
            try files.contentsOfDirectory(atPath: empty.path).isEmpty else { exit(15) }
          try files.removeItem(at: empty)
        }
        let desktop = try LessonChannel(contents: contents, opening: true, enrollment: .desktop)
        let status = try await DesktopEnrollment.request(desktop, target: selection,
          build: String(repeating: "c", count: 64), previous: nil, change: nil, current: { true }, maySend: { true })
        guard status.state == .off, status.entries.isEmpty, status.capacity == .available,
          !status.clockBlocked, status.allows(.enable) else { exit(8) }
        exit(0)
      } catch { exit(5) }
    }
    if ["decline", "confirm"].contains(args[1]) {
      guard let prompt = GrokPrompt() else { exit(9) }
      let sender = ProposalExchange(
        agent: "grok", build: String(repeating: "d", count: 64), mode: .confirmation,
        stillRunning: { prompt.available() }, current: { true },
        preview: { fields in
          guard fields["checkout"] == path, fields["operation"] == "test" else { return false }
          // Outlast the socket receive timeout before the write reservation.
          Thread.sleep(forTimeInterval: 3.1)
          return args[1] == "confirm"
        })
      exit(ProposalLaunch.relay(sender, directory: path, prompt: prompt) ? 0 : 1)
    }
    let recall = args[1].hasPrefix("recall-")
    let route = recall ? String(args[1].dropFirst(7)) : (args[1] == "codex-slow" ? "codex" : args[1])
    guard ["claude", "codex", "grok", "claude-denied"].contains(route) else { exit(2) }
    let denied = route == "claude-denied"
    exit(ProposalLaunch.relay(ProposalClient(agent: denied ? "claude" : route,
      checkout: path, denyBegin: denied), recall: recall) ? 0 : 1)
  }
}
