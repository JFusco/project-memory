import Darwin
import Foundation

struct ProposalInstallation: Equatable, Sendable {
  let agent: String
  let client: ProposalSeal
  let runtime: ProposalSeal?

  var build: String {
    ProposalSeal.build(agent, [client] + [runtime].compactMap { $0 })
  }

  // Desktop installation checks establish presence only. Neither a shared
  // desktop host nor an app-wide cwd proves which workspace issued a call.
  static let supported = ["claude", "grok", "codex"]
  static let node = ProposalImage(
    path: "/usr/local/bin/node", identifier: "node", team: "HX7739G8FX")
  private static let npm =
    "/.npm-global/lib/node_modules/@openai/codex/node_modules"
    + "/@openai/codex-darwin-arm64/vendor/aarch64-apple-darwin/bin/codex"

  private static func accountHome() -> String? {
    var entry = passwd()
    var result: UnsafeMutablePointer<passwd>?
    var bytes = [CChar](repeating: 0, count: 16_384)
    return bytes.withUnsafeMutableBufferPointer { buffer in
      guard getuid() != 0, getuid() == geteuid(),
        getpwuid_r(getuid(), &entry, buffer.baseAddress!, buffer.count, &result) == 0,
        result != nil, entry.pw_uid == getuid(), let value = entry.pw_dir,
        let home = String(validatingCString: value), home != "/"
      else { return nil }
      return ProposalImage.resolve(home)
    }
  }

  private static func version(_ name: Substring) -> Bool {
    let parts = name.split(separator: ".", omittingEmptySubsequences: false)
    return parts.count == 3
      && parts.allSatisfy {
        (1...5).contains($0.utf8.count) && ($0.count == 1 || $0.first != "0")
          && $0.utf8.allSatisfy { (48...57).contains($0) }
      }
  }

  static func candidate(_ agent: String, home: String, path: String) -> ProposalImage? {
    let claude = home + "/.local/share/claude/versions/"
    let grok = home + "/.grok/downloads/"
    switch agent {
    case "claude":
      guard path.hasPrefix(claude), version(path.dropFirst(claude.count)) else { return nil }
      return ProposalImage(path: path, identifier: "com.anthropic.claude-code", team: "Q6L2SF6YDW")
    case "grok":
      let id = path.dropFirst(grok.count)
      let prefix = "agent-host-"
      let suffix = "-macos-aarch64"
      guard path.hasPrefix(grok), id.hasPrefix(prefix), id.hasSuffix(suffix),
        version(id.dropFirst(prefix.count).dropLast(suffix.count))
      else { return nil }
      return ProposalImage(path: path, identifier: String(id), team: "5Y6N3AJ54S")
    case "codex":
      guard path.utf8.elementsEqual((home + npm).utf8) else { return nil }
      return ProposalImage(path: path, identifier: "codex", team: "2DC432GLL2")
    default: return nil
    }
  }

  private static func locator(_ agent: String, _ home: String) -> String? {
    switch agent {
    case "claude": return home + "/.local/bin/claude"
    case "grok": return home + "/.grok/bin/grok"
    case "codex": return home + npm
    default: return nil
    }
  }

  func unchanged() -> Bool {
    guard let home = Self.accountHome(), let alias = Self.locator(agent, home),
      ProposalImage.resolve(alias)?.utf8.elementsEqual(client.image.path.utf8) == true,
      client.image.stamp() == client.stamp
    else { return false }
    if let runtime { return runtime.image.stamp() == runtime.stamp }
    return true
  }

  static func snapshot(_ agent: String, matching executable: String? = nil) -> Self? {
    guard let home = accountHome(), let alias = locator(agent, home) else { return nil }
    guard let path = ProposalImage.resolve(alias),
      executable?.utf8.elementsEqual(path.utf8) != false,
      let candidate = candidate(agent, home: home, path: path),
      let client = candidate.signed()
    else { return nil }
    // A signed Node ancestor is an optional transport for the npm binary.
    // Its identity proves nothing about which script an operator launched.
    let runtime = agent == "codex" ? node.signed() : nil
    let result = Self(agent: agent, client: client, runtime: runtime)
    return result.unchanged() ? result : nil
  }
}
