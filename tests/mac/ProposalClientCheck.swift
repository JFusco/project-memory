import Darwin
import Foundation

// Pure launch facts plus a child created solely for this check. Never enumerate
// clients, open an installed client, or depend on the host's current workspace.
@main
enum ProposalClientCheck {
  private static let home = "/Users/Example"
  private static let claude = home + "/.local/share/claude/versions/2.1.356"
  private static let grok = home + "/.grok/downloads/agent-host-2.0.25-macos-aarch64"
  private static let codex =
    home + "/.npm-global/lib/node_modules/@openai/codex/node_modules"
    + "/@openai/codex-darwin-arm64/vendor/aarch64-apple-darwin/bin/codex"

  private static func seal(_ image: ProposalImage, _ hash: String = "one", _ stamp: String = "v1")
    -> ProposalSeal
  {
    ProposalSeal(image: image, stamp: [stamp], hash: hash)
  }

  private static func routes() {
    func row(
      _ path: String, _ pid: pid_t, _ parent: pid_t, uid: uid_t = 501, real: uid_t? = nil,
      tty: UInt32? = 77, group: UInt32 = 50, foreground: UInt32 = 50
    ) -> ProposalProcess {
      ProposalProcess(
        pid: pid, parent: parent, uid: uid, realUID: real ?? uid, born: UInt64(pid), path: path,
        group: group, terminal: tty, foreground: foreground)
    }
    let app = row(ProposalAncestry.terminal, 20, 1, tty: nil, group: 20)
    let shell = row("/bin/zsh", 30, 20, group: 30)
    let node = ProposalInstallation.node
    for (agent, path) in [("claude", claude), ("grok", grok), ("codex", codex)] {
      guard let image = ProposalInstallation.candidate(agent, home: home, path: path)
      else { fatalError("Expected installation") }
      let client = row(path, 50, 30)
      let install = ProposalInstallation(agent: agent, client: seal(image), runtime: nil)
      func accepts(_ chain: [ProposalProcess]) -> Bool {
        ProposalAncestry.check(chain, install: install, uid: 501) != nil
      }
      precondition(accepts([client, shell, app]))
      let loginShell = row("/bin/zsh", 30, 25, group: 30)
      let login = row("/usr/bin/login", 25, 20, uid: 0)
      precondition(accepts([client, loginShell, login, app]))
      precondition(accepts([client, loginShell, row(login.path, 25, 20, uid: 0, real: 501), app]))
      precondition(!accepts([client, loginShell, row(login.path, 25, 20, uid: 0, real: 502), app]))
      precondition(!accepts([row(path, 50, 30, real: 0), shell, app]))
      precondition(!accepts([client, loginShell, row("/usr/bin/login", 25, 20, uid: 502), app]))
      precondition(!accepts([client, loginShell, row("/tmp/login", 25, 20, uid: 0), app]))
      precondition(!accepts([row(path, 50, 30, uid: 0), shell, app]))
      precondition(!accepts([client, row("/bin/zsh", 30, 20, uid: 0, group: 30), app]))
      precondition(
        !accepts([client, shell, row(ProposalAncestry.terminal, 20, 1, uid: 0, tty: nil)]))
      precondition(!accepts([row(path, 50, 30, tty: nil), shell, app]))
      precondition(!accepts([row(path, 50, 30, foreground: 30), shell, app]))
      precondition(!accepts([row(path, 50, 30, uid: 502), shell, app]))
      precondition(!accepts([row(path, 50, 31), shell, app]))
      precondition(!accepts([row(path + "-copy", 50, 30), shell, app]))
      precondition(!accepts([client, row("/bin/sh", 30, 20, group: 30), app]))
      precondition(!accepts([client, shell, row("/editor/terminal", 20, 1, tty: nil)]))
      precondition(!accepts([client, row("/bin/zsh", 30, 25, group: 30), row(grok, 25, 20), app]))
      precondition(
        !accepts([client, row("/bin/zsh", 30, 25, group: 30), row("/review", 25, 20), app]))
      let wrapped = [row(path, 51, 50), row(node.path, 50, 30), shell, app]
      precondition(!accepts(wrapped))
      let extra = ProposalInstallation(agent: agent, client: seal(image), runtime: seal(node))
      let verified = ProposalAncestry.check(wrapped, install: extra, uid: 501)
      precondition((verified?.wrapper == true) == (agent == "codex"))
      let build = install.build
      precondition(build.count == 64 && build != extra.build)
      let other = ProposalImage(path: path, identifier: image.identifier, team: "DIFFERENT")
      precondition(build != ProposalSeal.build(agent, [seal(other)]))
      precondition(build != ProposalSeal.build(agent, [seal(image, "two")]))
      precondition(build != ProposalSeal.build(agent, [seal(image, "one", "v2")]))
    }
    for bad in [
      "agent-host-2.0.25-macos-aarch64.extra", "agent-host-02.0.25-macos-aarch64",
      "agent-host-123456.0.1-macos-aarch64", "../agent-host-2.0.25-macos-aarch64",
    ] {
      let path = home + "/.grok/downloads/" + bad
      precondition(ProposalInstallation.candidate("grok", home: home, path: path) == nil)
    }
    for agent in [
      "cursor", "grok-build", "codex-desktop", "cursor-or-grok-build", "codex-cli-or-desktop",
    ] {
      precondition(!ProposalInstallation.supported.contains(agent))
    }
  }

