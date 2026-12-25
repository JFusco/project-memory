import Darwin
import Foundation

enum ProposalConfirmationCheck {
  private enum Trial: CaseIterable {
    case noPreview, declined, freshAttempt, lostClient, reuseApproval, replayTicket
  }

  private static let build = String(repeating: "b", count: 64)
  private static let draft = [
    "checkout": "/Example/Project", "home": "/Example/Saved", "operation": "query",
    "symptom": "unexpected-value", "problem": "The query used the wrong calendar date.",
    "fix": "Compute local dates before grouping entries.",
    "check": "Five cases passed including the local midnight boundary.",
  ]

  static func check() {
    let flag = "--grok-lesson-confirmation"
    let launch = ["app", flag]
    guard ProposalLaunch.confirmationMode(launch),
      ProposalLaunch.recallMode(launch) == nil, !ProposalLaunch.desktopMode(launch),
      !ProposalLaunch.confirmationMode(["app"]), !ProposalLaunch.confirmationMode(["app", flag + "-other"])
    else { fatalError("Grok confirmation needs a distinct launch mode") }
    for other in ["--lesson-proposals", "--lesson-recall", "--desktop-drafts", "extra"] {
      guard !ProposalLaunch.confirmationMode(["app", other]),
        !ProposalLaunch.confirmationMode(launch + [other]),
        !ProposalLaunch.confirmationMode(["app", other, flag])
      else { fatalError("Ambiguous Grok launch mode") }
    }
    do { try promptLifetime() } catch { fatalError("Grok preview cancellation failed") }
    // Every trial, including the fresh attempt after a denial, owns a new connection.
    for trial in Trial.allCases {
      do { try exchange(trial) } catch { fatalError("Grok control exchange failed during \(trial)") }
    }
  }

  private static func promptLifetime() throws {
    guard let first = GrokPrompt(), let second = GrokPrompt(), first.available(), second.available()
    else { throw Refusal.invalid }
    let accepted = first.present {
      let overlap = second.present { fatalError("Presented two Grok previews") }
      return !overlap
    }
    guard accepted, second.present({ true }) else { throw Refusal.invalid }

    try first.writer.write(contentsOf: Data([1]))
    guard !first.available(), !first.available(),
      !first.present({ fatalError("Reopened a cancelled preview") })
    else { throw Refusal.invalid }

    var displayed = false
    let disconnected = second.present {
      displayed = true
      try? second.writer.close()
      return true
    }
    guard displayed, !disconnected, !second.available() else { throw Refusal.invalid }
  }

  private static func exchange(_ trial: Trial) throws {
    var pair = [Int32](repeating: -1, count: 2)
    guard socketpair(AF_UNIX, SOCK_STREAM, 0, &pair) == 0 else { throw Refusal.invalid }
    let native = FileHandle(fileDescriptor: pair[0], closeOnDealloc: true)
    let engine = FileHandle(fileDescriptor: pair[1], closeOnDealloc: true)
    defer { try? engine.close() }
    var timeout = timeval(tv_sec: 8, tv_usec: 0)
    for fd in pair {
      guard fcntl(fd, F_SETNOSIGPIPE, 1) == 0,
        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &timeout, socklen_t(MemoryLayout<timeval>.size)) == 0
      else { throw Refusal.invalid }
    }
    var revised = draft
    revised["check"] = "Six cases passed after adding a second time zone."
    let expected = trial == .freshAttempt ? revised : draft
    let finished = DispatchSemaphore(value: 0)
    DispatchQueue.global().async {
      defer { try? native.close() }
      var seen = 0
      var present = true
      let sender = ProposalExchange(
        agent: "grok", build: build, mode: .confirmation, stillRunning: { present }, current: { present },
        preview: { values in
          seen += 1
          guard values == expected else { fatalError("Preview changed") }
          if trial == .declined { return false }
          if trial == .lostClient { present = false }
          if trial == .replayTicket {
            // Time spent deciding must not consume the 2.5-second write reservation.
            let start = ContinuousClock.now
            Thread.sleep(forTimeInterval: 2.75)
            guard start.duration(to: .now) > .milliseconds(2500) else { fatalError("Short preview") }
          }
          return true
        })
      guard sender.serve(native), seen == (trial == .noPreview ? 0 : 1)
      else { fatalError("Wrong number of previews or unclean shutdown") }
      finished.signal()
    }

    func ask(_ phase: String, _ fields: [String: String] = [:]) throws -> [String: String] {
      let nonce = UUID().uuidString
      var request = fields
      request["phase"] = phase
      request["nonce"] = nonce
      var bytes = try JSONSerialization.data(withJSONObject: request)
      bytes.append(10)
      try engine.write(contentsOf: bytes)
      var data = Data()
      while true {
        guard let byte = try engine.read(upToCount: 1)?.first, data.count < 512 else { throw Refusal.invalid }
        if byte == 10 { break }
        data.append(byte)
      }
      guard var reply = try JSONSerialization.jsonObject(with: data) as? [String: String],
        reply.removeValue(forKey: "nonce") == nonce else { throw Refusal.invalid }
      return reply
    }

    // Exact replies also rule out returning any preview fields or claiming recall.
    let denied = ["denied": "true"]
    guard try ask("join") == ["agent": "grok", "build": build, "mode": "grok-confirm"]
    else { throw Refusal.invalid }
    switch trial {
    case .noPreview:
      break
    case .declined, .lostClient:
      guard try ask("confirm", draft) == denied else { throw Refusal.invalid }
    case .freshAttempt, .reuseApproval, .replayTicket:
      guard try ask("confirm", expected) == ["confirmed": "yes"]
      else { throw Refusal.invalid }
      let begin = try ask("begin")
      guard begin.count == 1, let ticket = begin["ticket"], UUID(uuidString: ticket) != nil
      else { throw Refusal.invalid }
      // Attempt to get a second ticket before using the first one.
      if trial != .reuseApproval {
        guard try ask("reserve", begin).isEmpty, try ask("live").isEmpty else { throw Refusal.invalid }
      }
      if trial == .replayTicket {
        guard try ask("reserve", begin) == denied else { throw Refusal.invalid }
      }
    }
    guard try ask("begin") == denied, shutdown(engine.fileDescriptor, SHUT_WR) == 0,
      finished.wait(timeout: .now() + 2) == .success else { throw Refusal.invalid }
  }
}
