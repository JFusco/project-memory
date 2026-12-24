import AppKit
import WebKit

@MainActor
final class Dashboard: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate,
  WKUIDelegate
{
  var window: NSWindow!
  var web: LocalWebView!
  var opening = false
  var bridge: Bridge?
  var sources: ProposalSettings?
  let lessonReceipt = LessonReceipt()
  var closed = false
  // Finder can launch the same app from /private/var or /var. Resolve only
  // the bundle root. LocalAssets still rejects links inside the bundle.
  private let bundleRoot = Bundle.main.bundleURL
  var contents: URL { bundleRoot.resolvingSymlinksInPath().appendingPathComponent("Contents") }
  var picker: @MainActor (String) -> URL? = Dashboard.choose
  var cursorInstallation: @Sendable () -> String = { CursorInstallation.check() }
  var grokBuildInstallation: @Sendable () -> String = { CursorInstallation.check(.grokBuild) }
  var codexDesktopInstallation: @Sendable () -> String = { CodexDesktopInstallation.check() }

  func applicationDidFinishLaunching(_ notification: Notification) {
    NSApp.appearance = NSAppearance(named: .darkAqua)
    let rect = NSRect(x: 0, y: 0, width: 1190, height: 780)
    window = NSWindow(
      contentRect: rect, styleMask: [.titled, .closable, .resizable, .miniaturizable],
      backing: .buffered, defer: false)
    window.delegate = self
    window.title = "Project Memory"
    window.isReleasedWhenClosed = false
    window.backgroundColor = NSColor(srgbRed: 8 / 255, green: 19 / 255, blue: 31 / 255, alpha: 1)
    window.contentMinSize = NSSize(width: 880, height: 640)
    window.isRestorable = false
    window.center()
    installMenus()
    window.makeKeyAndOrderFront(nil)
    NSApp.activate(ignoringOtherApps: true)
    openPage()
  }

  func openPage() {
    // Block other schemes at the resource layer in addition to CSP and navigation policy.
    let rules =
      #"[{"trigger":{"url-filter":".*"},"action":{"type":"block"}},{"trigger":{"url-filter":"^pm-app://local/"},"action":{"type":"ignore-previous-rules"}}]"#
    WKContentRuleListStore.default().compileContentRuleList(
      forIdentifier: "PMDashboard", encodedContentRuleList: rules
    ) { [weak self] list, _ in
      guard let self, !self.closed else { return }
      guard let list,
        let assets = try? LocalAssets(resources: self.contents.appendingPathComponent("Resources"))
      else {
        let alert = NSAlert()
        alert.messageText = "Project Memory couldn’t load. Reinstall the app."
        alert.runModal()
        NSApp.terminate(nil)
        return
      }
      self.loadPage(list, assets)
    }
  }

  func loadPage(_ list: WKContentRuleList, _ assets: LocalAssets) {
    let cfg = WKWebViewConfiguration()
    cfg.websiteDataStore = .nonPersistent()
    cfg.preferences.javaScriptCanOpenWindowsAutomatically = false
    cfg.userContentController.add(list)
    let handler = Bridge(
      contents: contents, choose: picker, receipt: lessonReceipt,
      installationChecks: [
        "cursorInstallation": cursorInstallation,
        "grokBuildInstallation": grokBuildInstallation,
        "codexDesktopInstallation": codexDesktopInstallation,
      ])
    bridge = handler
    cfg.userContentController.addScriptMessageHandler(
      handler, contentWorld: .page, name: "dashboard")
    cfg.setURLSchemeHandler(assets, forURLScheme: LocalAssets.scheme)
    web = LocalWebView(frame: window.contentLayoutRect, configuration: cfg)
    handler.owner = web
    handler.dashboard = self
    web.allowsMagnification = false
    web.pageZoom = 1
    web.navigationDelegate = self
    web.uiDelegate = self
    web.allowsBackForwardNavigationGestures = false
    web.allowsLinkPreview = false
    web.underPageBackgroundColor = window.backgroundColor
    let workspace = LessonWorkspace(frame: window.contentLayoutRect)
    web.frame = workspace.bounds
    web.autoresizingMask = [.width, .height]
    workspace.addSubview(web)
    handler.review.workspace = workspace
    window.contentView = workspace
    opening = true
    web.load(URLRequest(url: LocalAssets.entry))
  }
}

extension Dashboard {
  @objc func openLessonSources() {
    guard sources == nil, web?.isHidden == false, let workspace = window.contentView as? LessonWorkspace,
      workspace.editor == nil, !lessonReceipt.nativeBusy, bridge?.review.presenting == false,
      window.attachedSheet == nil, !closed else { return }
    // Only the theme comes from the page. The menu and all approvals stay native.
    web.evaluateJavaScript("!document.body.classList.contains('light')") { [weak self, weak workspace] value, _ in
      guard let self, let workspace, self.window.contentView === workspace else { return }
      let dark = value as? Bool ?? (self.window.effectiveAppearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua)
      self.showSources(dark: dark)
    }
  }

  func showSources(dark: Bool) {
    guard sources == nil, web?.isHidden == false, let workspace = window.contentView as? LessonWorkspace,
      workspace.editor == nil, !lessonReceipt.nativeBusy, bridge?.review.presenting == false,
      window.attachedSheet == nil, !closed else { return }
    let panel = ProposalSettings(self, frame: workspace.bounds, dark: dark)
    sources = panel
    workspace.showSources(panel.view)
    panel.refresh()
  }
}
