import Foundation

// A preview binds a Setup selection (if any) and the supported app build
// to one queue snapshot. A missing checkout can still be revoked by stamp.
struct DesktopEnrollment {
  enum State: String { case unselected, unavailable, off, enabled, requalify, stale }
  enum Capacity: String { case available, pending, combined, installation, rate }
  enum Action: String, CaseIterable { case enable, requalify, revoke, reset }
  struct Change: Equatable {
    let action: Action
    let stamp: String?
  }
  struct Target: Equatable {
    let checkout, home: String
    let checkoutId: String?

    static func == (a: Self, b: Self) -> Bool {
      a.checkout.utf8.elementsEqual(b.checkout.utf8) && a.home.utf8.elementsEqual(b.home.utf8)
        && a.checkoutId == b.checkoutId
    }
  }
  struct Entry {
    let stamp, checkout, home: String
  }

  let target: Target?
  let build: String?
  let token: String
  let state: State
  let capacity: Capacity
  let clockBlocked: Bool
  let entries: [Entry]

  static func hash(_ value: String) -> Bool {
    value.utf8.count == 64 && value.utf8.allSatisfy { (48...57).contains($0) || (97...102).contains($0) }
  }

  private static func safe(_ value: String) -> Bool {
    ProposalEnrollment.safe(value) && !value.dropFirst().split(separator: "/", omittingEmptySubsequences: false)
      .contains { $0 == "." || $0 == ".." || $0.isEmpty }
  }

  init(_ data: Data, target: Target?, build: String?) throws {
    guard data.count < 65_536, let obj = try JSONSerialization.jsonObject(with: data) as? Object,
      obj.count == 5, let token = obj["token"] as? String, Self.hash(token),
      let name = obj["state"] as? String, let state = State(rawValue: name),
      let reason = obj["capacity"] as? String, let capacity = Capacity(rawValue: reason),
      let blocked = flag(obj["clockBlocked"]), let rows = obj["entries"] as? [Object], rows.count <= 200
    else { throw Refusal.invalid }
    var stamps = Set<String>(), roots = Set<Data>()
    entries = try rows.map { row in
      guard row.count == 3, let stamp = row["stamp"] as? String,
        let uuid = UUID(uuidString: stamp), uuid.uuidString.lowercased() == stamp,
        uuid.uuid.6 >> 4 == 4, uuid.uuid.8 >> 6 == 2, stamps.insert(stamp).inserted,
        let root = row["checkout"] as? String, Self.safe(root), roots.insert(Data(root.utf8)).inserted,
        let home = row["home"] as? String, Self.safe(home)
      else { throw Refusal.invalid }
      return Entry(stamp: stamp, checkout: root, home: home)
    }
    let current = entries.first { entry in
      target.map { entry.checkout.utf8.elementsEqual($0.checkout.utf8) } == true
    }
    guard (state == .unselected) == (target == nil),
      state != .off || current == nil, state != .stale || current != nil,
      state != .enabled || build != nil,
      ![.enabled, .requalify].contains(state) ||
        current?.home.utf8.elementsEqual(target?.home.utf8 ?? "".utf8) == true
    else { throw Refusal.invalid }
    self.target = target
    self.build = build
    self.token = token
    self.state = state
    self.clockBlocked = blocked
    self.capacity = capacity
  }

  func allows(_ action: Action) -> Bool {
    switch action {
    case .enable: return !clockBlocked && state == .off && target != nil && build != nil
    case .requalify: return !clockBlocked && state == .requalify && target != nil && build != nil
    case .revoke: return !entries.isEmpty
    case .reset: return clockBlocked
    }
  }

  static func message(target: Target?, build: String?, previous: Self?, change: Change?) throws -> Object {
    var result: Object = ["action": change?.action.rawValue ?? "status"]
    if let target {
      guard safe(target.checkout), safe(target.home), target.checkoutId.map(hash) != false
      else { throw Refusal.invalid }
      result["checkout"] = target.checkout
      result["home"] = target.home
      result["checkoutId"] = target.checkoutId
    }
    if let build {
      guard hash(build) else { throw Refusal.invalid }
      result["build"] = build
    }
    guard let change else { return result }
    guard let previous, previous.target == target, previous.build == build, previous.allows(change.action),
      (change.action == .revoke) == (change.stamp != nil)
    else { throw Refusal.invalid }
    if let stamp = change.stamp {
      guard previous.entries.contains(where: { $0.stamp == stamp }) else { throw Refusal.invalid }
      result["stamp"] = stamp
    }
    result["expected"] = previous.token
    return result
  }

  @MainActor static func request(_ channel: LessonChannel, target: Target?, build: String?,
    previous: Self?, change: Change?, current: () -> Bool, maySend: () -> Bool) async throws -> Self
  {
    defer { channel.cancel() }
    let input = try message(target: target, build: build, previous: previous, change: change)
    let data = try await ProposalEnrollment.exchange(channel, input, limit: 65_535, current: current, maySend: maySend)
    let next = try Self(data, target: target, build: build)
    switch change?.action {
    case .enable, .requalify: guard next.state == .enabled else { throw Refusal.invalid }
    case .revoke: guard !next.entries.contains(where: { $0.stamp == change?.stamp }) else { throw Refusal.invalid }
    case .reset: guard !next.clockBlocked else { throw Refusal.invalid }
    case nil: break
    }
    return next
  }
}
