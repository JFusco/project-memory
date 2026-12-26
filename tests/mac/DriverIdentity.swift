import CryptoKit
import Darwin
import Foundation

extension Smoke {
  static func approvedInputs() -> Bool {
    guard args.count == 9, ["regular", "remembered", "connections", "grok-preview", "timeout", "verified", "compared", "denied",
      "unassigned", "unassigned-save", "unassigned-confirm"].contains(args[8]),
      let seal = Bundle.main.object(forInfoDictionaryKey: "DisposableLessonRoots") as? String
    else { return false }
    let ids = seal.components(separatedBy: ",")
    guard ids.count == 6 else { return false }
    for (key, index) in [1, 2, 3, 4, 5, 7].enumerated() {
      guard let raw = realpath(args[index], nil) else { return false }
      defer { free(raw) }
      var file = stat()
      guard let path = String(validatingCString: raw), path == args[index],
        lstat(path, &file) == 0, file.st_mode & S_IFMT == S_IFDIR,
        file.st_uid == geteuid() else { return false }
      let tag = "\(path)\n\(file.st_dev)\n\(file.st_ino)"
      let hash = SHA256.hash(data: Data(tag.utf8)).map { String(format: "%02x", $0) }.joined()
      guard hash == ids[key] else { return false }
    }
    return true
  }
}
