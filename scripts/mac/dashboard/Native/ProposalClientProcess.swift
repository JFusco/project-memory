import Darwin
import Foundation

// Only kernel identities for a bounded chain. No command line, environment,
// arbitrary process enumeration or program-provided identity.
struct ProposalProcess: Equatable, Sendable {
  let pid: pid_t
  let parent: pid_t
  let uid: uid_t
  let realUID: uid_t
  let born: UInt64
  let path: String
  let group: UInt32
  let terminal: UInt32?
  let foreground: UInt32

  static func read(_ pid: pid_t, allowLogin: Bool = false) -> Self? {
    let account = getuid()
    guard pid > 1, account != 0, account == geteuid() else { return nil }
    // PROC_PIDTBSDINFO can refuse Terminal's root-owned login parent.
    // Read only this exact system image through the cross-user kernel interface.
    if allowLogin, let name = processPath(pid), name == "/usr/bin/login" {
      var mib = [CTL_KERN, KERN_PROC, KERN_PROC_PID, pid]
      var info = kinfo_proc()
      var size = MemoryLayout.size(ofValue: info)
      guard sysctl(&mib, UInt32(mib.count), &info, &size, nil, 0) == 0,
        size == MemoryLayout.size(ofValue: info), processPath(pid) == name
      else { return nil }
      return loginFacts(info, pid: pid, path: name, account: account)
    }
    var info = proc_bsdinfo()
    let size = Int32(MemoryLayout.size(ofValue: info))
    guard proc_pidinfo(pid, PROC_PIDTBSDINFO, 0, &info, size) == size,
      info.pbi_pid == UInt32(pid), let parent = pid_t(exactly: info.pbi_ppid),
      info.pbi_uid == account, info.pbi_ruid == account,
      info.pbi_svuid == info.pbi_uid,
      info.pbi_start_tvsec > 0, info.pbi_start_tvusec < 1_000_000,
      info.pbi_flags & UInt32(PROC_FLAG_INEXIT | PROC_FLAG_TRACED) == 0,
      info.pbi_status != UInt32(SZOMB), let name = processPath(pid)
    else { return nil }
    let tty = UInt32(PROC_FLAG_CONTROLT | PROC_FLAG_CTTY)
    let attached = info.pbi_flags & tty == tty && info.e_tdev != UInt32.max
    return Self(
      pid: pid, parent: parent, uid: info.pbi_uid, realUID: info.pbi_ruid,
      born: info.pbi_start_tvsec * 1_000_000 + info.pbi_start_tvusec,
      path: name, group: info.pbi_pgid, terminal: attached ? info.e_tdev : nil,
      foreground: info.e_tpgid)
  }

  private static func processPath(_ pid: pid_t) -> String? {
    var path = [CChar](repeating: 0, count: 4096)
    guard proc_pidpath(pid, &path, UInt32(path.count)) > 0,
      let name = String(validatingCString: path), name.hasPrefix("/")
    else { return nil }
    return name
  }

  static func loginFacts(_ info: kinfo_proc, pid: pid_t, path: String, account: uid_t) -> Self? {
    let process = info.kp_proc, details = info.kp_eproc
    let uid = details.e_ucred.cr_uid, real = details.e_pcred.p_ruid
    let start = process.p_un.__p_starttime
    guard pid > 1, process.p_pid == pid, account != 0, path == "/usr/bin/login",
      uid == account || uid == 0, real == account || (uid == 0 && real == 0),
      details.e_pcred.p_svuid == uid,
      start.tv_sec > 0, (0..<1_000_000).contains(start.tv_usec),
      process.p_flag & (P_WEXIT | P_TRACED) == 0, process.p_stat != SZOMB,
      let group = UInt32(exactly: details.e_pgid)
    else { return nil }
    let attached = process.p_flag & P_CONTROLT != 0
      && details.e_flag & EPROC_CTTY != 0 && details.e_tdev != -1
    return Self(pid: pid, parent: details.e_ppid, uid: uid, realUID: real,
      born: UInt64(start.tv_sec) * 1_000_000 + UInt64(start.tv_usec), path: path,
      group: group, terminal: attached ? UInt32(bitPattern: details.e_tdev) : nil,
      foreground: UInt32(bitPattern: details.e_tpgid))
  }

  func current() -> Bool { Self.read(pid, allowLogin: path == "/usr/bin/login") == self }
}

// Match the actual cwd vnode, not a workspace string in a launch request.
// A client at its config directory and a child at an approved project differ.
struct ProposalDirectory: Equatable, Sendable {
  let path: String
  let device: UInt32
  let inode: UInt64
  let birth: timespec

  static func == (lhs: Self, rhs: Self) -> Bool {
    lhs.path.utf8.elementsEqual(rhs.path.utf8) && lhs.device == rhs.device
      && lhs.inode == rhs.inode && lhs.birth.tv_sec == rhs.birth.tv_sec
      && lhs.birth.tv_nsec == rhs.birth.tv_nsec
  }

  static func capture() -> Self? {
    guard let current = getcwd(nil, 0) else { return nil }
    defer { free(current) }
    var info = stat()
    var named = stat()
    var fs = statfs()
    guard let path = String(validatingCString: current), path != "/",
      ProposalImage.resolve(path)?.utf8.elementsEqual(path.utf8) == true,
      stat(".", &info) == 0, lstat(path, &named) == 0, statfs(".", &fs) == 0,
      fs.f_flags & UInt32(MNT_LOCAL) != 0, info.st_mode & S_IFMT == S_IFDIR,
      info.st_dev == named.st_dev, info.st_ino == named.st_ino
    else { return nil }
    return Self(
      path: path, device: UInt32(bitPattern: info.st_dev), inode: info.st_ino,
      birth: info.st_birthtimespec)
  }

  func matches(_ pid: pid_t) -> Bool {
    var dirs = proc_vnodepathinfo()
    let size = Int32(MemoryLayout.size(ofValue: dirs))
    guard proc_pidinfo(pid, PROC_PIDVNODEPATHINFO, 0, &dirs, size) == size else { return false }
    let cwd = dirs.pvi_cdir.vip_vi.vi_stat
    return cwd.vst_dev == device && cwd.vst_ino == inode
      && cwd.vst_birthtime == birth.tv_sec && cwd.vst_birthtimensec == birth.tv_nsec
  }
}
