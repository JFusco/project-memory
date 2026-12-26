import Darwin
import Foundation

// Store only locations and identity pins. No counts, lesson data, revision,
// decision credentials or client grants survive the window.
struct LessonPair: Codable, Equatable {
  let checkout, source: String
  let checkoutId, storeId, destinationId: String

  static func identifier(_ value: String) -> Bool {
    value.utf8.count == 64 && value.utf8.allSatisfy { (48...57).contains($0) || (97...102).contains($0) }
  }

  var valid: Bool {
    [checkout, source].allSatisfy {
      $0.hasPrefix("/") && $0.utf8.count < 4096 && !$0.utf8.contains(0)
    } && [checkoutId, storeId, destinationId].allSatisfy(Self.identifier)
  }

  func matches(_ selection: Selection) -> Bool {
    selection.checkout?.physicalPath == checkout && selection.saved?.physicalPath == source
  }

  func labels(_ selection: Selection) -> Object {
    ["selected": matches(selection), "name": URL(fileURLWithPath: checkout, isDirectory: true).lastPathComponent,
     "folder": URL(fileURLWithPath: source, isDirectory: true).lastPathComponent]
  }
}

// Separate from capture storage, the installer receipt and the client roster.
// Serialize read/modify/write across windows and never recreate a broken list.
struct LessonPairs {
  let directory: URL
  private let name = "lesson-pairs-v1.json"
  private let limit = 1_048_576

  init(home: String) {
    directory = URL(fileURLWithPath: home, isDirectory: true)
      .appendingPathComponent("Library/Application Support", isDirectory: true)
      .appendingPathComponent(dashboardID, isDirectory: true)
  }

  func read() throws -> [LessonPair] { try access(nil) }

  func edit(_ update: @escaping (inout [LessonPair]) throws -> Void) throws {
    _ = try access(update)
  }

  private func access(_ update: ((inout [LessonPair]) throws -> Void)?) throws -> [LessonPair] {
    if try FileIdentity.inspect(directory) == nil {
      guard update != nil else { return [] }
      _ = try FileIdentity.directory(directory.deletingLastPathComponent())
      guard mkdir(directory.path, 0o700) == 0 || errno == EEXIST else { throw Refusal.invalid }
    }
    let identity = try FileIdentity.directory(directory, privateMode: true)
    guard !Selection.nonlocalDirectory(directory) else { throw Refusal.invalid }
    let fd = open(directory.path, O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC)
    guard fd >= 0 else { throw Refusal.invalid }
    defer { close(fd) }
    var info = stat()
    guard fstat(fd, &info) == 0, info.st_dev == identity.device, info.st_ino == identity.inode,
      flock(fd, LOCK_EX | LOCK_NB) == 0 else { throw Refusal.invalid }
    var pairs = try load(fd)
    guard let update else { return pairs }
    try update(&pairs)
    guard pairs.allSatisfy({ $0.valid }),
      Set(pairs.map(\.destinationId)).count == pairs.count,
      try FileIdentity.directory(directory, privateMode: true) == identity
    else { throw Refusal.invalid }
    let bytes = try JSONEncoder().encode(pairs)
    guard bytes.count <= limit else { throw Refusal.invalid }
    let temp = UUID().uuidString
    let output = openat(fd, temp, O_CREAT | O_EXCL | O_WRONLY | O_CLOEXEC, 0o600)
    guard output >= 0 else { throw Refusal.invalid }
    defer { unlinkat(fd, temp, 0) }
    let file = FileHandle(fileDescriptor: output, closeOnDealloc: true)
    try file.write(contentsOf: bytes)
    try file.synchronize()
    try file.close()
    guard renameat(fd, temp, fd, name) == 0 else { throw Refusal.invalid }
    return pairs
  }

  private func load(_ fd: Int32) throws -> [LessonPair] {
    let input = openat(fd, name, O_RDONLY | O_NOFOLLOW | O_NONBLOCK | O_CLOEXEC)
    guard input >= 0 else {
      if errno == ENOENT { return [] }
      throw Refusal.invalid
    }
    defer { close(input) }
    var info = stat()
    guard fstat(input, &info) == 0, info.st_mode & S_IFMT == S_IFREG,
      info.st_nlink == 1, info.st_uid == getuid(), info.st_mode & 0o077 == 0,
      info.st_size > 0, info.st_size <= limit,
      let bytes = try FileHandle(fileDescriptor: input, closeOnDealloc: false).read(upToCount: limit + 1),
      bytes.count == info.st_size else { throw Refusal.invalid }
    let pairs = try JSONDecoder().decode([LessonPair].self, from: bytes)
    guard pairs.allSatisfy({ $0.valid }), Set(pairs.map(\.destinationId)).count == pairs.count
    else { throw Refusal.invalid }
    return pairs
  }
}
