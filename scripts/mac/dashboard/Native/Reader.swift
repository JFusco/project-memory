import Darwin
import Foundation

// Each read owns a child and three private pipes. Never wait for I/O on the main thread.
final class Reader: @unchecked Sendable {
  private let lock = NSLock()
  private var cancelled = false
  private let child = Process()
  private let deadline: TimeInterval

  init(contents: URL, deadline: TimeInterval = 60, home: String = NSHomeDirectory()) {
    self.deadline = deadline
    child.executableURL = contents.appendingPathComponent("Helpers/node")
    child.arguments = [
      "--disable-warning=ExperimentalWarning",
      contents.appendingPathComponent("Resources/engine/server/cli.ts").path, "dashboard",
    ]
    child.currentDirectoryURL = URL(fileURLWithPath: "/")
    child.environment = ["PATH": "/usr/bin:/bin", "HOME": home]
  }

  func cancel() {
    lock.withLock {
      cancelled = true
      if child.isRunning { _ = kill(child.processIdentifier, SIGKILL) }
    }
  }
  private var stopped: Bool { lock.withLock { cancelled } }

  func read(_ request: Data) async -> Data? {
    await Task.detached(priority: .userInitiated) { self.exchange(request) }.value
  }

  private func exchange(_ request: Data) -> Data? {
    guard request.count <= 65536, !stopped else { return nil }
    let end = ProcessInfo.processInfo.systemUptime + deadline
    let input = Pipe()
    let output = Pipe()
    let errors = Pipe()
    child.standardInput = input
    child.standardOutput = output
    child.standardError = errors
    let handles = [
      input.fileHandleForWriting, output.fileHandleForReading, errors.fileHandleForReading,
    ]
    defer { for handle in handles { try? handle.close() } }
    var fds = handles.enumerated().map { i, h in
      pollfd(fd: h.fileDescriptor, events: Int16(i == 0 ? POLLOUT : POLLIN), revents: 0)
    }
    guard fcntl(fds[0].fd, F_SETNOSIGPIPE, 1) == 0,
      fds.allSatisfy({ fcntl($0.fd, F_SETFL, O_NONBLOCK) == 0 })
    else { return nil }
    do {
      try lock.withLock {
        guard !cancelled else { throw CancellationError() }
        try child.run()
      }
    } catch { return nil }
    defer {
      cancel()
      child.waitUntilExit()
    }
    var sent = 0
    var received = Data()
    var discarded = 0
    var bytes = [UInt8](repeating: 0, count: 16384)
    while !stopped && ProcessInfo.processInfo.systemUptime < end {
      if fds.allSatisfy({ $0.fd < 0 }) && !child.isRunning {
        return child.terminationStatus == 0 && sent == request.count ? received : nil
      }
      if poll(&fds, 3, 25) < 0 {
        if errno == EINTR { continue }
        return nil
      }
      for i in fds.indices where fds[i].revents != 0 {
        if i == 0 {
          let n = request.withUnsafeBytes { ptr in
            Darwin.write(fds[0].fd, ptr.baseAddress!.advanced(by: sent), request.count - sent)
          }
          if n < 0 && (errno == EINTR || errno == EAGAIN) { continue }
          guard n > 0 else { return nil }
          sent += n
          if sent < request.count { continue }
        } else {
          let left = i == 1 ? 1_048_576 - received.count : 65536 - discarded
          let n = Darwin.read(fds[i].fd, &bytes, min(left + 1, bytes.count))
          if n < 0 && (errno == EINTR || errno == EAGAIN) { continue }
          guard n >= 0, n <= left else { return nil }
          if n > 0 {
            if i == 1 { received.append(contentsOf: bytes.prefix(n)) } else { discarded += n }
            continue
          }
        }
        try? handles[i].close()
        fds[i].fd = -1
      }
    }
    return nil
  }
}
