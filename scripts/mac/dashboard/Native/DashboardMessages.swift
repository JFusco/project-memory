import WebKit

extension Bridge: WKScriptMessageHandlerWithReply {
  func userContentController(
    _ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
    replyHandler: @escaping @MainActor (Any?, String?) -> Void
  ) {
    guard let web = owner, message.webView === web, message.frameInfo.isMainFrame,
      message.frameInfo.request.url == LocalAssets.entry, web.url == LocalAssets.entry,
      message.name == "dashboard", let input = message.body as? Object
    else {
      replyHandler(nil, "Unavailable")
      return
    }
    Task {
      guard self.owner === web else { return replyHandler(nil, "Unavailable") }
      do { replyHandler(try await handle(input), nil) } catch { replyHandler(nil, "Unavailable") }
    }
  }
}
