import Darwin
import Foundation

// This is a filter for an untrusted preview only. A signed interpreter does
// not identify its script. Never turn a candidate into a ProposalClient.
struct GrokCandidate: Equatable, Sendable {
  let agent = "grok"
  var build: String { installation.build }
  var checkout: String { directory.path }

  private let directory: ProposalDirectory
  private let runtimeFolder: RuntimeFolder
  private let installation: ProposalInstallation
  private let chain: [ProposalProcess]
  private let images: [ProposalSeal]

  // A detached helper has its own cwd. Pin its vnode without using a
  // helper-controlled path as the destination or exposing its contents.
  private struct RuntimeFolder: Equatable, Sendable {
    let device: UInt32
    let inode: UInt64
    let seconds: Int64
    let nanoseconds: Int64

    init?(_ pid: pid_t) {
      var dirs = proc_vnodepathinfo()
      let size = Int32(MemoryLayout.size(ofValue: dirs))
      guard proc_pidinfo(pid, PROC_PIDVNODEPATHINFO, 0, &dirs, size) == size else { return nil }
      let cwd = dirs.pvi_cdir.vip_vi.vi_stat
      guard cwd.vst_ino != 0 else { return nil }
      device = cwd.vst_dev
      inode = cwd.vst_ino
      seconds = cwd.vst_birthtime
      nanoseconds = cwd.vst_birthtimensec
    }
  }

  private static func runtime(_ path: String, home: String) -> ProposalImage? {
    let prefix = (home + "/.grok/runtime/").utf8
    let suffix = "/node/bin/node"
    let bytes = path.utf8
    guard bytes.count == prefix.count + 64 + suffix.utf8.count,
      bytes.starts(with: prefix), bytes.suffix(suffix.utf8.count).elementsEqual(suffix.utf8),
      bytes.dropFirst(prefix.count).prefix(64).allSatisfy({
        (48...57).contains($0) || (97...102).contains($0)
      })
    else { return nil }
    let node = ProposalInstallation.node
    return ProposalImage(path: path, identifier: node.identifier, team: node.team)
  }

  // Exactly Node → Bash → foreground Grok → Apple Terminal's normal chain.
  // Unknown wrappers and headless sessions cannot request a confirmation.
  static func previewImages(
    _ chain: [ProposalProcess], install: ProposalInstallation, home: String,
    uid: uid_t, inCheckout: (pid_t) -> Bool
  ) -> [ProposalImage]? {
    guard (5...6).contains(chain.count), install.agent == "grok", install.runtime == nil,
      Set(chain.map(\.pid)).count == chain.count
    else { return nil }
    let node = chain[0], shell = chain[1], grok = chain[2]
    guard let image = runtime(node.path, home: home), shell.path == "/bin/bash",
      node.parent == shell.pid, shell.parent == grok.pid,
      node.born >= shell.born, shell.born >= grok.born,
      chain.prefix(2).allSatisfy({
        $0.uid == uid && $0.realUID == uid && $0.pid > 1 && $0.terminal == nil
          && ($0.foreground == 0 || $0.foreground == .max)
      }),
      shell.group == UInt32(shell.pid), node.group == shell.group,
      let host = ProposalAncestry.check(Array(chain.dropFirst(2)), install: install, uid: uid),
      !host.wrapper, inCheckout(shell.pid), inCheckout(grok.pid), !inCheckout(node.pid)
    else { return nil }
    let bash = ProposalImage(path: "/bin/bash", identifier: "com.apple.bash", team: nil)
    return [image, bash, install.client.image] + host.system
  }

  static func capture() -> Self? {
    guard let directory = ProposalDirectory.capture(),
      let home = ProposalInstallation.accountHome(),
      let node = ProposalProcess.read(getppid()), let runtimeFolder = RuntimeFolder(node.pid),
      let shell = ProposalProcess.read(node.parent), let grok = ProposalProcess.read(shell.parent),
      let install = ProposalInstallation.snapshot("grok", matching: grok.path),
      let ancestry = ProposalAncestry.read(grok)
    else { return nil }
    let chain = [node, shell] + ancestry
    guard let expected = previewImages(
      chain, install: install, home: home, uid: getuid(), inCheckout: directory.matches
    ), expected.count == chain.count else { return nil }
    var seals: [ProposalSeal] = []
    for (image, process) in zip(expected, chain) {
      let verified = process.pid == grok.pid ? install.client : image.signed()
      guard let verified, verified.running(process) else { return nil }
      seals.append(verified)
    }
    guard ProposalClientMode.permits(grok, agent: install.agent, grokPreview: true) else { return nil }
    let candidate = Self(
      directory: directory, runtimeFolder: runtimeFolder, installation: install,
      chain: chain, images: seals)
    return candidate.stillRunning() ? candidate : nil
  }

  func stillRunning() -> Bool {
    let parent = chain[0].pid
    return getppid() == parent && directory == ProposalDirectory.capture()
      && directory.matches(chain[1].pid) && directory.matches(chain[2].pid)
      && runtimeFolder == RuntimeFolder(parent) && installation.unchanged()
      && images.allSatisfy { $0.image.stamp() == $0.stamp }
      && chain.allSatisfy { $0.current() } && getppid() == parent
  }

  func current() -> Bool {
    stillRunning() && Self.capture() == self
  }
}
