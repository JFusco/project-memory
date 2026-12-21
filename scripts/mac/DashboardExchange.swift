import Darwin
import Foundation

// The staged directory and the destination have the same parent volume.
// No copy or separate remove-and-move fallback is safe on exchange failure.
struct DashboardExchange {
  let destination: URL
  let staged: URL
  let receipt: URL
  var verify: (URL) throws -> String = verifiedHash
  var save: (Receipt, URL) throws -> Void = { try $0.save($1) }
  var move: (URL, URL, UInt32) throws -> Void = exchange

  static func exchange(_ from: URL, _ to: URL, _ flags: UInt32) throws {
    guard renamex_np(from.path, to.path, flags | UInt32(RENAME_NOFOLLOW_ANY)) == 0 else {
      throw InstallationError.refused
    }
  }

  func install(_ expected: String) throws {
    let parent = destination.deletingLastPathComponent()
    let stage = staged.deletingLastPathComponent()
    let support = receipt.deletingLastPathComponent()
    let parentID = try FileIdentity.directory(parent, owned: false)
    let stageID = try FileIdentity.directory(stage, privateMode: true)
    let supportID = try FileIdentity.directory(support, privateMode: true)
    let incoming = try FileIdentity.directory(staged)
    let previous = try FileIdentity.inspect(destination)
    let before = try Receipt.read(receipt)
    let next = Receipt(destination, expected)

    func unchangedParents() throws -> Bool {
      try FileIdentity.directory(parent, owned: false) == parentID
        && FileIdentity.directory(stage, privateMode: true) == stageID
        && FileIdentity.directory(support, privateMode: true) == supportID
    }
    func consistent(_ installed: Bool) throws -> Bool {
      try unchangedParents()
        && FileIdentity.inspect(destination) == (installed ? incoming : previous)
        && FileIdentity.inspect(staged) == (installed ? previous : incoming)
    }
    func checkPrevious(_ at: URL) throws {
      if previous != nil {
        guard let before, try Receipt(destination, verify(at)) == before else {
          throw InstallationError.refused
        }
      } else if before != nil {
        throw InstallationError.refused
      }
    }
    try checkPrevious(destination)
    guard try verify(staged) == expected, try Receipt.read(receipt) == before,
      try consistent(false)
    else { throw InstallationError.refused }
    let flags = previous == nil ? UInt32(RENAME_EXCL) : UInt32(RENAME_SWAP)
    try move(staged, destination, flags)
    do {
      guard try consistent(true), try verify(destination) == expected else {
        throw InstallationError.refused
      }
      try checkPrevious(staged)
      guard try Receipt.read(receipt) == before, try consistent(true) else {
        throw InstallationError.refused
      }
      try save(next, receipt)
    } catch {
      // Never move an unrecognized directory back over the destination.
      do {
        guard try consistent(true), try Receipt.read(receipt) == before else {
          throw InstallationError.recoveryRequired
        }
        try move(destination, staged, flags)
        guard try consistent(false) else { throw InstallationError.recoveryRequired }
        try checkPrevious(destination)
      } catch { throw InstallationError.recoveryRequired }
      throw InstallationError.refused
    }
    do {
      guard try Receipt.read(receipt) == next, try verify(destination) == expected,
        try consistent(true)
      else { throw InstallationError.recoveryRequired }
      if previous != nil {
        try checkPrevious(staged)
        guard try consistent(true) else { throw InstallationError.recoveryRequired }
        try FileManager.default.removeItem(at: staged)
      }
    } catch { throw InstallationError.recoveryRequired }
  }
}
