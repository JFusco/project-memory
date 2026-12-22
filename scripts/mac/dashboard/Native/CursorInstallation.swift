import Darwin
import Foundation
import Security

enum CursorInstallation {
  enum Surface: Sendable { case editor, grokBuild }

  private static let teamID = "VDXQ22DGB9"
  private static let bundleID = "com.todesktop.230313mzl4w4u92"
  private static let version = "3.35.11"

  static func check(_ surface: Surface = .editor) -> String {
    inspect(URL(fileURLWithPath: "/Applications/Cursor.app", isDirectory: true), surface: surface)
  }

  static func matches(team: String?, identifier: String?, info: [String: Any]?, executable: String?)
    -> Bool
  {
    team == teamID && identifier == bundleID && executable == "Cursor"
      && info?["CFBundleIdentifier"] as? String == bundleID
      && info?["CFBundleExecutable"] as? String == "Cursor"
      && info?["CFBundleShortVersionString"] as? String == version
      && info?["CFBundleVersion"] as? String == version
  }

  // Native fixture checks can supply an empty or incomplete bundle. The dashboard
  // can select only the surface, never the path or signing information.
  static func inspect(_ app: URL, surface: Surface = .editor) -> String {
    do {
      let before = try snapshot(app, surface: surface, initial: true)
      guard signedBundle(app), try snapshot(app, surface: surface) == before else {
        return "unverified"
      }
      return "verified"
    } catch Problem.missing {
      return "missing"
    } catch {
      return "unverified"
    }
  }

  private static func signedBundle(_ app: URL) -> Bool {
    let rule =
      "anchor apple generic and identifier \"\(bundleID)\""
      + " and certificate leaf[subject.OU] = \"\(teamID)\""
    let flags = SecCSFlags(
      rawValue: kSecCSStrictValidate | kSecCSCheckAllArchitectures | kSecCSCheckNestedCode
        | kSecCSRestrictSymlinks | kSecCSRestrictToAppLike
    ).union(.noNetworkAccess)
    var code: SecStaticCode?
    var requirement: SecRequirement?
    var info: CFDictionary?
    // Copy metadata only after offline validation. This API takes signing flags.
    let signing = SecCSFlags(rawValue: kSecCSSigningInformation)
    guard SecRequirementCreateWithString(rule as CFString, [], &requirement) == errSecSuccess,
      let requirement,
      SecStaticCodeCreateWithPath(app as CFURL, [], &code) == errSecSuccess, let code,
      SecStaticCodeCheckValidity(code, flags, requirement) == errSecSuccess,
      SecCodeCopySigningInformation(code, signing, &info) == errSecSuccess,
      let fields = info as? [String: Any],
      let main = fields[kSecCodeInfoMainExecutable as String] as? URL,
      main.isFileURL, main.path == app.path + "/Contents/MacOS/Cursor"
    else { return false }
    return matches(
      team: fields[kSecCodeInfoTeamIdentifier as String] as? String,
      identifier: fields[kSecCodeInfoIdentifier as String] as? String,
      info: fields[kSecCodeInfoPList as String] as? [String: Any],
      executable: main.lastPathComponent)
  }

  private enum Problem: Error { case missing, invalid }
  private enum Kind { case directory, file, executable }
  private struct Stamp: Equatable {
    let device: dev_t
    let inode: ino_t
    let seconds: Int
    let nanos: Int
  }

  // Both launchers use the same local CLI. Require the requested launcher itself.
  static func snapshot(_ app: URL, surface: Surface, initial: Bool = false) throws -> some Equatable
  {
    guard app.isFileURL, app.lastPathComponent == "Cursor.app" else { throw Problem.invalid }
    let launcher =
      switch surface {
      case .editor: "cursor"
      case .grokBuild: "grok-build"
      }
    let parent = try stamp(app.deletingLastPathComponent().path, .directory)
    let bundle = try stamp(app.path, .directory, allowMissing: initial)
    let contents = app.path + "/Contents/"
    let files = try [
      bundle,
      stamp(contents + "Info.plist", .file),
      stamp(contents + "_CodeSignature/CodeResources", .file),
      stamp(contents + "MacOS/Cursor", .executable),
      stamp(contents + "Resources/app/bin/" + launcher, .executable),
      stamp(contents + "Resources/app/out/cli.js", .file),
    ]
    guard files.allSatisfy({ $0.device == parent.device }) else { throw Problem.invalid }
    return files
  }

  private static func stamp(_ path: String, _ kind: Kind, allowMissing: Bool = false) throws
    -> Stamp
  {
    let fd = open(path, O_RDONLY | O_CLOEXEC | O_NOFOLLOW_ANY | O_NONBLOCK)
    guard fd >= 0 else {
      if allowMissing && errno == ENOENT { throw Problem.missing }
      throw Problem.invalid
    }
    defer { close(fd) }
    var item = stat()
    var volume = statfs()
    guard fstat(fd, &item) == 0, fstatfs(fd, &volume) == 0,
      volume.f_flags & UInt32(MNT_LOCAL) != 0,
      item.st_mode & S_IFMT == (kind == .directory ? S_IFDIR : S_IFREG),
      kind == .directory || (item.st_nlink == 1 && item.st_size > 0),
      kind != .executable || item.st_mode & 0o111 != 0
    else { throw Problem.invalid }
    return Stamp(
      device: item.st_dev, inode: item.st_ino,
      seconds: item.st_ctimespec.tv_sec, nanos: item.st_ctimespec.tv_nsec)
  }
}
