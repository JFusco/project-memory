import AppKit
import WebKit

@main @MainActor struct Smoke {
  static let host = Dashboard()
  static let args = CommandLine.arguments
  static let root = URL(fileURLWithPath: args[2])
  static func main() {
    let app = NSApplication.shared
    app.setActivationPolicy(.regular)
    host.bundleRoot = URL(fileURLWithPath: args[1]).deletingLastPathComponent()
    host.picker = { key in
      root.appendingPathComponent(
        ["project": "Calendar", "saved": "Saved", "activity": "Activity"][key]!)
    }
    app.delegate = host
    Task {
      do {
        try await check()
        print("PASS Mac checks")
        exit(0)
      } catch {
        print("FAILED", error.localizedDescription)
        exit(1)
      }
    }
    app.run()
  }
  @discardableResult static func js(_ s: String) async throws -> String {
    let any = try await host.web.evaluateJavaScript("String(" + s + ")")
    return any as! String
  }
  static func pause(_ ms: Int = 400) async throws { try await Task.sleep(for: .milliseconds(ms)) }
  static func ready() async throws {
    for _ in 0..<100 {
      if let web = host.web, !web.isLoading,
        (try? await js("!!document.querySelector('h1')")) == "true"
      {
        return
      }
      try await pause(100)
    }
    if host.web != nil {
      print(
        "state", try await js("document.body?.innerText.slice(0,300)"), try await js("typeof visit")
      )
    }
    throw Refusal.invalid
  }
  static func press(_ action: String) async throws {
    try await js("document.querySelector('[data-action=\"" + action + "\"]').click()")
    try await ready()
  }
  static func expect(_ value: String) async throws {
    let text = try await js("document.body.innerText")
    if !text.contains(value) {
      print("missing", value, text.prefix(850))
      throw Refusal.invalid
    }
  }
  static func capture(_ name: String) async throws {
    try await pause(410)
    let overflow = try await js(
      "Array.from(document.querySelectorAll('.sheet,.sidebar,.panel,td,th,.bar')).filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className+' '+x.tagName)"
    )
    if overflow != "" {
      print("overflow", overflow)
      throw Refusal.invalid
    }
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture")
    process.arguments = [
      "-x", "-o", "-l", String(host.window.windowNumber), args[3] + "/" + name + ".png",
    ]
    try process.run()
    process.waitUntilExit()
    if process.terminationStatus != 0 { throw Refusal.invalid }
    print("captured", name)
  }
  static func check() async throws {
    try await ready()
    try await expect("Choose project")
    try await js("document.getElementById('picker').click()")
    try await ready()
    try await press("saved")
    try await press("1")
    try await expect("Calendar review")
    try await js(
      "Array.from(document.querySelectorAll('.task')).find(b=>b.innerText.includes('Calendar review')).click()"
    )
    try await ready()
    try await expect("Check month end.")
    try await capture("saved-tasks")
    try await js(
      "Array.from(document.querySelectorAll('.task')).find(b=>b.innerText.includes('Keyboard')).click()"
    )
    try await ready()
    try await expect("Check the <button> label.")
    try await press("3")
    try await press("activity")
    try await capture("setup")
    try await press("0")
    try await expect("11 events")
    try await expect("2 clients")
    try await capture("overview")
    try await press("2")
    try await expect("1 recipient")
    try await expect("Codex · app unknown")
    try await capture("connections")
    try await js("$('togglepal').click(),place(1090,680),$('togglepal').click()")
    host.window.setContentSize(NSSize(width: 880, height: 640))
    try await pause()
    try await js("$('togglepal').click()")
    let fits = try await js(
      "pal.getBoundingClientRect().right<=innerWidth && pal.getBoundingClientRect().bottom<=innerHeight"
    )
    guard fits == "true" else { throw Refusal.invalid }
    try await js("$('togglepal').click()")
    try await js(
      "$('picker').click(),document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))")
    guard try await js("document.activeElement.id") == "picker" else { throw Refusal.invalid }
    try await capture("compact")
    try await press("0")
    try await capture("compact-overview")
    try await press("theme")
    try await press("4")
    try await expect("Clients with saved access")
    try await expect("Codex Desktop")
    try await expect("Cursor")
    try await expect("Skipped")
    try await capture("light")
    try await press("close")
    try await expect("Choose project")
    try await boundaries()
  }
  static func boundaries() async throws {

    try await ready()
    try await js("document.getElementById('picker').click()")
    try await ready()
    try await press("saved")
    try await press("same")
    try await expect("Both views use the same folder.")
    try await press("2")
    try await expect("No events recorded")
    try await press("3")
    try await press("activity")
    try await press("1")
    try await expect("Calendar review")
    let position = try await js("$('picker').offsetTop")
    try await js(
      "post('catalog',{generation,source:'invalid'}).then(()=>window.invalid=false,()=>window.invalid=true),undefined"
    )
    try await js(
      "fetch('data:text/plain,blocked').then(()=>window.allowed=true,()=>window.allowed=false),undefined"
    )
    try await pause()
    let checks = try await js("window.invalid===true && window.allowed===false")
    guard checks == "true" else { throw Refusal.invalid }
    print("invalid requests and fetch refused")
    try await js("location.href='pm-app://local/clients.js'")
    try await pause()
    guard host.web.url == LocalAssets.entry else { throw Refusal.invalid }
    try await js("document.querySelector('.task').click()")
    try await ready()
    try await expect("Next step")
    let saved = root.appendingPathComponent("Saved")
    let file = try FileManager.default.contentsOfDirectory(
      at: saved, includingPropertiesForKeys: nil
    ).first { $0.pathExtension == "sqlite" }!
    let db = Process()
    let pipe = Pipe()
    let reply = Pipe()
    db.executableURL = URL(fileURLWithPath: "/usr/bin/sqlite3")
    db.arguments = [file.path]
    db.standardInput = pipe
    db.standardOutput = reply
    try db.run()
    pipe.fileHandleForWriting.write(Data("BEGIN EXCLUSIVE;\n.print lock\n".utf8))
    guard reply.fileHandleForReading.availableData.count > 0 else { throw Refusal.invalid }
    try await press("refresh")
    try await expect("Retry")
    try await expect("busy")
    try pipe.fileHandleForWriting.close()
    db.waitUntilExit()
    try await press("refresh")
    try await expect("Choose a task")
    let other = root.appendingPathComponent("Moved")
    let activity = root.appendingPathComponent("Activity")
    try FileManager.default.moveItem(at: activity, to: other)
    try await press("2")
    try await expect("Can’t read this folder")
    try await expect("1 recipient")
    try FileManager.default.moveItem(at: other, to: activity)
    let git = Process()
    let project = root.appendingPathComponent("Calendar")
    git.executableURL = URL(fileURLWithPath: "/usr/bin/git")
    git.arguments = [
      "-C", project.path, "-c", "user.name=Fixture", "-c", "user.email=demo@example.org", "-c",
      "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false", "commit", "--allow-empty", "-qm",
      "fixture",
    ]
    try git.run()
    git.waitUntilExit()
    try await press("1")
    try await expect("The project changed.")
    try await press("refresh")
    try await expect("Calendar review")
    let next = try await js("$('picker').offsetTop")
    guard next == position else { throw Refusal.invalid }
    try FileManager.default.moveItem(at: project, to: other)
    try FileManager.default.createDirectory(at: project, withIntermediateDirectories: false)
    try await press("refresh")
    try await expect("The project changed.")
    try FileManager.default.moveItem(at: project, to: root.appendingPathComponent("Empty"))
    try FileManager.default.moveItem(at: other, to: project)
    let old = host.web!
    host.webViewWebContentProcessDidTerminate(old)
    try await pause()
    try await ready()
    try await expect("Choose project")
    guard host.web !== old else { throw Refusal.invalid }
    let clean = try await js("!document.body.innerText.includes('Calendar')")
    guard clean == "true" else { throw Refusal.invalid }
    print("refusals, lock, checkout, picker and content loss verified")
  }
}
