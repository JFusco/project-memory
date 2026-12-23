import Darwin
import Foundation
import Security

// The app created the socketpair, then passed its engine end through Node.
// Compare the last peer reported by the kernel before and after a fresh
// challenge and again on each decision. Return the full audit token.
enum LessonPeer {
  static func permitted() -> Bool {
    let node = getppid()
    var token = audit_token_t()
    var size = socklen_t(MemoryLayout.size(ofValue: token))
    guard node > 1, anonymousStream(),
      getsockopt(STDIN_FILENO, SOL_LOCAL, LOCAL_PEERTOKEN, &token, &size) == 0,
      size == MemoryLayout.size(ofValue: token), token.val.1 == geteuid(),
      token.val.5 > 1, child(node, of: token.val.5),
      let executable = path(getpid()), executable.hasSuffix(".app/Contents/MacOS/ProjectMemory")
    else { return false }

    let bundle = String(executable.dropLast("/Contents/MacOS/ProjectMemory".count))
    let helper = bundle + "/Contents/Helpers/node"
    let audit = Data(bytes: &token, count: Int(size))
    var checker: SecCode?
    guard path(node) == helper, peerPath(&token) == executable,
      let peer = guest(kSecGuestAttributeAudit, audit),
      SecCodeCopySelf([], &checker) == errSecSuccess, let checker, CFEqual(peer, checker),
      let engine = guest(kSecGuestAttributePid, NSNumber(value: node)),
      let location = try? LessonLocation(bundle),
      let identity = hostIdentity(checker, executable: executable),
      let appRule = requirement(bundle, executable: executable, host: identity.hash),
      let nodeRule = requirement(helper, executable: helper, host: nil),
      SecCodeCheckValidity(checker, [], appRule) == errSecSuccess,
      SecCodeCheckValidity(peer, [], appRule) == errSecSuccess,
      SecCodeCheckValidity(engine, [], nodeRule) == errSecSuccess
    else { return false }

    // Recheck the live chain after signature validation. Parent exit, exec,
    // a different copy of the bundle or a stale peer must all fail closed.
    guard location.accepts(sealed: identity.sealed, hash: identity.hash),
      getppid() == node && child(node, of: token.val.5)
      && path(node) == helper && peerPath(&token) == executable && path(getpid()) == executable
    else { return false }
    do {
      try FileHandle.standardOutput.write(contentsOf: audit)
      return true
    } catch { return false }
  }

  private static func anonymousStream() -> Bool {
    var kind: Int32 = 0
    var size = socklen_t(MemoryLayout.size(ofValue: kind))
    guard getsockopt(STDIN_FILENO, SOL_SOCKET, SO_TYPE, &kind, &size) == 0,
      kind == SOCK_STREAM
    else { return false }
    for remote in [false, true] {
      var address = sockaddr_un()
      var length = socklen_t(MemoryLayout.size(ofValue: address))
      let result = withUnsafeMutablePointer(to: &address) {
        $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
          remote ? getpeername(STDIN_FILENO, $0, &length) : getsockname(STDIN_FILENO, $0, &length)
        }
      }
      guard result == 0, Int32(address.sun_family) == AF_UNIX, address.sun_path.0 == 0
      else { return false }
    }
    return true
  }

  private static func child(_ pid: pid_t, of creator: UInt32) -> Bool {
    var info = proc_bsdinfo()
    let size = Int32(MemoryLayout.size(ofValue: info))
    return proc_pidinfo(pid, PROC_PIDTBSDINFO, 0, &info, size) == size
      && info.pbi_pid == UInt32(pid) && info.pbi_ppid == creator && info.pbi_uid == geteuid()
  }

  private static func path(_ pid: pid_t) -> String? {
    var buffer = [CChar](repeating: 0, count: 4096)
    guard proc_pidpath(pid, &buffer, UInt32(buffer.count)) > 0 else { return nil }
    return canonical(String(validatingCString: buffer))
  }

  private static func peerPath(_ token: inout audit_token_t) -> String? {
    var buffer = [CChar](repeating: 0, count: 4096)
    guard proc_pidpath_audittoken(&token, &buffer, UInt32(buffer.count)) > 0 else { return nil }
    return canonical(String(validatingCString: buffer))
  }

  private static func canonical(_ path: String?) -> String? {
    guard let path, path.hasPrefix("/"), let resolved = realpath(path, nil) else { return nil }
    defer { free(resolved) }
    return String(validatingCString: resolved)
  }

  private static func guest(_ key: CFString, _ value: Any) -> SecCode? {
    var code: SecCode?
    let attributes = [key as String: value] as CFDictionary
    guard SecCodeCopyGuestWithAttributes(nil, attributes, [], &code) == errSecSuccess
    else { return nil }
    return code
  }

  // Derive the expected identity from the running validator, never the peer.
  // Bind it back to both dynamic instances with the exact CDHash requirement.
  private static func hostIdentity(_ checker: SecCode, executable: String)
    -> (hash: String, sealed: String)?
  {
    var image: SecStaticCode?
    var dictionary: CFDictionary?
    guard SecCodeCheckValidity(checker, [], nil) == errSecSuccess,
      SecCodeCopyStaticCode(checker, [], &image) == errSecSuccess, let image,
      SecCodeCopySigningInformation(image, SecCSFlags(rawValue: kSecCSSigningInformation),
        &dictionary) == errSecSuccess,
      let fields = dictionary as? [String: Any],
      fields[kSecCodeInfoIdentifier as String] as? String == dashboardID,
      let main = fields[kSecCodeInfoMainExecutable as String] as? URL,
      main.isFileURL, canonical(main.path) == executable,
      let info = fields[kSecCodeInfoPList as String] as? [String: Any],
      info["CFBundleIdentifier"] as? String == dashboardID,
      info["CFBundleExecutable"] as? String == "ProjectMemory",
      let sealed = info["ProjectMemoryBuildPathSHA256"] as? String,
      let hash = fields[kSecCodeInfoUnique as String] as? Data, hash.count == 20
    else { return nil }
    return (hash.map { String(format: "%02x", $0) }.joined(), sealed)
  }

  private static func requirement(_ image: String, executable: String, host: String?) -> SecRequirement? {
    let app = host != nil
    var flags = SecCSFlags(rawValue: kSecCSStrictValidate | kSecCSCheckAllArchitectures
      | kSecCSRestrictSymlinks).union(.noNetworkAccess)
    if app {
      flags.formUnion(SecCSFlags(rawValue: kSecCSCheckNestedCode | kSecCSRestrictToAppLike))
    }
    var code: SecStaticCode?
    var dictionary: CFDictionary?
    let url = URL(fileURLWithPath: image, isDirectory: app)
    guard SecStaticCodeCreateWithPath(url as CFURL, [], &code) == errSecSuccess, let code,
      SecStaticCodeCheckValidity(code, flags, nil) == errSecSuccess,
      SecCodeCopySigningInformation(code, SecCSFlags(rawValue: kSecCSSigningInformation),
        &dictionary) == errSecSuccess,
      let fields = dictionary as? [String: Any],
      let main = fields[kSecCodeInfoMainExecutable as String] as? URL,
      main.isFileURL, canonical(main.path) == executable,
      let hash = fields[kSecCodeInfoUnique as String] as? Data, hash.count == 20
    else { return nil }
    let hex = hash.map { String(format: "%02x", $0) }.joined()
    if let host, host != hex { return nil }
    let rule = "cdhash H\"\(hex)\""
    var requirement: SecRequirement?
    guard SecRequirementCreateWithString(rule as CFString, [], &requirement) == errSecSuccess
    else { return nil }
    return requirement
  }
}
