import AppKit

@MainActor final class RememberedLessons {
  private let store: LessonPairs
  private let counts, decisions: LessonCountReader
  private var rows = [LessonPair]()
  private var deciding = false
  var confirm: (String, LessonPair) -> Bool = RememberedLessons.prompt

  init(home: String, contents: URL) {
    store = LessonPairs(home: home)
    counts = LessonCountReader(contents)
    decisions = LessonCountReader(contents)
  }

  func cancel() {
    counts.cancel()
    decisions.cancel()
    rows.removeAll()
  }

  // Indices belong to one generation. No path, pin or writable selection
  // is accepted from the page, even for a project with the same name.
  func snapshot(_ selection: Selection) -> Object {
    do {
      rows = try store.read()
      return rows.isEmpty ? [:] : ["remembered": rows.map { $0.labels(selection) }]
    } catch {
      rows = []
      return ["rememberedUnavailable": true]
    }
  }

  private func selected(_ input: Object) throws -> LessonPair {
    guard input.count == 3, let index = integer(input["index"]), rows.indices.contains(index)
    else { throw Refusal.invalid }
    let pair = rows[index]
    guard try store.read().contains(pair) else { throw Refusal.invalid }
    return pair
  }

  func count(_ input: Object, current: () -> Bool) async throws -> Object {
    let pair = try selected(input)
    let (totals, _) = try await counts.verify(pair) {
      current() && (try? self.selected(input)) == pair
    }
    return ["totals": totals]
  }

  func change(_ input: Object, action: String, selection: Selection, current: () -> Bool)
    async throws -> (reply: Object, replacement: Selection?)
  {
    guard !deciding, current() else { throw Refusal.invalid }
    deciding = true
    defer { deciding = false }
    let cancel: (Object, Selection?) = (["state": "cancelled"], nil)
    let done: Object = ["state": "done"]
    if action == "rememberLessons" {
      guard input.count == 2 else { throw Refusal.invalid }
      let pair = try await decisions.pin(selection, current: current)
      guard confirm(action, pair) else { return cancel }
      guard current(), pair.matches(selection), selection.countLocations != nil else { throw Refusal.invalid }
      _ = try await decisions.verify(pair, current: current)
      try store.edit { pairs in
        pairs.removeAll { $0.matches(selection) }
        pairs.append(pair)
      }
      return (done, nil)
    }
    let pair = try selected(input)
    guard confirm(action, pair) else { return cancel }
    guard current(), try selected(input) == pair else { throw Refusal.invalid }
    if action == "forgetLessons" {
      try store.edit { pairs in
        guard let i = pairs.firstIndex(of: pair) else { throw Refusal.invalid }
        pairs.remove(at: i)
      }
      return (done, pair.matches(selection) ? Selection() : nil)
    }
    guard action == "openRemembered" else { throw Refusal.invalid }
    let (_, replacement) = try await decisions.verify(pair) {
      current() && (try? self.selected(input)) == pair
    }
    return (done, replacement)
  }

  private static func prompt(_ action: String, _ pair: LessonPair) -> Bool {
    let alert = NSAlert()
    let button: String
    switch action {
    case "rememberLessons":
      alert.messageText = "Remember this project on this Mac?"
      alert.informativeText = "Save these folder locations and automatically read For review and Saved counts when the app opens. Opening lessons still requires confirmation."
      button = "Remember for counts"
    case "openRemembered":
      alert.messageText = "Open this project for review?"
      alert.informativeText = "Use these folders as the active project and saved tasks folder in this window."
      button = "Open project"
    case "forgetLessons":
      alert.messageText = "Forget this project on this Mac?"
      alert.informativeText = "Stop automatic counts for these folders and close this pair if open. Lessons, capture and permissions stay unchanged."
      button = "Forget project"
    default: return false
    }
    alert.informativeText += "\n\nGit folder\n\(pair.checkout.debugDescription)\n\nSaved tasks\n\(pair.source.debugDescription)"
    alert.addButton(withTitle: "Cancel")
    alert.addButton(withTitle: button)
    return alert.runModal() == .alertSecondButtonReturn
  }
}
