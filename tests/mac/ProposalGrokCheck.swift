import Darwin
import Foundation

// Synthetic process facts. No installed clients or active sessions.
enum ProposalGrokCheck {
  static func run() {
    let home = "/Users/Example"
    let grok = home + "/.grok/downloads/agent-host-2.0.25-macos-aarch64"
    let prefix = home + "/.grok/runtime/"
    let version = String(repeating: "a0", count: 32)
    let suffix = "/node/bin/node"
    let runtime = prefix + version + suffix
    guard let image = ProposalInstallation.candidate("grok", home: home, path: grok)
    else { fatalError("Missing Grok installation rule") }
    let seal = ProposalSeal(image: image, stamp: ["installed"], hash: "example")
    let install = ProposalInstallation(agent: "grok", client: seal, runtime: nil)
    func row(
      _ path: String, _ pid: pid_t, _ parent: pid_t,
      uid: uid_t = 501, real: uid_t? = nil, born: UInt64? = nil,
      group: UInt32 = 60, tty: UInt32? = nil, foreground: UInt32 = .max
    ) -> ProposalProcess {
      ProposalProcess(
        pid: pid, parent: parent, uid: uid, realUID: real ?? uid, born: born ?? UInt64(pid),
        path: path, group: group, terminal: tty, foreground: foreground)
    }
    let node = row(runtime, 70, 60)
    let bash = row("/bin/bash", 60, 50)
    let client = row(grok, 50, 30, group: 50, tty: 77, foreground: 50)
    let shell = row("/bin/zsh", 30, 20, group: 30, tty: 77, foreground: 50)
    let terminal = row(ProposalAncestry.terminal, 20, 1, group: 20)
    let chain = [node, bash, client, shell, terminal]
    func images(
      _ rows: [ProposalProcess], _ selected: ProposalInstallation,
      matching: Set<pid_t> = [50, 60]
    ) -> [ProposalImage]? {
      GrokCandidate.previewImages(
        rows, install: selected, home: home, uid: 501, inCheckout: matching.contains)
    }
    let pinned = images(chain, install)
    precondition(pinned?.map(\.path) == chain.map(\.path))
    precondition(pinned?[0].team == "HX7739G8FX" && pinned?[0].identifier == "node")
    precondition(pinned?[1].team == nil && pinned?[1].identifier == "com.apple.bash")
    precondition(pinned?[1].signed() != nil)
    precondition(pinned?[2] == image)
    // A helper match cannot satisfy the direct proposal writer.
    precondition(ProposalAncestry.check(chain, install: install, uid: 501) == nil)
    let login = row("/usr/bin/login", 25, 20, uid: 0, group: 25, tty: 77, foreground: 50)
    let loginShell = row("/bin/zsh", 30, 25, group: 30, tty: 77, foreground: 50)
    precondition(images([node, bash, client, loginShell, login, terminal], install) != nil)
    let short = String(version.dropLast())
    for path in [
      "/usr/local/bin/node", "/other" + runtime, runtime + ".other",
      prefix + version.uppercased() + suffix, prefix + "latest" + suffix,
      prefix + short + suffix, prefix + version + "a" + suffix,
      prefix + "z" + short + suffix, prefix + version + "/../node/bin/node",
    ] {
      precondition(images([row(path, 70, 60), bash, client, shell, terminal], install) == nil)
    }
    for child in [
      row(runtime, 70, 61), row(runtime, 70, 60, group: 70),
      row(runtime, 70, 60, tty: 77), row(runtime, 70, 60, foreground: 50),
      row(runtime, 70, 60, uid: 502), row(runtime, 70, 60, real: 502),
      row(runtime, 70, 60, born: 59), row(runtime, 50, 60, born: 70),
    ] {
      precondition(images([child, bash, client, shell, terminal], install) == nil)
    }
    for helper in [
      row("/bin/sh", 60, 50), row("/bin/zsh", 60, 50), row("/bin/bash", 60, 49),
      row("/bin/bash", 60, 50, tty: 77), row("/bin/bash", 60, 50, group: 50),
      row("/bin/bash", 60, 50, uid: 0), row("/bin/bash", 60, 50, born: 49),
    ] {
      precondition(images([node, helper, client, shell, terminal], install) == nil)
    }
    for host in [
      row(grok, 50, 30, group: 50), row(grok, 50, 30, group: 50, tty: 77, foreground: 30),
      row(grok + "-copy", 50, 30, group: 50, tty: 77, foreground: 50),
    ] {
      precondition(images([node, bash, host, shell, terminal], install) == nil)
    }
    let nested = row(grok, 30, 20, group: 30, tty: 77, foreground: 50)
    precondition(images([node, bash, client, nested, terminal], install) == nil)
    precondition(images([node, client, shell, terminal], install) == nil)
    precondition(images([node, bash, client, shell, login, terminal], install) == nil)
    precondition(images(chain, install, matching: [50]) == nil)
    precondition(images(chain, install, matching: [60]) == nil)
    precondition(images(chain, install, matching: [50, 60, 70]) == nil)
    let other = ProposalInstallation(agent: "claude", client: seal, runtime: nil)
    precondition(images(chain, other) == nil)
    modes()
  }

  private static func modes() {
    guard let preview = ProposalClientMode.excluded("grok", grokPreview: true),
      let direct = ProposalClientMode.excluded("grok")
    else { fatalError("Missing Grok mode rules") }
    for utility in [
      "agent-host run", "ah run", "mcp list-tools", "worker", "leader", "review",
      "wrap", "automations", "--no-memory mcp doctor", "--help",
    ] {
      let command = "grok " + utility
      precondition(command.range(of: preview, options: .regularExpression) != nil)
      precondition(command.range(of: direct, options: .regularExpression) == nil)
    }
    for command in ["grok -p x", "grok --single", "grok --prompt-json x", "grok agent"] {
      precondition(command.range(of: preview, options: .regularExpression) != nil)
    }
    for command in ["grok", "grok --no-memory", "grok explain mcp support"] {
      precondition(command.range(of: preview, options: .regularExpression) == nil)
    }
  }
}
