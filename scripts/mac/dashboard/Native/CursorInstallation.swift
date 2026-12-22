import Foundation

enum CursorInstallation {
  enum Surface: Sendable { case editor, grokBuild }

  // Both launchers use the same local CLI. Require the requested launcher itself.
  private static func installation(_ surface: Surface) -> SignedInstallation {
    let launcher =
      switch surface {
      case .editor: "cursor"
      case .grokBuild: "grok-build"
      }
    return SignedInstallation(
      name: "Cursor", teamID: "VDXQ22DGB9", bundleID: "com.todesktop.230313mzl4w4u92",
      executable: "Cursor", version: "3.35.11", build: "3.35.11",
      resources: [.executable("app/bin/" + launcher), .file("app/out/cli.js")])
  }

  static func check(_ surface: Surface = .editor) -> String {
    installation(surface).check()
  }

  static func inspect(_ app: URL, surface: Surface = .editor) -> String {
    installation(surface).inspect(app)
  }

  static func snapshot(_ app: URL, surface: Surface) throws -> some Equatable {
    try installation(surface).snapshot(app)
  }

  static func matches(team: String?, identifier: String?, info: [String: Any]?, executable: String?)
    -> Bool
  {
    installation(.editor).matches(
      team: team, identifier: identifier, info: info, executable: executable)
  }
}
