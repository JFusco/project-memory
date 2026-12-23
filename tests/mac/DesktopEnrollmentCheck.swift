import Foundation

// All data in this fixture is synthetic. It never starts an enrollment channel.
enum DesktopEnrollmentCheck {
  typealias Record = DesktopEnrollment
  static let token = String(repeating: "a", count: 64)
  static let build = String(repeating: "b", count: 64)
  static let stamp = "79a03b88-f60b-4815-b59a-4ff19eee9da0"

  static func response(_ target: Record.Target?, _ state: String, build: String? = build,
    capacity: String = "available", blocked: Bool = false, overrides: Object = [:]) throws -> Record
  {
    let other = ["stamp": stamp, "checkout": "/Missing/Desktop-Preview", "home": "/Missing/Local"]
    var entries = [other]
    if let target, ["requalify", "enabled", "stale"].contains(state) {
      entries.append(["stamp": UUID().uuidString.lowercased(), "checkout": target.checkout, "home": target.home])
    }
    let fields: Object = ["clockBlocked": blocked, "state": state, "token": token,
      "capacity": capacity, "entries": entries]
    let frame = try JSONSerialization.data(withJSONObject: fields.merging(overrides) { _, next in next })
    return try Record(frame, target: target, build: build)
  }

  static func check() throws {
    let selected = Record.Target(checkout: "/Demo", home: "/Saved", checkoutId: String(repeating: "c", count: 64))
    let available = try response(selected, "off")
    let unselected = try response(nil, "unselected", build: nil, blocked: true)
    let enable = Record.Change(action: .enable, stamp: nil)
    let revoke = Record.Change(action: .revoke, stamp: stamp)
    let reset = Record.Change(action: .reset, stamp: nil)
    let status = try Record.message(target: nil, build: nil, previous: nil, change: nil)
    let request = try Record.message(target: selected, build: build, previous: available, change: enable)
    let cancel = try Record.message(target: nil, build: nil, previous: unselected, change: revoke)
    let clear = try Record.message(target: nil, build: nil, previous: unselected, change: reset)
    guard status as? [String: String] == ["action": "status"],
      request as? [String: String] == ["action": "enable", "checkout": selected.checkout,
        "home": selected.home, "checkoutId": selected.checkoutId!, "expected": token, "build": build],
      cancel as? [String: String] == ["action": "revoke", "stamp": stamp, "expected": token],
      clear as? [String: String] == ["action": "reset", "expected": token]
    else { throw Refusal.invalid }
    for forbidden in [reset, .init(action: .revoke, stamp: nil), .init(action: .enable, stamp: stamp),
      .init(action: .revoke, stamp: "unknown"), .init(action: .requalify, stamp: nil)] {
      guard (try? Record.message(target: selected, build: build, previous: available, change: forbidden)) == nil
      else { throw Refusal.invalid }
    }
    let changed = Record.Target(checkout: selected.checkout, home: "/Other", checkoutId: selected.checkoutId)
    guard (try? Record.message(target: changed, build: build, previous: available, change: enable)) == nil,
      (try? Record.message(target: selected, build: token, previous: available, change: enable)) == nil,
      (try? Record.message(target: selected, build: build, previous: nil, change: enable)) == nil
    else { throw Refusal.invalid }
    for invalid: Object in [
      ["state": "unknown"], ["state": "unselected"], ["clockBlocked": 1], ["capacity": "unlimited"],
      ["token": token.uppercased()], ["extra": 1], ["entries": [["stamp": "unknown"]]],
      ["entries": [["stamp": stamp, "checkout": "/Fake\nName", "home": "/Local"]]],
      ["entries": [["stamp": stamp, "checkout": "relative", "home": "/Local"]]],
      ["entries": [["stamp": stamp, "checkout": "/Demo", "home": "/Local", "text": "draft"]]],
    ] {
      guard (try? response(selected, "off", overrides: invalid)) == nil else { throw Refusal.invalid }
    }
    for state in ["off", "requalify", "enabled", "stale", "unavailable"] {
      let value = try response(selected, state)
      let blocked = try response(selected, state, blocked: true)
      guard value.allows(.enable) == (state == "off"), value.allows(.requalify) == (state == "requalify"),
        value.allows(.revoke), !value.allows(.reset), blocked.allows(.reset), blocked.allows(.revoke),
        !blocked.allows(.requalify), !blocked.allows(.enable) else { throw Refusal.invalid }
    }
    let missing = try response(selected, "requalify", build: nil)
    guard missing.allows(.revoke), !missing.allows(.requalify) else { throw Refusal.invalid }
    print("Checked Desktop request shapes, stale approvals, unavailable builds and malformed status")
  }
}
