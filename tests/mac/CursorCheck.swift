import AppKit
import WebKit

extension Smoke {
  private static func waitForCursor(_ expression: String) async throws {
    for _ in 0..<100 {
      if try await js(expression) == "true" { return }
      try await pause(50)
    }
    try await verify(expression)
  }

  private static func cursorStatus(_ text: String) async throws {
    try await waitForCursor("$('cursor-result')?.innerText.includes('\(text)')")
    try await verify("$('cursor-result').getAttribute('role') === 'status'")
    try await verify("!document.querySelector('[data-action=cursor-check]').disabled")
    try await verify("document.querySelector('[data-action=cursor-check]').ariaDisabled !== 'true'")
    try await verify("!$('client-command')")
  }

  private static func checkRejected(_ fields: String) async throws {
    let calls = editor.calls
    let result = try await host.web.callAsyncJavaScript(
      """
      try { await post('cursorInstallation', {\(fields)}); return false; }
      catch { return true; }
      """, arguments: [:], in: nil, contentWorld: .page)
    guard result as? Bool == true, editor.calls == calls else { throw Refusal.invalid }
  }

  private static func startCursorCheck() async throws {
    let before = editor.calls
    editor.prepare("verified", hold: true)
    try await press("cursor-check")
    for _ in 0..<100 {
      if editor.calls > before { break }
      try await pause(50)
    }
    guard editor.calls == before + 1 else { throw Refusal.invalid }
    try await expect("Checking installation")
    try await verify("document.querySelector('[data-action=cursor-check]').ariaDisabled === 'true'")
    try await checkRejected("generation")
  }

  // Send Return to the test window only. A synthetic DOM key event does not
  // activate a button's default action in WebKit.
  private static func chooseCursorWithKeyboard() async throws {
    host.window.makeFirstResponder(host.web)
    try await js("document.querySelector('[data-action=client-cursor]').focus()")
    try await verify("document.activeElement.dataset.action === 'client-cursor'")
    for kind: NSEvent.EventType in [.keyDown, .keyUp] {
      guard
        let key = NSEvent.keyEvent(
          with: kind, location: .zero, modifierFlags: [],
          timestamp: ProcessInfo.processInfo.systemUptime,
          windowNumber: host.window.windowNumber, context: nil, characters: "\r",
          charactersIgnoringModifiers: "\r", isARepeat: false, keyCode: 36)
      else { throw Refusal.invalid }
      host.window.sendEvent(key)
    }
    try await waitForCursor("!!$('cursor-result')")
    try await screen("Cursor", selected: "Connections")
  }

  static func cursorBeforeProject() async throws {
    try await click("#screen [data-action=add-client]")
    try await screen("Add client", selected: "Connections")
    try await searchClients("Cursor", matches: ["cursor"])
    try await chooseCursorWithKeyboard()
    try await cursorStatus("Looks for Cursor 3.35.11 in Applications")
    try await expect("Grok Build Agents Window")
    try await expect("No connection tested")
    try await checkRejected("generation: generation - 1")
    try await checkRejected("generation, path: 'Other.app'")
    for (state, copy) in [
      ("missing", "Cursor wasn’t found in Applications"),
      ("unverified", "Couldn’t verify Cursor 3.35.11"),
    ] {
      editor.prepare(state)
      try await press("cursor-check")
      try await cursorStatus(copy)
      try await capture("cursor-" + state)
    }

    try await startCursorCheck()
    try await clientEscape()
    try await screen("Add client", selected: "Connections")
    try await verify("$('client-search').value === 'Cursor'")
    try await verify("document.activeElement.dataset.action === 'client-cursor'")
    try await press("client-cursor")
    editor.release()
    try await pause()
    try await cursorStatus("Looks for Cursor 3.35.11 in Applications")
    try await press("client-back")
    try await verify("document.activeElement.dataset.action === 'client-cursor'")
  }

  private static func verifyCursor(_ name: String) async throws {
    editor.prepare("verified")
    try await press("cursor-check")
    try await cursorStatus("Cursor 3.35.11 found")
    try await verify(
      """
      ['cursor-check','client-back','client-done'].every(action => {
        const b = document.querySelector('[data-action=' + action + ']');
        const r = b.getBoundingClientRect();
        return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button') === b;
      })
      """)
    try await capture(name)
  }

  static func cursorWithProject() async throws {
    try await startCursorCheck()
    try await click("#picker")
    try await cancelPicker("#projects [data-action=project]")
    try await cursorStatus("Check cancelled")
    try await press("cursor-check")
    try await cursorStatus("Check unavailable")
    editor.release()
    try await pause()
    try await verifyCursor("cursor")
    try await click("#picker")
    try await cancelPicker("#projects [data-action=project]")
    try await screen("Cursor", selected: "Connections")
    try await cursorStatus("Cursor 3.35.11 found")
  }

  static func compactCursor(_ name: String) async throws {
    try await verify("innerWidth === 880 && innerHeight === 640")
    try await press("add-client")
    try await press("client-cursor")
    try await cursorStatus("Looks for Cursor 3.35.11 in Applications")
    try await verifyCursor(name)
    try await press("client-done")
    try await screen("Connections")
    try await verify(
      "!$('cursor-result') && document.activeElement.dataset.action === 'add-client'")
  }
}
