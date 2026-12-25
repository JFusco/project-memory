import Darwin
import Foundation
import Security

// This process is the client's direct child. Only the sealed native executable
// may start the writer. No caller arguments, runtime options or shell hops.
enum ProposalLaunch {
  static let app = Bundle.main.bundleURL.resolvingSymlinksInPath().path
  private static let contents = app + "/Contents"
  private static let executable = contents + "/MacOS/ProjectMemory"
  private static let node = contents + "/Helpers/node"

  private static func installed() -> Bool {
    var code: SecCode?
    guard app == "/Applications/" + dashboardName, Bundle.main.bundleURL.path == app,
      let location = try? LessonLocation(app),
      SecCodeCopySelf([], &code) == errSecSuccess, let code,
      let identity = LessonPeer.hostIdentity(code, executable: executable),
      let rule = LessonPeer.requirement(app, executable: executable, host: identity.hash),
      SecCodeCheckValidity(code, [], rule) == errSecSuccess,
      LessonPeer.requirement(node, executable: node, host: nil) != nil
    else { return false }
    return location.accepts(sealed: identity.sealed, hash: identity.hash)
  }

  static func recallMode(_ arguments: [String]) -> Bool? {
    guard arguments.count == 2 else { return nil }
    switch arguments[1] {
    case "--lesson-proposals": return false
    case "--lesson-recall": return true
    default: return nil
    }
  }

  static func desktopMode(_ arguments: [String]) -> Bool {
    arguments.count == 2 && arguments[1] == "--desktop-drafts"
  }

  static func confirmationMode(_ arguments: [String]) -> Bool {
    arguments.count == 2 && arguments[1] == "--grok-lesson-confirmation"
  }

  static func runConfirmation(_ prepare: (GrokPrompt) -> ProposalExchange?) -> Bool {
    guard installed(), let lifetime = GrokPrompt(), let sender = prepare(lifetime),
      sender.agent == "grok", sender.mode == .confirmation,
      sender.preview != nil else { return false }
    return relay(sender, directory: FileManager.default.currentDirectoryPath, prompt: lifetime)
  }

  // A shared Desktop host never establishes a workspace via its cwd.
  static func runDesktop(_ authenticate: () -> ProposalExchange?) -> Bool {
    guard installed(), let sender = authenticate(), sender.mode == .desktop,
      sender.agent == "codex-desktop" else { return false }
    return relay(sender, directory: "/")
  }

  static func run(recall: Bool) -> Bool {
    guard installed(), let client = ProposalClient.capture() else { return false }
    return relay(client, recall: recall)
  }

  static func checkoutPath(_ folder: Folder, expected: String) -> String? {
    guard let physical = try? ProposalEnrollment.path(folder.path),
      physical.utf8.elementsEqual(expected.utf8), folder.current else { return nil }
    return physical
  }

  static func relay(_ client: ProposalClient, recall: Bool) -> Bool {
    guard
      let folder = try? Folder(URL(fileURLWithPath: FileManager.default.currentDirectoryPath)),
      let physical = checkoutPath(folder, expected: client.checkout),
      client.stillRunning() else { return false }
    let sender = ProposalExchange(
      agent: client.agent, build: client.build, mode: recall ? .recall : .proposals,
      stillRunning: { folder.current && client.stillRunning() }, current: client.current)
    return relay(sender, directory: physical)
  }

  static func relay(_ sender: ProposalExchange, directory: String, prompt: GrokPrompt? = nil) -> Bool {
    guard (sender.mode == .confirmation) == (prompt != nil) else { return false }
    var pair = [Int32](repeating: -1, count: 2)
    guard socketpair(AF_UNIX, SOCK_STREAM, 0, &pair) == 0 else { return false }
    let control = FileHandle(fileDescriptor: pair[0], closeOnDealloc: true)
    let input = FileHandle(fileDescriptor: pair[1], closeOnDealloc: true)
    defer { try? control.close() }
    var timeout = timeval(tv_sec: 2, tv_usec: 500000)
    guard pair[0] >= 3, pair[1] > 3,
      fcntl(pair[0], F_SETNOSIGPIPE, 1) == 0,
      setsockopt(pair[1], SOL_SOCKET, SO_RCVTIMEO, &timeout, socklen_t(MemoryLayout<timeval>.size)) == 0,
      let pid = launch(input.fileDescriptor, directory: directory, mode: sender.mode, cancel: prompt?.writer)
    else { return false }
    try? prompt?.writer.close()
    try? input.close()
    let result = sender.serve(control)
    _ = shutdown(control.fileDescriptor, SHUT_RDWR)
    var status: Int32 = 0
    if !result { _ = kill(pid, SIGTERM) }
    while waitpid(pid, &status, 0) == -1 {
      if errno != EINTR { return false }
    }
    return result && status == 0
  }

  // fd 0 is the private socket. Only fd 3 carries client input. The engine
  // authenticates fd 0 before using either the registration or client stream.
  private static func launch(_ socket: Int32, directory: String, mode: ProposalExchange.Mode, cancel: FileHandle?)
    -> pid_t?
  {
    var actions: posix_spawn_file_actions_t?
    var attr: posix_spawnattr_t?
    guard posix_spawn_file_actions_init(&actions) == 0 else { return nil }
    defer { posix_spawn_file_actions_destroy(&actions) }
    guard posix_spawnattr_init(&attr) == 0 else { return nil }
    defer { posix_spawnattr_destroy(&attr) }
    guard posix_spawnattr_setflags(&attr, Int16(POSIX_SPAWN_CLOEXEC_DEFAULT)) == 0,
      posix_spawn_file_actions_adddup2(&actions, STDIN_FILENO, 3) == 0,
      posix_spawn_file_actions_adddup2(&actions, socket, STDIN_FILENO) == 0,
      posix_spawn_file_actions_addinherit_np(&actions, STDOUT_FILENO) == 0,
      posix_spawn_file_actions_addopen(&actions, STDERR_FILENO, "/dev/null", O_WRONLY, 0) == 0,
      posix_spawn_file_actions_addchdir_np(&actions, directory) == 0,
      let account = getpwuid(geteuid()), let home = String(validatingCString: account.pointee.pw_dir)
    else { return nil }
    if let cancel, posix_spawn_file_actions_adddup2(&actions, cancel.fileDescriptor, 4) != 0 { return nil }
    let args = [node, "--disable-sigusr1", "--disable-warning=ExperimentalWarning",
      contents + "/Resources/engine/server/cli.ts",
      mode == .desktop ? "desktop-drafts" : "lesson-proposals"]
    var argv = args.map { strdup($0) } + [nil]
    let environment = ["PATH=/usr/bin:/bin", "HOME=" + home]
    var env = environment.map { strdup($0) } + [nil]
    defer { for p in argv + env { free(p) } }
    var pid: pid_t = 0
    guard argv.dropLast().allSatisfy({ $0 != nil }), env.dropLast().allSatisfy({ $0 != nil }),
      posix_spawn(&pid, node, &actions, &attr, &argv, &env) == 0
    else { return nil }
    return pid
  }
}
