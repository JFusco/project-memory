import Foundation

// Compile a tiny executable in a fresh fixture directory. Never sign an installed app.
struct AdHocApp {
  let app, contents, binary: URL
  private let scratch: URL

  init(in root: URL, name: String, metadata: [String: String], directories: [String]) throws {
    let files = FileManager.default
    scratch = root.appendingPathComponent("AdHoc-" + name)
    try files.createDirectory(at: scratch, withIntermediateDirectories: false)
    app = scratch.appendingPathComponent(name + ".app")
    contents = app.appendingPathComponent("Contents")
    binary = contents.appendingPathComponent("MacOS/" + name)
    for directory in ["MacOS"] + directories {
      try files.createDirectory(
        at: contents.appendingPathComponent(directory), withIntermediateDirectories: true)
    }
    var plist = metadata
    plist["CFBundlePackageType"] = "APPL"
    plist["CFBundleName"] = name
    try PropertyListSerialization.data(fromPropertyList: plist, format: .xml, options: 0)
      .write(to: contents.appendingPathComponent("Info.plist"))
    try Data("int main(void) { return 0; }\n".utf8).write(
      to: scratch.appendingPathComponent("main.c"))
    try run("/usr/bin/clang", ["main.c", "-o", binary.path])
  }

  func sign(executables: [URL], resources: [URL] = []) throws {
    try run("/usr/bin/codesign", ["--force", "--sign", "-", "--timestamp=none", app.path])
    try run("/usr/bin/codesign", ["--verify", "--strict", app.path])
    let seal = contents.appendingPathComponent("_CodeSignature/CodeResources")
    let files = [contents.appendingPathComponent("Info.plist"), binary, seal]
    for url in files + executables + resources {
      let info = try url.resourceValues(forKeys: [.isRegularFileKey, .fileSizeKey])
      guard info.isRegularFile == true, (info.fileSize ?? 0) > 0 else { throw Refusal.invalid }
    }
    for file in [binary] + executables {
      guard FileManager.default.isExecutableFile(atPath: file.path) else { throw Refusal.invalid }
    }
  }

  private func run(_ executable: String, _ arguments: [String]) throws {
    let process = Process()
    process.currentDirectoryURL = scratch
    process.executableURL = URL(fileURLWithPath: executable)
    process.arguments = arguments
    process.environment = ["PATH": "/usr/bin:/bin", "HOME": scratch.path, "TMPDIR": scratch.path]
    try process.run()
    process.waitUntilExit()
    guard process.terminationStatus == 0 else { throw Refusal.invalid }
  }
}
