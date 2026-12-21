import Foundation

typealias Object = [String: Any]
enum Refusal: Error { case invalid }

struct Folder {
  let path: String
  let name: String
  private let identity: [UInt64]

  init(_ url: URL) throws {
    let resolved = url.standardizedFileURL.resolvingSymlinksInPath()
    path = resolved.path
    name = resolved.lastPathComponent
    identity = try Self.identify(path)
  }

  private static func identify(_ path: String) throws -> [UInt64] {
    var value = stat()
    guard lstat(path, &value) == 0, value.st_mode & S_IFMT == S_IFDIR else { throw Refusal.invalid }
    return [
      UInt64(bitPattern: Int64(value.st_dev)), value.st_ino,
      UInt64(bitPattern: Int64(value.st_birthtimespec.tv_sec)),
      UInt64(value.st_birthtimespec.tv_nsec),
    ]
  }

  var current: Bool {
    URL(fileURLWithPath: path).resolvingSymlinksInPath().path == path
      && (try? Self.identify(path)) == identity
  }
}

struct Selection {
  var checkout: Folder?
  var saved: Folder?
  var activity: Folder?
  var useDefault = false
  var checkoutID: String?
  var revisionID: String?
  var entries: [Object]?
  var stamps = [String: String]()

  var labels: Object {
    [
      "project": checkout?.name ?? "", "saved": saved?.name ?? "",
      "activity": useDefault ? "Default folder" : activity?.name ?? "",
      "same": saved != nil && saved?.path == activity?.path,
    ]
  }

  mutating func resetDetails() {
    entries = nil
    stamps.removeAll()
  }

  mutating func select(_ action: String, folder: Folder? = nil) throws {
    resetDetails()
    switch action {
    case "close": self = Selection()
    case "refresh": revisionID = nil
    case "project": self = Selection(checkout: folder)
    case "saved" where checkout != nil: saved = folder
    case "activity" where checkout != nil:
      activity = folder
      useDefault = false
    case "default" where checkout != nil:
      activity = nil
      useDefault = true
    case "same" where saved != nil:
      activity = saved
      useDefault = false
    default: throw Refusal.invalid
    }
  }

  func source(_ key: String) -> String? {
    if key == "activity" && useDefault { return "default" }
    let folder = key == "saved" ? saved : activity
    return folder?.current == true ? folder?.path : nil
  }

  mutating func bind(_ data: Object, key: String) -> Bool {
    guard let id = data["checkoutId"] as? String, let revision = data["revisionId"] as? String,
      let stamp = data["stamp"] as? String,
      checkoutID == nil || checkoutID == id,
      revisionID == nil || revisionID == revision,
      stamps[key] == nil || stamps[key] == stamp
    else { return false }
    checkoutID = id
    revisionID = revision
    stamps[key] = stamp
    return true
  }
}
