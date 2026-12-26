import AppKit
import WebKit

extension Dashboard {
  func installMenus() {
    let bar = NSMenu()
    let app = NSMenu()
    app.addItem(
      withTitle: "About Project Memory",
      action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
    app.addItem(.separator())
    let sources = app.addItem(withTitle: "Lesson Sources…",
      action: #selector(openLessonSources), keyEquivalent: ",")
    sources.target = self
    app.addItem(.separator())
    app.addItem(
      withTitle: "Hide Project Memory", action: #selector(NSApplication.hide(_:)),
      keyEquivalent: "h")
    app.addItem(
      withTitle: "Quit Project Memory", action: #selector(NSApplication.terminate(_:)),
      keyEquivalent: "q")
    bar.addItem(withTitle: "", action: nil, keyEquivalent: "").submenu = app
    let edit = NSMenu(title: "Edit")
    edit.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
    edit.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
    edit.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
    edit.addItem(
      withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
    bar.addItem(withTitle: "", action: nil, keyEquivalent: "").submenu = edit
    let navigate = NSMenu(title: "Go")
    navigate.addItem(withTitle: "Back", action: #selector(previousPage), keyEquivalent: "[").target = self
    navigate.addItem(withTitle: "Forward", action: #selector(nextPage), keyEquivalent: "]").target = self
    bar.addItem(withTitle: "", action: nil, keyEquivalent: "").submenu = navigate
    let windows = NSMenu(title: "Window")
    windows.addItem(
      withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
    windows.addItem(
      withTitle: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
    bar.addItem(withTitle: "", action: nil, keyEquivalent: "").submenu = windows
    NSApp.mainMenu = bar
  }

  @objc func previousPage() { (window as? NavigationWindow)?.journey.move(false) }
  @objc func nextPage() { (window as? NavigationWindow)?.journey.move(true) }

  static func choose(_ source: String) -> URL? {
    let panel = NSOpenPanel()
    panel.canChooseFiles = false
    panel.canChooseDirectories = true
    panel.canCreateDirectories = false
    panel.allowsMultipleSelection = false
    panel.showsHiddenFiles = true
    panel.prompt = "Choose"
    panel.message =
      [
        "project": "Choose the project’s Git folder.",
        "saved": "Choose the folder for saved tasks.",
        "activity": "Choose the folder for recorded activity.",
      ][source] ?? "Choose a folder."
    return panel.runModal() == .OK ? panel.url : nil
  }

  func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
  func applicationSupportsSecureRestorableState(_ app: NSApplication) -> Bool { false }
  func windowShouldClose(_ sender: NSWindow) -> Bool {
    (sender.contentView as? LessonWorkspace)?.keepEditing() != true
  }
  func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
    (window?.contentView as? LessonWorkspace)?.keepEditing() == true ? .terminateCancel : .terminateNow
  }
  func windowWillClose(_ notification: Notification) {
    closed = true
    sources?.detach()
    bridge?.close()
    bridge = nil
  }
  func applicationWillTerminate(_ notification: Notification) { bridge?.close() }

  func webView(
    _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    let permitted =
      webView === web && action.targetFrame?.isMainFrame == true
      && action.request.url == LocalAssets.entry && action.navigationType == .other && opening
    if permitted { opening = false }
    decisionHandler(permitted ? .allow : .cancel)
  }

  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
    guard webView === web else { return }
    sources?.detach()
    let previous = bridge
    previous?.close()
    window.contentView = nil
    web = nil
    // Wait for cancellation before allowing another project or card to open.
    Task { @MainActor [weak self] in
      while previous?.review.receipt.nativeBusy == true {
        try? await Task.sleep(for: .milliseconds(100))
      }
      guard let self, !self.closed, previous != nil, self.bridge === previous else { return }
      self.openPage()
    }
  }
}
