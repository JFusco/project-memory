import Foundation

extension Selection {
  var countLocations: (checkout: String, source: String)? {
    guard let checkout, checkout.current, let root = checkout.physicalPath,
      let saved, saved.current, let source = saved.physicalPath,
      !Self.nonlocalDirectory(URL(fileURLWithPath: root)), !nonlocalSource("saved")
    else { return nil }
    return (root, source)
  }
}

// The signed child sees the pin. WebKit receives just the two counts.
@MainActor final class LessonCountReader {
  private let contents: URL
  private var channel: LessonChannel?

  init(_ contents: URL) { self.contents = contents }

  func cancel() {
    channel?.cancel()
    channel = nil
  }

  private func exchange(_ request: Object, current: () -> Bool) async throws -> Object {
    guard channel == nil, current() else { throw Refusal.invalid }
    let job = try LessonChannel(contents: contents, opening: false)
    channel = job
    defer {
      job.cancel()
      if channel === job { channel = nil }
    }
    guard await job.begin(request, current: { self.channel === job && current() }),
      let bytes = await job.receive(), bytes.count <= 1024, await job.finished(),
      channel === job, current(),
      let result = try JSONSerialization.jsonObject(with: bytes) as? Object
    else { throw Refusal.invalid }
    return result
  }

  func pin(_ selection: Selection, current: () -> Bool) async throws -> LessonPair {
    guard let paths = selection.countLocations else { throw Refusal.invalid }
    var request: Object = [
      "action": "pinLessonCounts", "checkout": paths.checkout, "source": paths.source,
    ]
    request["checkoutId"] = selection.checkoutID
    request["revisionId"] = selection.revisionID
    let data = try await exchange(request) { current() && selection.countLocations != nil }
    guard data.count == 3, let checkoutId = data["checkoutId"] as? String,
      let storeId = data["storeId"] as? String, let destinationId = data["destinationId"] as? String
    else { throw Refusal.invalid }
    let pair = LessonPair(checkout: paths.checkout, source: paths.source, checkoutId: checkoutId,
      storeId: storeId, destinationId: destinationId)
    guard pair.valid else { throw Refusal.invalid }
    return pair
  }

  func verify(_ pair: LessonPair, current: () -> Bool) async throws -> (Object, Selection) {
    let checkout = try Folder(URL(fileURLWithPath: pair.checkout, isDirectory: true))
    let saved = try Folder(URL(fileURLWithPath: pair.source, isDirectory: true))
    var selection = Selection(checkout: checkout, saved: saved, checkoutID: pair.checkoutId)
    guard pair.matches(selection), selection.countLocations != nil else { throw Refusal.invalid }
    let result = try await exchange([
      "action": "countLessons", "checkout": pair.checkout, "source": pair.source,
      "checkoutId": pair.checkoutId, "storeId": pair.storeId, "destinationId": pair.destinationId,
    ]) { current() && selection.countLocations != nil }
    guard result.count == 2, let revision = result["revisionId"] as? String,
      LessonPair.identifier(revision), let totals = result["totals"] as? Object,
      totals.count == 2,
      ["pending", "saved"].allSatisfy({ totals[$0] is NSNull || integer(totals[$0]) != nil })
    else { throw Refusal.invalid }
    selection.revisionID = revision
    return (totals, selection)
  }
}
