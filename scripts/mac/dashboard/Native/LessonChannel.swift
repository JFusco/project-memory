import Darwin
import Foundation

// The same authenticated socket carries requests and replies.
// Keep the engine input alive until the decision completes or is cancelled.
final class LessonChannel: @unchecked Sendable {
  private let lock = NSLock()
  private var writer: FileHandle?
  private let process = Process()
  private let output: FileHandle
  private let end: TimeInterval
  private var stop: TimeInterval?
  private let interactive: Bool

  enum Enrollment: String {
    case proposals = "lesson-enrollment"
    case desktop = "desktop-enrollment"
    case diagnostics = "connection-diagnostics"
  }

  init(contents: URL, opening: Bool, enrollment: Enrollment? = nil) throws {
    guard enrollment == nil || opening == (enrollment != .diagnostics) else { throw Refusal.invalid }
    end = ProcessInfo.processInfo.systemUptime + (opening ? 660 : 60)
    interactive = opening
    var pair = [Int32](repeating: -1, count: 2)
    guard socketpair(AF_UNIX, SOCK_STREAM, 0, &pair) == 0 else { throw Refusal.invalid }
    let input = FileHandle(fileDescriptor: pair[0], closeOnDealloc: true)
    let sink = FileHandle(fileDescriptor: pair[1], closeOnDealloc: true)
    defer { try? input.close() }
    let source = fcntl(pair[1], F_DUPFD_CLOEXEC, 3)
    guard source >= 0 else { throw Refusal.invalid }
    output = FileHandle(fileDescriptor: source, closeOnDealloc: true)
    guard fcntl(pair[1], F_SETFD, FD_CLOEXEC) == 0,
      fcntl(pair[1], F_SETNOSIGPIPE, 1) == 0,
      fcntl(pair[1], F_SETFL, O_NONBLOCK) == 0,
      fcntl(source, F_SETFL, O_NONBLOCK) == 0
    else { throw Refusal.invalid }
    process.executableURL = contents.appendingPathComponent("Helpers/node")
    process.arguments = [
      "--disable-sigusr1", "--disable-warning=ExperimentalWarning",
      contents.appendingPathComponent("Resources/engine/server/cli.ts").path,
      enrollment?.rawValue ?? "lesson-review",
    ]
    process.currentDirectoryURL = URL(fileURLWithPath: "/")
    process.environment = ["PATH": "/usr/bin:/bin", "HOME": NSHomeDirectory()]
    process.standardInput = input
    process.standardOutput = FileHandle.nullDevice
    process.standardError = FileHandle.nullDevice
    try process.run()
    writer = sink
  }

  func cancel() {
    lock.withLock {
      guard let writer else { return }
      stop = min(end, ProcessInfo.processInfo.systemUptime + (interactive ? 60 : 0))
      _ = shutdown(writer.fileDescriptor, SHUT_WR)
      try? writer.close()
      self.writer = nil
      // Never signal a writer, even after a timeout. Its final transaction
      // may have begun before this process lost the acknowledgement.
      if !interactive && process.isRunning { _ = kill(process.processIdentifier, SIGKILL) }
    }
  }

  private var current: Bool {
    ProcessInfo.processInfo.systemUptime < lock.withLock { stop ?? end }
  }

  @MainActor func begin(_ request: Object, current: () -> Bool) async -> Bool {
    guard let hello = await receive(), current(),
      let greeting = try? JSONSerialization.jsonObject(with: hello) as? Object, greeting.count == 2,
      integer(greeting["version"]) == 1, let challenge = greeting["challenge"] as? String,
      UUID(uuidString: challenge) != nil else { return false }
    do {
      let answer: Object = ["version": 1, "challenge": challenge, "request": request]
      try await send(JSONSerialization.data(withJSONObject: answer))
      return current()
    } catch { return false }
  }

  func send(_ frame: Data) async throws {
    try await Task.detached(priority: .userInitiated) { try self.write(frame) }.value
  }

  private func write(_ frame: Data) throws {
    guard frame.count <= 65536, current else { throw Refusal.invalid }
    var data = frame
    data.append(10)
    var offset = 0
    let until = min(end, ProcessInfo.processInfo.systemUptime + 5)
    while offset < data.count {
      guard ProcessInfo.processInfo.systemUptime < until else { throw Refusal.invalid }
      let count = try lock.withLock {
        guard let writer else { throw Refusal.invalid }
        let sent = data.withUnsafeBytes {
          Darwin.write(writer.fileDescriptor, $0.baseAddress!.advanced(by: offset), $0.count - offset)
        }
        if sent < 0 && (errno == EINTR || errno == EAGAIN) { return 0 }
        guard sent > 0 else { throw Refusal.invalid }
        return sent
      }
      if count == 0 { usleep(2000) }
      offset += count
    }
  }

  func receive() async -> Data? {
    await Task.detached(priority: .userInitiated) { self.readFrame() }.value
  }

  private func readFrame() -> Data? {
    var result = Data()
    var bytes = [UInt8](repeating: 0, count: 16384)
    var fd = pollfd(fd: output.fileDescriptor, events: Int16(POLLIN), revents: 0)
    let limit = interactive ? 65537 : 1_048_576
    while current {
      let ready = poll(&fd, 1, 30)
      if ready == 0 || (ready < 0 && errno == EINTR) { continue }
      guard ready > 0 else { return nil }
      let n = Darwin.read(fd.fd, &bytes, bytes.count)
      if n < 0 && (errno == EINTR || errno == EAGAIN) { continue }
      guard n > 0, result.count + n <= limit else { return nil }
      let chunk = bytes.prefix(n)
      if let lf = chunk.firstIndex(of: 10) {
        guard lf == n - 1 else { return nil }
        result.append(contentsOf: chunk[..<lf])
        return result
      }
      result.append(contentsOf: chunk)
    }
    return nil
  }

  func finished() async -> Bool {
    await Task.detached(priority: .userInitiated) {
      while self.current && self.process.isRunning {
        try? await Task.sleep(for: .milliseconds(20))
      }
      guard self.current, !self.process.isRunning, self.process.terminationStatus == 0 else {
        return false
      }
      var byte: UInt8 = 0
      return Darwin.read(self.output.fileDescriptor, &byte, 1) == 0
    }.value
  }
}
