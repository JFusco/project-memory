import Darwin
import Foundation
import Security

enum InstallationError: Error { case refused, recoveryRequired }

struct FileIdentity: Equatable {
  let device: dev_t
  let inode: ino_t
  let owner: uid_t

  static func inspect(
    _ url: URL, mode: mode_t = S_IFDIR, owned: Bool = true,
    privateMode: Bool = false
  ) throws -> Self? {
    var value = stat()
    guard lstat(url.path, &value) == 0 else {
      if errno == ENOENT { return nil }
      throw InstallationError.refused
    }
    guard value.st_mode & S_IFMT == mode, !owned || value.st_uid == getuid(),
      !privateMode || value.st_mode & 0o077 == 0,
      mode != S_IFREG || value.st_nlink == 1
    else { throw InstallationError.refused }
    return Self(device: value.st_dev, inode: value.st_ino, owner: value.st_uid)
  }

  static func directory(_ url: URL, owned: Bool = true, privateMode: Bool = false) throws -> Self {
    guard let id = try inspect(url, owned: owned, privateMode: privateMode) else {
      throw InstallationError.refused
    }
    var parent = url
    while parent.path != "/" {
      guard try inspect(parent, owned: false) != nil else { throw InstallationError.refused }
      parent.deleteLastPathComponent()
    }
    return id
  }
}

let dashboardID = "local.projectmemory.dashboard"
let dashboardName = "Project Memory.app"

func verifiedHash(_ url: URL) throws -> String {
  let identity = try FileIdentity.directory(url)
  var code: SecStaticCode?
  var info: CFDictionary?
  let flags = SecCSFlags(
    rawValue: kSecCSStrictValidate | kSecCSCheckNestedCode | kSecCSCheckAllArchitectures)
  guard SecStaticCodeCreateWithPath(url as CFURL, [], &code) == errSecSuccess, let code,
    SecStaticCodeCheckValidity(code, flags, nil) == errSecSuccess,
    SecCodeCopySigningInformation(code, SecCSFlags(rawValue: kSecCSSigningInformation), &info)
      == errSecSuccess,
    let fields = info as? [String: Any],
    fields[kSecCodeInfoIdentifier as String] as? String == dashboardID,
    let hash = fields[kSecCodeInfoUnique as String] as? Data, hash.count == 20,
    try FileIdentity.directory(url) == identity
  else { throw InstallationError.refused }
  return hash.map { String(format: "%02x", $0) }.joined()
}

struct Receipt: Equatable, Codable {
  let destination: String
  let identifier: String
  let owner: uid_t
  let cdhash: String

  init(_ destination: URL, _ hash: String) {
    self.destination = destination.path
    identifier = dashboardID
    owner = getuid()
    cdhash = hash
  }

  static func read(_ url: URL) throws -> Receipt? {
    guard let id = try FileIdentity.inspect(url, mode: S_IFREG, privateMode: true) else {
      return nil
    }
    let receipt = try JSONDecoder().decode(Self.self, from: Data(contentsOf: url))
    guard try FileIdentity.inspect(url, mode: S_IFREG, privateMode: true) == id else {
      throw InstallationError.refused
    }
    return receipt
  }

  func save(_ url: URL) throws {
    try JSONEncoder().encode(self).write(to: url, options: .atomic)
  }
}
