import CryptoKit
import Darwin
import Foundation
import Security

// Rules are fixed by the native catalogue. Never build a requirement from a
// client-supplied label. The version in a Grok identifier is validated first.
struct ProposalImage: Equatable, Sendable {
  let path: String
  let identifier: String
  let team: String?

  static func resolve(_ path: String) -> String? {
    guard path.hasPrefix("/"), let physical = realpath(path, nil) else { return nil }
    defer { free(physical) }
    return String(validatingCString: physical)
  }

  func requirement(hash: String? = nil) -> SecRequirement? {
    let issuer =
      team.map { "anchor apple generic and certificate leaf[subject.OU] = \"\($0)\"" }
      ?? "anchor apple"
    let pin = hash.map { " and cdhash H\"\($0)\"" } ?? ""
    let text = "\(issuer) and identifier \"\(identifier)\"\(pin)"
    var rule: SecRequirement?
    guard SecRequirementCreateWithString(text as CFString, [], &rule) == errSecSuccess else {
      return nil
    }
    return rule
  }

  func stamp() -> [String]? {
    Self.executableStamp(path, allowOwner: team != nil)
  }

  static func executableStamp(_ path: String, allowOwner: Bool) -> [String]? {
    guard Self.resolve(path)?.utf8.elementsEqual(path.utf8) == true else { return nil }
    let fd = open(path, O_RDONLY | O_CLOEXEC | O_NONBLOCK | O_NOFOLLOW_ANY)
    guard fd >= 0 else { return nil }
    defer { close(fd) }
    var file = stat()
    var volume = statfs()
    guard fstat(fd, &file) == 0, fstatfs(fd, &volume) == 0,
      volume.f_flags & UInt32(MNT_LOCAL) != 0, file.st_mode & S_IFMT == S_IFREG,
      file.st_nlink == 1, file.st_size > 0, file.st_mode & 0o111 != 0,
      file.st_mode & 0o022 == 0, file.st_uid == 0 || (allowOwner && file.st_uid == getuid())
    else { return nil }
    return [
      String(file.st_dev), String(file.st_ino), String(file.st_size),
      String(file.st_birthtimespec.tv_sec), String(file.st_birthtimespec.tv_nsec),
      String(file.st_ctimespec.tv_sec), String(file.st_ctimespec.tv_nsec),
    ]
  }

  func signed() -> ProposalSeal? {
    var code: SecStaticCode?
    var dictionary: CFDictionary?
    let flags = SecCSFlags(
      rawValue: kSecCSStrictValidate | kSecCSCheckAllArchitectures
        | kSecCSRestrictSymlinks
    ).union(.noNetworkAccess)
    guard let before = stamp(), let rule = requirement(),
      SecStaticCodeCreateWithPath(URL(fileURLWithPath: path) as CFURL, [], &code) == errSecSuccess,
      let code, SecStaticCodeCheckValidity(code, flags, rule) == errSecSuccess,
      SecCodeCopySigningInformation(
        code, SecCSFlags(rawValue: kSecCSSigningInformation), &dictionary)
        == errSecSuccess, let info = dictionary as? [String: Any],
      info[kSecCodeInfoIdentifier as String] as? String == identifier,
      let main = info[kSecCodeInfoMainExecutable as String] as? URL, main.isFileURL,
      main.path.utf8.elementsEqual(path.utf8),
      let hash = info[kSecCodeInfoUnique as String] as? Data, hash.count == 20,
      stamp() == before
    else { return nil }
    return ProposalSeal(image: self, stamp: before, hash: hex(hash))
  }
}

struct ProposalSeal: Equatable, Sendable {
  let image: ProposalImage
  let stamp: [String]
  let hash: String

  func running(_ process: ProposalProcess) -> Bool {
    var code: SecCode?
    let attributes = [kSecGuestAttributePid as String: NSNumber(value: process.pid)] as CFDictionary
    guard process.path.utf8.elementsEqual(image.path.utf8),
      let pin = image.requirement(hash: hash),
      SecCodeCopyGuestWithAttributes(nil, attributes, [], &code) == errSecSuccess, let code,
      SecCodeCheckValidity(code, [.noNetworkAccess], pin) == errSecSuccess
    else { return false }
    return image.stamp() == stamp && process.current()
  }

  // Include both the signed image and the physical installation. Replacing the
  // executable with a different copy of the same signed build needs fresh consent.
  static func build(_ agent: String, _ images: [Self], resources: [String] = []) -> String {
    let fields = images.flatMap {
      [$0.image.path, $0.image.team ?? "apple", $0.image.identifier, $0.hash] + $0.stamp
    }
    let bytes = (["proposal-client-1", agent] + fields + resources).joined(separator: "\u{0}")
    return hex(SHA256.hash(data: Data(bytes.utf8)))
  }
}

private func hex(_ bytes: some Sequence<UInt8>) -> String {
  bytes.map { String(format: "%02x", $0) }.joined()
}
