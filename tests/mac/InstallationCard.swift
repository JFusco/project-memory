import AppKit
import Synchronization
import WebKit

// Hold a reply until the test navigates away. No installed app is inspected.
final class InstallationProbe: Sendable {
  private let selection = Mutex(
    (state: "verified", gate: Optional<DispatchSemaphore>.none, calls: 0))
  var calls: Int { selection.withLock { $0.calls } }

  func prepare(_ state: String, hold: Bool = false) {
    selection.withLock {
      $0.state = state
      $0.gate = hold ? DispatchSemaphore(value: 0) : nil
    }
  }

  func release() { _ = selection.withLock { $0.gate?.signal() } }

  func check() -> String {
    let (state, gate) = selection.withLock {
      $0.calls += 1
      return ($0.state, $0.gate)
    }
    if let gate, gate.wait(timeout: .now() + 20) == .timedOut { return "unverified" }
    return state
  }
}

extension Smoke {
  struct InstallationCard {
    let id, name, action: String
    let fixture: InstallationProbe
    let initial, missing, unverified, found: String
  }

  private static func waitForStatus(_ expression: String) async throws {
    for _ in 0..<100 {
      if try await js(expression) == "true" { return }
      try await pause(50)
    }
    try await verify(expression)
  }

  static func installationStatus(_ card: InstallationCard, _ text: String) async throws {
    let result = "$('\(card.id)-result')"
    let button = "document.querySelector('[data-action=\(card.id)-check]')"
    try await waitForStatus("\(result)?.innerText.includes('\(text)')")
    try await verify("\(result).getAttribute('role') === 'status'")
    try await verify("!\(button).disabled && \(button).ariaDisabled !== 'true'")
    try await verify("!$('client-command')")
  }

  static func checkRejected(_ card: InstallationCard, _ fields: String) async throws {
    let before = installationCards.map { $0.fixture.calls }
    let result = try await host.web.callAsyncJavaScript(
      """
      try { await post('\(card.action)', {\(fields)}); return false; }
      catch { return true; }
      """, arguments: [:], in: nil, contentWorld: .page)
    guard result as? Bool == true, installationCards.map({ $0.fixture.calls }) == before else {
      throw Refusal.invalid
    }
  }

  static func startInstallationCheck(_ card: InstallationCard) async throws {
    let before = card.fixture.calls
    card.fixture.prepare("verified", hold: true)
    try await press(card.id + "-check")
    for _ in 0..<100 {
      if card.fixture.calls > before { break }
      try await pause(50)
    }
    guard card.fixture.calls == before + 1 else { throw Refusal.invalid }
    try await expect("Checking installation")
    try await verify(
      "document.querySelector('[data-action=\(card.id)-check]').ariaDisabled === 'true'")
    try await checkRejected(card, "generation")
  }

  // Send Return to the test window only. A synthetic DOM key event does not
  // activate a button's default action in WebKit.
  static func chooseWithKeyboard(_ card: InstallationCard) async throws {
    host.window.makeFirstResponder(host.web)
    try await js("document.querySelector('[data-action=client-\(card.id)]').focus()")
    try await verify("document.activeElement.dataset.action === 'client-\(card.id)'")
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
    try await waitForStatus("!!$('\(card.id)-result')")
    try await screen(card.name, selected: "Client access")
  }

  static func verifyInstallation(_ card: InstallationCard, captureAs name: String) async throws {
    card.fixture.prepare("verified")
    let before = card.fixture.calls
    try await press(card.id + "-check")
    try await installationStatus(card, card.found)
    guard card.fixture.calls == before + 1 else { throw Refusal.invalid }
    try await verify(
      """
      ['\(card.id)-check','client-back','client-done'].every(action => {
        const b = document.querySelector('[data-action=' + action + ']');
        const r = b.getBoundingClientRect();
        return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button') === b;
      })
      """)
    try await capture(name)
  }
}
