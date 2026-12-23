import CryptoKit
import Darwin
import Foundation

// The build records only a path digest. The fixed installer destination always
// needs the current private installation receipt, even if the digest matches.
struct LessonLocation {
  private static let destination = "/Applications/" + dashboardName
  private let path: String
  private let receipt: Receipt?
  private let unchanged: () throws -> Bool

  static func matches(path: String, sealed: String, hash: String, receipt: Receipt?) -> Bool {
    guard sealed.utf8.count == 64, hash.utf8.count == 40,
      (sealed + hash).utf8.allSatisfy({ (48...57).contains($0) || (97...102).contains($0) })
    else { return false }
    if path == destination {
      return receipt == Receipt(URL(fileURLWithPath: destination, isDirectory: true), hash)
    }
    let digest = SHA256.hash(data: Data(path.utf8))
    return sealed == digest.map { String(format: "%02x", $0) }.joined()
  }

  private struct Installed: Equatable {
    let support: FileIdentity
    let record: FileIdentity
    let receipt: Receipt
  }

  private static func installation(_ path: String) throws -> Installed? {
    guard path == destination else { return nil }
    let support = URL.applicationSupportDirectory.appendingPathComponent(
      dashboardID, isDirectory: true)
    _ = try FileIdentity.directory(support.deletingLastPathComponent())
    let directory = try FileIdentity.directory(support, privateMode: true)
    let record = support.appendingPathComponent("installation.json")
    guard let identity = try FileIdentity.inspect(record, mode: S_IFREG, privateMode: true),
      let value = try Receipt.read(record)
    else { throw InstallationError.refused }
    return Installed(support: directory, record: identity, receipt: value)
  }

  init(_ path: String) throws {
    let app = URL(fileURLWithPath: path, isDirectory: true)
    guard app.pathExtension == "app", app.path == path else { throw InstallationError.refused }
    let owner = try FileIdentity.directory(app)
    // Reuse only the local volume, link, mode and file-change checks.
    // The app's own dynamic code identity is checked by LessonPeer.
    let files = SignedInstallation(
      name: app.deletingPathExtension().lastPathComponent, teamID: "", bundleID: dashboardID,
      executable: "ProjectMemory", version: "", build: "", resources: [
        .executable("../Helpers/node"),
        .file("engine/server/cli.ts"),
        .file("engine/server/agents/lesson-command.ts"),
        .file("engine/server/agents/lesson-peer.ts"),
      ])
    let before = try files.snapshot(app)
    let installed = try Self.installation(path)
    self.path = path
    receipt = installed?.receipt
    unchanged = {
      try FileIdentity.directory(app) == owner && files.snapshot(app) == before
        && Self.installation(path) == installed
    }
  }

  func accepts(sealed: String, hash: String) -> Bool {
    Self.matches(path: path, sealed: sealed, hash: hash, receipt: receipt)
      && (try? unchanged()) == true
  }
}
