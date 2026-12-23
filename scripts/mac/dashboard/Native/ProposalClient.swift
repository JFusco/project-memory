import Darwin
import Foundation

// Only an endpoint launched by an authenticated, checkout-specific client can
// acquire this proof. Build discovery alone cannot mint one.
struct ProposalClient: Sendable, Equatable {
  let agent: String
  let build: String
  var checkout: String { directory.path }
  private let directory: ProposalDirectory
  private let chain: [ProposalProcess]
  private let installation: ProposalInstallation
  private let wrapper: Bool
  private let systemImages: [ProposalSeal]

  static func builds() -> [String: String] {
    var result = [String: String]()
    for agent in ProposalInstallation.supported {
      if let install = ProposalInstallation.snapshot(agent) { result[agent] = install.build }
    }
    return result
  }

  static func capture() -> Self? {
    guard let directory = ProposalDirectory.capture(),
      let client = ProposalProcess.read(getppid()), directory.matches(client.pid)
    else { return nil }
    for agent in ProposalInstallation.supported {
      guard let install = ProposalInstallation.snapshot(agent, matching: client.path) else {
        continue
      }
      guard let chain = ProposalAncestry.read(client),
        let ancestry = ProposalAncestry.check(chain, install: install, uid: getuid()),
        !ancestry.wrapper || directory.matches(chain[1].pid)
      else { return nil }
      var images = [install.client]
      if ancestry.wrapper, let runtime = install.runtime { images.append(runtime) }
      for image in ancestry.system {
        guard let signed = image.signed() else { return nil }
        images.append(signed)
      }
      guard images.count == chain.count,
        zip(images, chain).allSatisfy({ $0.running($1) }),
        ProposalClientMode.permits(client, agent: agent)
      else { return nil }
      let result = Self(
        agent: agent, build: install.build, directory: directory,
        chain: chain, installation: install, wrapper: ancestry.wrapper,
        systemImages: Array(images.suffix(ancestry.system.count)))
      guard result.stillRunning() else { return nil }
      return result
    }
    return nil
  }

  func stillRunning() -> Bool {
    // Inside the write reservation, compare the original vnodes, process facts
    // and installation stamps again. No signing calls or subprocesses here.
    guard let client = chain.first, getppid() == client.pid,
      directory == ProposalDirectory.capture(), directory.matches(client.pid),
      !wrapper || directory.matches(chain[1].pid), installation.unchanged(),
      systemImages.allSatisfy({ $0.image.stamp() == $0.stamp })
    else { return false }
    return chain.allSatisfy { $0.current() } && getppid() == client.pid
  }

  func current() -> Bool {
    stillRunning() && Self.capture() == self
  }
}

// Stop at the first unknown ancestor. In particular, never walk past an
// integrated terminal, a nested client, a review runner or a detached runtime.
struct ProposalAncestry {
  static let terminal = "/System/Applications/Utilities/Terminal.app/Contents/MacOS/Terminal"
  private static let system = [
    terminal: "com.apple.Terminal", "/bin/zsh": "com.apple.zsh",
    "/bin/bash": "com.apple.bash", "/usr/bin/login": "com.apple.login",
  ]
  let wrapper: Bool
  let system: [ProposalImage]

  static func read(_ client: ProposalProcess) -> [ProposalProcess]? {
    var chain = [client]
    var child = client
    while chain.count < 5 {
      let shell = child.path == "/bin/zsh" || child.path == "/bin/bash"
      guard let next = ProposalProcess.read(child.parent, allowLogin: shell),
        system[next.path] != nil || next.path == ProposalInstallation.node.path
      else { return nil }
      chain.append(next)
      if next.path == terminal { return chain }
      child = next
    }
    return nil
  }

  static func check(_ chain: [ProposalProcess], install: ProposalInstallation, uid: uid_t) -> Self?
  {
    guard (3...5).contains(chain.count), let client = chain.first, let app = chain.last,
      client.path.utf8.elementsEqual(install.client.image.path.utf8),
      uid != 0, chain.allSatisfy({ $0.pid > 1 && $0.born > 0 }),
      chain.allSatisfy({ row in
        if row.uid == uid { return row.realUID == uid }
        // Only the Apple login immediately below Terminal may run as root.
        // Its static and running signatures must also pass before use.
        return row.uid == 0 && (row.realUID == 0 || row.realUID == uid)
          && row.path == "/usr/bin/login" && row.parent == app.pid
      }),
      Set(chain.map(\.pid)).count == chain.count,
      zip(chain, chain.dropFirst()).allSatisfy({ $0.parent == $1.pid && $0.born >= $1.born }),
      app.path == terminal, app.parent == 1, app.terminal == nil,
      let device = client.terminal, client.group > 1, client.foreground == client.group
    else { return nil }

    let wrapper = chain[1].path == ProposalInstallation.node.path
    if wrapper {
      guard install.agent == "codex", install.runtime?.image == ProposalInstallation.node,
        chain[1].terminal == device, chain[1].group == client.group,
        chain[1].foreground == client.group
      else { return nil }
    }
    let shellIndex = wrapper ? 2 : 1
    let shell = chain[shellIndex]
    let parents = chain.dropFirst(shellIndex)
    guard UInt32(chain[shellIndex - 1].pid) == client.group,
      shell.path == "/bin/zsh" || shell.path == "/bin/bash",
      shell.terminal == device, shell.foreground == client.group, shell.group > 1,
      shell.group != client.group,
      parents.count == 2
        || (parents.count == 3 && parents.dropFirst().first?.path == "/usr/bin/login")
    else { return nil }
    let images = parents.compactMap { row in
      system[row.path].map { ProposalImage(path: row.path, identifier: $0, team: nil) }
    }
    guard images.count == parents.count else { return nil }
    return Self(wrapper: wrapper, system: images)
  }
}
