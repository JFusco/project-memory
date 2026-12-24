import AppKit

extension Smoke {
  static func lateProjectRead() async throws {
    guard let bridge = host.bridge, let token = Int(try await js("generation")),
      bridge.review.workspace?.unassignedView == nil,
      try await bridge.handle(["action": "catalog", "generation": token])["value"] != nil
    else { throw Refusal.invalid }
    try await interruptReader(bridge, token: token)
    try await press("refresh")
    try await expect("Calendar review")
  }

  // Enqueue the section on the same actor. It can enter only after
  // the project request suspends to wait for its disposable reader.
  private static func interruptReader(_ bridge: Bridge, token: Int) async throws {
    let section = Task { @MainActor in
      try await bridge.handle(["action": "lessonSection", "generation": token, "dark": true])
    }
    let late = try? await bridge.handle(["action": "catalog", "generation": token])
    guard try await section.value.isEmpty, late == nil,
      bridge.review.workspace?.unassignedView?.inline == true,
      (try? await bridge.handle(["action": "catalog", "generation": token])) == nil
    else { print("A late catalog read crossed into Desktop drafts"); throw Refusal.invalid }
  }
}
