import Darwin
import Foundation

// A private, one-way cancellation line. No input can grant authority. Keep
// cancellation sticky on this connection, including when the worker exits.
final class GrokPrompt {
  private let reader: FileHandle
  let writer: FileHandle

  init?() {
    var ends: [Int32] = [-1, -1]
    guard pipe(&ends) == 0 else { return nil }
    reader = FileHandle(fileDescriptor: ends[0], closeOnDealloc: true)
    defer { close(ends[1]) }
    let out = fcntl(ends[1], F_DUPFD_CLOEXEC, 5)
    guard out >= 5 else { return nil }
    writer = FileHandle(fileDescriptor: out, closeOnDealloc: true)
  }

  func available() -> Bool {
    var watch = pollfd(fd: reader.fileDescriptor, events: Int16(POLLIN), revents: 0)
    return poll(&watch, 1, 0) == 0
  }

  // A fixed per-user lock excludes concurrent previews across all projects.
  // Never queue a second dialog or use the caller's temporary directory.
  func present(_ action: () -> Bool) -> Bool {
    var path = [CChar](repeating: 0, count: Int(PATH_MAX))
    let size = confstr(_CS_DARWIN_USER_TEMP_DIR, &path, path.count)
    guard size > 1, size <= path.count, let root = String(validatingCString: path),
      root.hasPrefix("/"), available() else { return false }
    let url = URL(fileURLWithPath: root, isDirectory: true).appendingPathComponent("local.projectmemory.grok.lock")
    let fd = open(url.path, O_CREAT | O_RDWR | O_NOFOLLOW | O_CLOEXEC | O_NONBLOCK, 0o600)
    guard fd >= 0 else { return false }
    defer { close(fd) }
    var st = stat()
    guard fstat(fd, &st) == 0, st.st_uid == getuid(), st.st_nlink == 1,
      st.st_mode & S_IFMT == S_IFREG, st.st_mode & 0o077 == 0,
      flock(fd, LOCK_EX | LOCK_NB) == 0, available() else { return false }
    return action() && available()
  }
}
