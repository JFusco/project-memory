import AppKit
import WebKit

// Resolve requests against a closed map populated once from the bundle.
// The requesting document never supplies a filesystem path.
@MainActor
final class LocalAssets: NSObject, WKURLSchemeHandler {
  static let scheme = "pm-app"
  static let entry = URL(string: "pm-app://local/index.html")!
  static let mime = ["html": "text/html", "css": "text/css", "js": "text/javascript"]
  private var files = [URL: (String, Data)]()

  init(resources: URL) throws {
    super.init()
    let folder = resources.appendingPathComponent("Web", isDirectory: true)
    guard folder.resolvingSymlinksInPath().path == folder.path else {
      throw URLError(.noPermissionsToReadFile)
    }
    for file in try FileManager.default.contentsOfDirectory(
      at: folder, includingPropertiesForKeys: [.isRegularFileKey, .isSymbolicLinkKey])
    {
      let info = try file.resourceValues(forKeys: [.isRegularFileKey, .isSymbolicLinkKey])
      guard let mime = Self.mime[file.pathExtension], info.isRegularFile == true,
        info.isSymbolicLink != true
      else {
        throw URLError(.unsupportedURL)
      }
      let key = Self.entry.deletingLastPathComponent().appendingPathComponent(
        file.lastPathComponent)
      files[key] = (mime, try Data(contentsOf: file))
    }
    guard files[Self.entry] != nil else { throw URLError(.fileDoesNotExist) }
  }

  func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
    guard task.request.httpMethod == "GET", let url = task.request.url,
      let (type, data) = files[url],
      let reply = HTTPURLResponse(
        url: url, statusCode: 200, httpVersion: "HTTP/1.1",
        headerFields: [
          "Content-Type": type + "; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "X-DNS-Prefetch-Control": "off",
          "Content-Security-Policy":
            "default-src 'none'; script-src pm-app:; style-src pm-app: 'unsafe-inline'; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'",
        ])
    else {
      task.didFailWithError(URLError(.unsupportedURL))
      return
    }
    task.didReceive(reply)
    task.didReceive(data)
    task.didFinish()
  }
  func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

final class LocalWebView: WKWebView {
  private var canFocus: Bool {
    guard let pane = superview as? LessonWorkspace else { return true }
    return pane.sourceView == nil && pane.editor == nil && pane.unassignedView?.inline != false
  }
  override var acceptsFirstResponder: Bool {
    canFocus && super.acceptsFirstResponder
  }
  override var canBecomeKeyView: Bool {
    canFocus && super.canBecomeKeyView
  }
  override func willOpenMenu(_ menu: NSMenu, with event: NSEvent) { menu.removeAllItems() }
  override func draggingEntered(_ sender: NSDraggingInfo) -> NSDragOperation { [] }
  override func performDragOperation(_ sender: NSDraggingInfo) -> Bool { false }
}
