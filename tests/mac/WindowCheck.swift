import AppKit
import WebKit

@main @MainActor struct Smoke {
  static let host = Dashboard()
  static let editor = InstallationProbe()
  static let buildLauncher = InstallationProbe()
  static let codexDesktop = InstallationProbe()
  static let args = CommandLine.arguments
  static let root = URL(fileURLWithPath: args[2])
  static var cancelNextChoice = false
  static var useLessons = false
  static var projectFixture = "Calendar"
  static func main() {
    if args.dropFirst().first == "--check-lesson-host" {
      guard args.count == 2 else { exit(1) }
      exit(LessonPeer.permitted() ? 0 : 1)
    }
    guard approvedInputs() else { exit(2) }
    if args[8] == "grok-preview" { GrokPreviewCheck.run() }
    let app = NSApplication.shared
    if args[8] == "regular" {
      GrokConfirmationCheck.check()
      ProposalConfirmationCheck.check()
    }
    app.setActivationPolicy(.regular)
    host.overviewHome = root.appendingPathComponent("OverviewHome").path
    host.cursorInstallation = { [editor] in editor.check() }
    host.grokBuildInstallation = { [buildLauncher] in buildLauncher.check() }
    host.codexDesktopInstallation = { [codexDesktop] in codexDesktop.check() }
    host.picker = { key in
      guard approvedInputs() else { exit(2) }
      if cancelNextChoice {
        cancelNextChoice = false
        return nil
      }
      if useLessons && (key == "project" || key == "saved") {
        return URL(fileURLWithPath: args[key == "project" ? 4 : 5])
      }
      return root.appendingPathComponent(
        ["project": projectFixture, "saved": "Saved", "activity": "Activity"][key]!)
    }
    app.delegate = host
    Task {
      do {
        if args[8] == "connections" { try await connectionPanelCheck() }
        else if args[8] == "remembered" { try await rememberedCheck() }
        else if args[8] == "timeout" { try await deadlineCheck() }
        else if args[8] == "unassigned" { try await unassignedCheck() }
        else if args[8] == "unassigned-confirm" { try await unassignedConfirmSave() }
        else if args[8] == "unassigned-save" { try await unassignedSaveCheck() }
        else if args[8] != "regular" { try await measurementCheck() }
        else { try await check() }
        print("PASS Mac checks")
        exit(0)
      } catch {
        print("FAILED Mac window check")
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
        (try? await js("!!document.querySelector('#screen h1') && !document.querySelector('#screen[aria-busy=true]')")) == "true"
      {
        return
      }
      try await pause(100)
    }
    print("View did not become ready")
    throw Refusal.invalid
  }
  static func press(_ action: String) async throws {
    try await click("[data-action='\(action)']")
  }
  static func expect(_ value: String, file: StaticString = #fileID, line: UInt = #line) async throws {
    let text = try await js("document.body.innerText")
    if !text.contains(value) {
      print("Expected content missing", file, line)
      throw Refusal.invalid
    }
  }
  static func capture(_ name: String) async throws {
    try await pause(410)
    let overflow = try await js(
      "Array.from(document.querySelectorAll('.sheet,.sidebar,.panel,td,th,.bar')).filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className+' '+x.tagName)"
    )
    if overflow != "" {
      print("Layout overflow", name, overflow)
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
    try CursorFixture().testInstallations(in: root)
    try CodexDesktopFixture().testInstallations(in: root)
    try await ready()
    try await screen("All projects", selected: "")
    try await verify("!document.querySelector('[data-action=theme]') && !labels.project")
    try await click("#primary [data-action='4']")
    try await screen("Connections", selected: "")
    try await expect("Atlas")
    try await verify("snapshot.projects.automatic.length === 1 && !snapshot.projects.incomplete")
    try await click("#primary [data-action='0']")
    try await openLessonsFromHome()
    try await screen("Lessons")
    try await sourcesMenuCheck()
    try await firstLaunch()
    try await press("saved")
    try await proposalSettingsCheck()
    try await press("1")
    try await expect("Calendar review")
    try await lateProjectRead()
    for (name, next) in [
      ("Calendar review", "Check month end."),
      ("Keyboard navigation", "Check the <button> label."),
      ("Weekend reminders", "Test the Monday schedule."),
    ] {
      try await js(
        "Array.from(document.querySelectorAll('.task')).find(b=>b.innerText.includes('\(name)')).click()"
      )
      try await ready()
      try await expect(next)
      if name == "Calendar review" { try await capture("saved-tasks") }
    }
    try await openProjectSettings()
    try await press("activity")
    try await capture("project-settings")
    try await compareProjects()
    try await press("1")
    try await press("lesson-reports")
    try await screen("Task reports", selected: "Saved tasks")
    try await expect("Private reports unsupported")
    try await projectLinks()
    try await press("2")
    try await expect("1 recipient")
    try await expect("Codex CLI")
    try await expect("Codex Desktop")
    try await capture("connections")
    try await clientsWithProject()
    try await activityCheck()
    try await press("2")
    host.window.setContentSize(NSSize(width: 880, height: 640))
    try await pause()
    try await js(
      "$('picker').click(),document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))")
    guard try await js("document.activeElement.id") == "picker" else { throw Refusal.invalid }
    try await capture("compact")
    try await compactInstallations("compact")
    try await press("6")
    try await capture("compact-lessons")
    try await press("2")
    try await click("#client-health > summary")
    try await expect("Saved access")
    try await expect("Codex Desktop")
    try await expect("Cursor")
    try await expect("Skipped")
    try await capture("compact-access")
    try await compactClients()
    try await openActivity()
    try await capture("compact-activity")
    try await press("pane-1")
    try await capture("compact-timeline")
    try await checkSelects(1)
    try await press("pane-0")
    try await focusBadge("Claude Code", count: 6)
    try await correctSearch()
    try await verify("!document.body.classList.contains('light')")
    try await closeProject()
    try await verify("!document.body.innerText.includes('Calendar')")
    try await click("#picker")
    try await screen("Lessons")
    try await openProjectSettings()
    try await changeProjectFromClients()
    try await expect("Choose project")
    try await boundaries()
    try await openLessonsFromHome()
    try await click("#picker")
    try await screen("Lessons")
    try await compactSidebar()
    try await closeProject()
    try await lessonScreen()
    try await LessonPanelCheck.verify(shots: URL(fileURLWithPath: args[3]))
    try await cancelledReviewCheck()
  }
  static func focusEvents(_ client: String, count: Int) async throws {
    try await verify(
      """
      document.querySelector('.scope').textContent.startsWith('Reminders / Focus / \(client) · ') &&
      document.querySelectorAll('.event').length === \(count) &&
      Array.from(document.querySelectorAll('.event')).every(row =>
        row.querySelector('span:first-child small').textContent === '\(client)' &&
        row.querySelector('span:nth-child(2) small').textContent === 'Reminders / Focus')
      """)
  }
  static func focusBadge(_ client: String, count: Int) async throws {
    let action = try await js(
      """
      Array.from(document.querySelectorAll('[data-action^=scope-agent]')).find(b =>
        b.closest('.worktree').querySelector('[data-action^=scope-tree]').textContent.startsWith('Reminders') &&
        b.closest('.membership').querySelector('[data-action^=scope-task]').textContent.startsWith('Focus') &&
        b.firstChild.textContent === '\(client)' && b.querySelector('small').textContent === '\(count)'
      )?.dataset.action
      """)
    try await press(action)
    try await focusEvents(client, count: count)
  }
  static func correctSearch() async throws {
    try await js("$('words').value='***'")
    try await press("find")
    try await focusEvents("Claude Code", count: 6)
    try await verify(
      """
      $('words').value === '***' && $('words').getAttribute('aria-invalid') === 'true' &&
      $('words').getAttribute('aria-describedby') === 'search-hint' &&
      $('search-hint').textContent === 'Enter at least one letter or number.'
      """)
    try await capture("compact-search-hint")
    try await verify(
      """
      [$('search-hint'), document.querySelector('.scope')].every(el =>
        el.clientHeight > 0 && el.scrollWidth <= el.clientWidth &&
        el.getBoundingClientRect().right <= innerWidth)
      """)
    try await js(
      "$('words').value='focus',$('words').dispatchEvent(new Event('input',{bubbles:true}))")
    try await verify("!$('words').hasAttribute('aria-invalid') && !$('search-hint').textContent")
    try await press("find")
    try await focusEvents("Claude Code", count: 4)
  }
  static func activityCheck() async throws {
    try await openActivity()
    try await expect("Reminders")
    try await expect("Focus")
    let totals = try await js(
      "Array.from(document.querySelectorAll('.composition .legend strong')).map(e=>e.innerText)")
    try await verify("document.querySelector('.composition h2').innerText === '42 on file'")
    try await verify("document.querySelector('.composition .row small').innerText === '5 skipped · all time'")
    guard totals == "27,5,5,5" else {
      print("unexpected totals", totals)
      throw Refusal.invalid
    }
    try await capture("explore")
    try await click("details summary")
    try await expect("Empty prompt")
    try await click("details summary")
    try await verify("!document.querySelector('details').open")
    try await rapidSegments(["pane-0", "pane-1", "pane-2", "pane-3"])
    try await verify("document.querySelectorAll('.event').length === 25")
    try await press("pane-0")
    try await click(".panel [data-action='pane-1']")
    try await click(".scope [data-action='pane-0']")
    try await press("graph-next")
    try await expect("Page 2")
    guard try await js("document.querySelectorAll('.membership').length") == "2" else {
      throw Refusal.invalid
    }
    try await press("graph-prev")
    try await verify(
      """
      snapshot.explorer.value.links.some(link => link.worktree === 'Reminders' &&
        link.task === 'focus' && link.agent === 'claude' && link.agentTotal === 17)
      """)
    try await focusBadge("Claude Code", count: 6)
    try await capture("client-timeline")
    try await press("record-0")
    try await expect("Reminders / Focus")
    try await expect("Claude Code")
    try await click(".panel [data-action='pane-1']")
    try await focusEvents("Claude Code", count: 6)
    try await click(".scope [data-action='pane-2']")
    try await verify(
      """
      document.querySelector('.daily').previousElementSibling.textContent ===
        'Reminders / Focus · All clients · Last 30 local days'
      """)
    for (result, count) in [("Prompts saved", 5), ("Skipped · Empty prompt", 2)] {
      try await verify(
        """
        Array.from(document.querySelectorAll('.daily tbody tr'))
          .filter(row => row.cells[2].textContent === '\(result)')
          .reduce((total, row) => total + Number(row.cells[4].textContent), 0) === \(count)
        """)
    }
    try await capture("task-daily")
    try await press("whole")
    try await expect("All worktrees")
    try await press("pane-0")
    try await focusBadge("Codex", count: 5)
    try await press("pane-0")
    try await press("scope-tree-0")
    try await expect("Reminders")
    try await expect("Page 1")
    try await verify("document.querySelectorAll('.event').length === 25")
    try await press("records-next")
    try await expect("Page 2")
    try await verify("document.querySelectorAll('.event').length === 6")
    try await press("pane-0")
    try await press("scope-task-0")
    try await expect("Focus")
    guard try await js("document.querySelectorAll('.event').length") == "11" else {
      throw Refusal.invalid
    }
    try await click(".scope [data-action='pane-2']")
    try await expect("Prompts saved")
    try await expect("Empty prompt")
    try await press("whole")
    try await capture("daily")
    try await click(".panel [data-action='pane-0']")
    try await expect("Project activity")
    try await press("pane-2")
    try await expect("All worktrees")
    try await press("pane-3")
    try await expect("Use the local time zone")
    try await capture("facts")
    try await press("pane-1")
    guard try await js("document.querySelectorAll('.event').length") == "25" else {
      throw Refusal.invalid
    }
    try await capture("timeline")
    try await checkSelects(1)
    try await press("records-next")
    try await expect("Page 2")
    guard try await js("document.querySelectorAll('.event').length") == "17" else {
      throw Refusal.invalid
    }
    try await timelineFilters()
    try await js("$('words').value='focus',$('kind').value='checkpoint'")
    try await press("find")
    guard try await js("document.querySelectorAll('.event').length") == "2" else {
      throw Refusal.invalid
    }
    try await press("record-0")
    try await expect("Keep the existing behavior.")
    try await capture("record")
    try await click(".panel [data-action='pane-1']")
    try await click("#picker")
    try await cancelPicker("#projects [data-action=project]")
    try await screen("Capture")
    try await verify("$('words').value === 'focus' && $('kind').value === 'checkpoint'")
    try await verify("document.querySelectorAll('.event').length === 2")
    try await press("record-0")
    try await press("refresh")
    guard try await js("document.querySelectorAll('.event').length") == "25" else {
      throw Refusal.invalid
    }
  }
  static func boundaries() async throws {

    try await ready()
    try await click("#picker")
    try await screen("Lessons")
    try await openProjectSettings()
    try await press("saved")
    try await press("same")
    try await expect("Both views use the same folder.")
    try await press("2")
    try await click("#client-health > summary")
    try await expect("No events recorded")
    try await openProjectSettings()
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
    try await click("#screen [data-action=refresh]")
    try await expect("Choose a task")
    let other = root.appendingPathComponent("Moved")
    let activity = root.appendingPathComponent("Activity")
    try FileManager.default.moveItem(at: activity, to: other)
    try await press("2")
    try await expect("Can’t read this folder")
    try await expect("1 recipient")
    try await openActivity()
    try await expect("Can’t read this folder")
    try await press("1")
    try await expect("Calendar review")
    try FileManager.default.moveItem(at: other, to: activity)
    let git = Process()
    let project = root.appendingPathComponent("Calendar")
    try Data("Synthetic change".utf8).write(to: project.appendingPathComponent("Notes.md"))
    let stage = Process()
    stage.executableURL = URL(fileURLWithPath: "/usr/bin/git")
    stage.arguments = ["-C", project.path, "-c", "core.hooksPath=/dev/null", "add", "Notes.md"]
    try stage.run()
    stage.waitUntilExit()
    guard stage.terminationStatus == 0 else { throw Refusal.invalid }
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
    try await openActivity()
    try await press("pane-3")
    try await expect("A newer revision is available")
    try await expect("Use the local time zone")
    guard try await js("document.body.innerText.includes('first calendar release')") == "false"
    else { throw Refusal.invalid }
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
    try await screen("All projects", selected: "")
    try await expect("Atlas")
    try await verify("snapshot.projects.automatic.length === 1 && !snapshot.projects.incomplete")
    try await verify("snapshot.projects.value.length === 0 && !labels.project && !labels.activity && !labels.saved")
    guard host.web !== old else { throw Refusal.invalid }
    let clean = try await js("!document.body.innerText.includes('Calendar')")
    guard clean == "true" else { throw Refusal.invalid }
    print("refusals, lock, checkout, picker and content loss verified")
  }
}
