import Darwin
import Foundation

extension CodexDesktopFixture {
  func checkExchange() throws {
    for failAt in [0, 2, 3] {
      try reservation(failAt: failAt)
    }
  }

  // Exercise the real anonymous socket with a disposable sender. Change its
  // authentication result at begin or reserve without altering kernel facts.
  private func reservation(failAt: Int) throws {
    var pair = [Int32](repeating: -1, count: 2)
    guard socketpair(AF_UNIX, SOCK_STREAM, 0, &pair) == 0 else { throw Refusal.invalid }
    let native = FileHandle(fileDescriptor: pair[0], closeOnDealloc: true)
    let engine = FileHandle(fileDescriptor: pair[1], closeOnDealloc: true)
    defer { try? engine.close() }
    var timeout = timeval(tv_sec: 2, tv_usec: 0)
    for fd in pair {
      guard fcntl(fd, F_SETNOSIGPIPE, 1) == 0,
        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &timeout, socklen_t(MemoryLayout<timeval>.size)) == 0
      else { throw Refusal.invalid }
    }
    let build = String(repeating: "c", count: 64)
    let finished = DispatchSemaphore(value: 0)
    DispatchQueue.global().async {
      defer { try? native.close() }
      var check = 0
      let sender = ProposalExchange(
        agent: "codex-desktop", build: build, mode: .desktop, stillRunning: { true },
        current: {
          check += 1
          return check != failAt
        })
      if sender.serve(native) { finished.signal() }
    }
    func ask(_ phase: String, ticket: String? = nil) throws -> [String: String] {
      let nonce = UUID().uuidString
      var request = ["phase": phase, "nonce": nonce]
      request["ticket"] = ticket
      var bytes = try JSONSerialization.data(withJSONObject: request)
      bytes.append(10)
      try engine.write(contentsOf: bytes)
      var data = Data()
      while true {
        guard let byte = try engine.read(upToCount: 1)?.first, data.count < 512
        else { throw Refusal.invalid }
        if byte == 10 { break }
        data.append(byte)
      }
      guard var reply = try JSONSerialization.jsonObject(with: data) as? [String: String],
        reply.removeValue(forKey: "nonce") == nonce else { throw Refusal.invalid }
      return reply
    }
    let denied = ["denied": "true"]
    guard try ask("join") == ["agent": "codex-desktop", "build": build, "mode": "desktop"]
    else { throw Refusal.invalid }
    let begin = try ask("begin")
    if failAt == 2 {
      guard begin == denied else { throw Refusal.invalid }
    } else {
      guard let ticket = begin["ticket"], UUID(uuidString: ticket) != nil, begin.count == 1,
        try ask("reserve", ticket: ticket) == (failAt == 3 ? denied : [:])
      else { throw Refusal.invalid }
      if failAt == 0 {
        guard try ask("live").isEmpty, try ask("reserve", ticket: ticket) == denied
        else { throw Refusal.invalid }
      }
    }
    guard try ask("live") == denied, try ask("begin") == denied,
      shutdown(engine.fileDescriptor, SHUT_WR) == 0,
      finished.wait(timeout: .now() + 2) == .success else { throw Refusal.invalid }
  }
}