  private static func loginFacts() {
    var info = kinfo_proc()
    info.kp_proc.p_pid = 25
    info.kp_proc.p_un.__p_starttime = timeval(tv_sec: 20, tv_usec: 123)
    info.kp_proc.p_flag = P_CONTROLT
    info.kp_eproc.e_ppid = 20
    info.kp_eproc.e_pgid = 25
    info.kp_eproc.e_tdev = 77
    info.kp_eproc.e_tpgid = 50
    info.kp_eproc.e_flag = EPROC_CTTY
    info.kp_eproc.e_ucred.cr_uid = 0
    info.kp_eproc.e_pcred.p_ruid = 501
    info.kp_eproc.e_pcred.p_svuid = 0
    func read(_ path: String = "/usr/bin/login", pid: pid_t = 25) -> ProposalProcess? {
      ProposalProcess.loginFacts(info, pid: pid, path: path, account: 501)
    }
    precondition(read() == ProposalProcess(pid: 25, parent: 20, uid: 0, realUID: 501,
      born: 20_000_123, path: "/usr/bin/login", group: 25, terminal: 77, foreground: 50))
    precondition(read("/bin/cat") == nil && read(pid: 26) == nil)
    info.kp_eproc.e_pcred.p_svuid = 501
    precondition(read() == nil)
    info.kp_eproc.e_pcred.p_svuid = 0
    info.kp_eproc.e_pcred.p_ruid = 502
    precondition(read() == nil)
    info.kp_eproc.e_pcred.p_ruid = 0
    precondition(read()?.realUID == 0)
    info.kp_proc.p_flag |= P_TRACED
    precondition(read() == nil)
    info.kp_proc.p_flag = P_WEXIT
    precondition(read() == nil)
    info.kp_proc.p_flag = P_CONTROLT
    info.kp_proc.p_stat = Int8(SZOMB)
    precondition(read() == nil)
    info.kp_proc.p_stat = 0
    info.kp_eproc.e_flag = 0
    precondition(read()?.terminal == nil)
  }

