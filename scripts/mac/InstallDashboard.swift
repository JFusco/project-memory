import Darwin
import Foundation

@main struct InstallDashboard {
  static func main() {
    umask(0o077)
    do {
      let args = CommandLine.arguments
      guard args.count == 3 else { throw InstallationError.refused }
      let source = URL(fileURLWithPath: args[1])
      let expected = args[2]
      guard try verifiedHash(source) == expected else { throw InstallationError.refused }
      let applications = URL(fileURLWithPath: "/Applications", isDirectory: true)
      let support = URL.applicationSupportDirectory.appendingPathComponent(
        dashboardID, isDirectory: true)
      _ = try FileIdentity.directory(applications, owned: false)
      _ = try FileIdentity.directory(support.deletingLastPathComponent())
      if mkdir(support.path, 0o700) != 0 && errno != EEXIST { throw InstallationError.refused }
      _ = try FileIdentity.directory(support, privateMode: true)
      let destination = applications.appendingPathComponent(dashboardName, isDirectory: true)
      let record = support.appendingPathComponent("installation.json")
      let folder = applications.appendingPathComponent(
        ".project-memory-" + UUID().uuidString, isDirectory: true)
      guard mkdir(folder.path, 0o700) == 0 else { throw InstallationError.refused }
      print("Staging folder \(folder.path)")
      let stageID = try FileIdentity.directory(folder, privateMode: true)
      let staged = folder.appendingPathComponent(dashboardName, isDirectory: true)
      try FileManager.default.copyItem(at: source, to: staged)
      try DashboardExchange(destination: destination, staged: staged, receipt: record).install(
        expected)
      guard (try? FileIdentity.directory(folder, privateMode: true)) == stageID,
        rmdir(folder.path) == 0
      else { throw InstallationError.recoveryRequired }
      print("Verified \(destination.path)")
    } catch InstallationError.recoveryRequired {
      print("Recovery required. Keep the staging folder and installation record unchanged and compare paths, owners and signatures before retrying.")
      exit(2)
    } catch {
      print("Installation stopped. Check Applications and any staging folder before retrying.")
      exit(1)
    }
  }
}
