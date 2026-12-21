import Darwin
import Foundation

@main struct InstallCheck {
  static func main() throws {
    umask(0o077)
    let base = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
    let fm = FileManager.default
    func write(_ text: String, _ at: URL) throws {
      try fm.createDirectory(at: at, withIntermediateDirectories: true)
      try Data(text.utf8).write(to: at.appendingPathComponent("payload"))
    }
    func contents(_ at: URL) throws -> String {
      try String(contentsOf: at.appendingPathComponent("payload"), encoding: .utf8)
    }
    for scenario in [
      "first", "replace", "foreign", "different", "changed", "no-record", "owner", "create-race",
      "invalid", "unsupported", "verify", "receipt", "first-verify", "first-receipt", "substitute",
      "link", "receipt-mode", "post-save-mode", "exchange-link",
    ] {
      let dir = base.appendingPathComponent(scenario)
      let dest = dir.appendingPathComponent(dashboardName)
      let record = dir.appendingPathComponent("installation.json")
      let stage = dir.appendingPathComponent("stage").appendingPathComponent(dashboardName)
      let old = dir.appendingPathComponent("prior")
      let first = scenario.hasPrefix("first") || scenario == "create-race"
      try write("new", stage)
      if !first {
        try write("old", dest)
        if scenario != "no-record" { try Receipt(dest, "old").save(record) }
      }
      var job = DashboardExchange(
        destination: dest, staged: stage, receipt: record, verify: contents)
      switch scenario {
      case "foreign": try Receipt(dest, "different").save(record)
      case "different": try Receipt(old, "old").save(record)
      case "changed": try write("changed", dest)
      case "owner":
        var json =
          try JSONSerialization.jsonObject(with: Data(contentsOf: record)) as! [String: Any]
        json["owner"] = getuid() + 1
        try JSONSerialization.data(withJSONObject: json).write(to: record)
      case "create-race":
        job.move = { a, b, flags in
          try write("foreign", dest)
          try DashboardExchange.exchange(a, b, flags)
        }
      case "unsupported", "invalid":
        job.move = { _, _, _ in
          throw NSError(
            domain: NSPOSIXErrorDomain, code: Int(scenario == "invalid" ? EINVAL : ENOTSUP))
        }
      case "receipt", "first-receipt": job.save = { _, _ in throw InstallationError.refused }
      case "receipt-mode", "post-save-mode":
        job.save = { next, url in
          if scenario == "post-save-mode" { try next.save(url) }
          precondition(chmod(url.path, 0o644) == 0)
          if scenario == "receipt-mode" { throw InstallationError.refused }
        }
      case "verify", "first-verify":
        job.verify = { url in
          let value = try contents(url)
          if url == dest && value == "new" { throw InstallationError.refused }
          return value
        }
      case "substitute":
        job.move = { a, b, flags in
          try fm.moveItem(at: dest, to: old)
          try write("unexpected", dest)
          try DashboardExchange.exchange(a, b, flags)
        }
      case "link":
        try fm.moveItem(at: dest, to: old)
        try fm.createSymbolicLink(at: dest, withDestinationURL: old)
      case "exchange-link":
        try fm.createSymbolicLink(at: old, withDestinationURL: stage.deletingLastPathComponent())
      default: break
      }
      let receiptBefore = try? Data(contentsOf: record)
      let success = scenario == "first" || scenario == "replace"
      do {
        if scenario == "exchange-link" {
          try DashboardExchange.exchange(
            old.appendingPathComponent(dashboardName), dest, UInt32(RENAME_SWAP))
        } else {
          try job.install("new")
        }
        precondition(success, scenario)
      } catch {
        if success {
          print(scenario, error)
          throw error
        }
        switch scenario {
        case "substitute", "receipt-mode", "post-save-mode":
          precondition(error as? InstallationError == .recoveryRequired, scenario)
        case "receipt", "verify", "first-verify", "first-receipt", "exchange-link":
          precondition(error as? InstallationError == .refused, scenario)
        default: break
        }
      }
      if success {
        let hash = try contents(dest)
        let read = try Receipt.read(record)
        precondition(hash == "new" && read == Receipt(dest, "new"))
      } else {
        let after = try? Data(contentsOf: record)
        if scenario == "post-save-mode" {
          let written = try JSONDecoder().decode(Receipt.self, from: Data(contentsOf: record))
          precondition(written == Receipt(dest, "new"))
        } else {
          precondition(receiptBefore == after)
        }
        let payload = try? contents(dest)
        if scenario == "substitute" {
          let a = try contents(stage)
          let b = try contents(old)
          precondition(payload == "new" && a == "unexpected" && b == "old")
        } else if scenario == "receipt-mode" || scenario == "post-save-mode" {
          let retained = try contents(stage)
          precondition(payload == "new" && retained == "old")
        } else if scenario == "exchange-link" {
          let retained = try contents(stage)
          precondition(payload == "old" && retained == "new")
        } else if scenario == "create-race" {
          precondition(payload == "foreign")
        } else if first {
          precondition(!fm.fileExists(atPath: dest.path))
        } else {
          precondition(payload == (scenario == "changed" ? "changed" : "old"))
        }
        if ["receipt", "verify", "first-receipt", "first-verify"].contains(scenario) {
          let retained = try contents(stage)
          precondition(retained == "new")
        }
      }
      print("passed", scenario)
    }
    if CommandLine.arguments.count == 4 {
      let source = URL(fileURLWithPath: CommandLine.arguments[2])
      let staged = base.appendingPathComponent("actual-stage").appendingPathComponent(dashboardName)
      let dest = base.appendingPathComponent(dashboardName)
      let job = DashboardExchange(
        destination: dest, staged: staged, receipt: base.appendingPathComponent("record"))
      let hash = CommandLine.arguments[3]
      try fm.createDirectory(
        at: staged.deletingLastPathComponent(), withIntermediateDirectories: true)
      for _ in 0..<2 {
        try fm.copyItem(at: source, to: staged)
        try job.install(hash)
      }
      try Data("changed".utf8).write(
        to: dest.appendingPathComponent("Contents/Resources/Web/index.html"))
      guard (try? verifiedHash(dest)) == nil else { throw InstallationError.refused }
      print("Signed install, replacement and modified resource check passed")
    }
  }
}