  private static func modes() {
    for (agent, sample) in [
      ("claude", "ultrareview"), ("claude", "-p"), ("claude", "--headless"), ("claude", "--print=1"),
      ("grok", "--single"), ("grok", "--output-format=json"), ("grok", "acp"),
      ("codex", "exec"), ("codex", "review"), ("codex", "e"), ("codex", "mcp-server"),
    ] {
      guard let pattern = ProposalClientMode.excluded(agent) else { fatalError("Expected mode") }
      precondition((agent + " " + sample).range(of: pattern, options: .regularExpression) != nil)
      precondition((agent + " --help").range(of: pattern, options: .regularExpression) == nil)
    }
    for (agent, command, reject) in [
      ("claude", "claude review this branch", false),
      ("claude", "claude explain claude ultrareview", false),
      ("codex", "codex explain codex review", false),
      ("grok", "grok explain grok agent routing", false),
      ("codex", "/bin/codex fix e", false),
      ("codex", "/Users/a b/bin/codex exec task", true),
      ("codex", "node /opt/homebrew/bin/codex exec task", true),
      ("codex", "/usr/local/bin/node codex exec task", true),
      ("codex", "node codex explain codex review", false),
      ("codex", "codex -C checkout --model x review", true),
      ("codex", "codex --foo --bar exec", true),
      ("grok", "grok --a --b agent", true),
      ("grok", "/a b/agent-host-2.0.25-macos-aarch64 agent", true),
      ("grok", "grok explain agent routing", false),
      ("codex", "/bin/codex -C checkout exec task", true),
      ("codex", "codex --model example review", true),
      ("grok", "grok --flag agent task", true),
      ("claude", "claude example --print", true),
    ] {
      guard let pattern = ProposalClientMode.excluded(agent) else { fatalError("Expected mode") }
      precondition((command.range(of: pattern, options: .regularExpression) != nil) == reject)
    }
    func clear(_ status: Int32, _ bytes: String) -> Bool {
      ProposalClientMode.clear(pid: 51, status: status, output: Data(bytes.utf8))
    }
    precondition(clear(1, "") && clear(0, "50\n52\n"))
    precondition(!clear(0, "50\n51\n") && !clear(1, "51\n") && !clear(2, ""))
    precondition(!clear(0, "") && !clear(0, "invalid\n") && !clear(0, "051\n"))
  }

  private enum Failed: Error { case location, signature, child, identity }

  private static func processCheck() throws {
    let files = FileManager.default
    let root = files.temporaryDirectory.appendingPathComponent(
      "Proposal client " + UUID().uuidString)
    try files.createDirectory(
      at: root, withIntermediateDirectories: false, attributes: [.posixPermissions: 0o700])
    let prior = open(".", O_RDONLY | O_DIRECTORY | O_CLOEXEC)
    defer { try? files.removeItem(at: root) }
    guard prior >= 0 else { throw Failed.location }
    defer {
      _ = fchdir(prior)
      close(prior)
    }
    let checkout = root.appendingPathComponent("demo")
    try files.createDirectory(at: checkout, withIntermediateDirectories: false)
    guard chdir(checkout.path) == 0 else { throw Failed.location }
    let cat = ProposalImage(path: "/bin/cat", identifier: "com.apple.cat", team: nil)
    guard let signed = cat.signed(), let directory = ProposalDirectory.capture()
    else { throw Failed.signature }
    let mismatch = ProposalImage(path: cat.path, identifier: "com.apple.zsh", team: nil)
    guard mismatch.signed() == nil else { throw Failed.signature }
    let alias = root.appendingPathComponent("alias")
    try files.createSymbolicLink(atPath: alias.path, withDestinationPath: cat.path)
    guard ProposalImage(path: alias.path, identifier: cat.identifier, team: nil).signed() == nil
    else { throw Failed.signature }
    let child = Process()
    let source = Pipe()
    child.executableURL = URL(fileURLWithPath: cat.path)
    child.environment = ["PATH": "/usr/bin:/bin", "HOME": root.path]
    child.currentDirectoryURL = checkout
    child.standardInput = source
    child.standardOutput = FileHandle.nullDevice
    child.standardError = FileHandle.nullDevice
    try child.run()
    defer {
      if child.isRunning {
        child.terminate()
        child.waitUntilExit()
      }
    }
    guard let live = ProposalProcess.read(child.processIdentifier),
      directory.matches(live.pid), signed.running(live),
      ProposalProcess.read(live.pid, allowLogin: true) == live
    else { throw Failed.child }
    let stale = ProposalProcess(
      pid: live.pid, parent: live.parent, uid: live.uid, realUID: live.realUID,
      born: live.born + 1, path: live.path, group: live.group,
      terminal: live.terminal, foreground: live.foreground)
    guard !stale.current(), chdir(root.path) == 0,
      ProposalDirectory.capture()?.matches(live.pid) == false
    else { throw Failed.identity }
    try source.fileHandleForWriting.close()
    child.waitUntilExit()
    guard !live.current(), !signed.running(live) else { throw Failed.identity }
  }

  static func main() throws {
    routes()
    ProposalGrokCheck.run()
    loginFacts()
    modes()
    try processCheck()
    print("Proposal client proof checks passed")
  }
}
