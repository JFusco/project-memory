import AppKit
import WebKit

extension Smoke {
  static func rememberedCheck() async throws {
    func waitForPair(_ expression: String, line: UInt = #line) async throws {
      for _ in 0..<300 {
        if (try? await js(expression)) == "true" { return }
        try await pause(100)
      }
      print("Remembered view timed out at", line)
      throw Refusal.invalid
    }
    let store = LessonPairs(home: host.overviewHome)
    let counts = "$('pair-0')?.cells[1].textContent === '2' && $('pair-0').cells[2].textContent === '1'"
    try await selectLessons()
    guard let bridge = host.bridge, try store.read().isEmpty else { throw Refusal.invalid }
    var prompts = [String]()
    bridge.remembered.confirm = { action, pair in
      guard pair.checkout == args[4], pair.source == args[5] else { return false }
      prompts.append(action)
      return prompts.count > 1
    }
    try await press("pair-remember")
    try await waitForPair("!document.querySelector('[data-action=pair-remember]').disabled")
    guard prompts == ["rememberLessons"], try store.read().isEmpty else { throw Refusal.invalid }
    try await press("pair-remember")
    try await waitForPair(counts)
    guard try store.read().count == 1, prompts.count == 2 else { throw Refusal.invalid }
    let file = store.directory.appendingPathComponent("lesson-pairs-v1.json")
    guard try FileIdentity.inspect(file, mode: S_IFREG, privateMode: true) != nil else { throw Refusal.invalid }
    // Recreate WebKit and the native bridge from scratch with no active selection.
    host.webViewWebContentProcessDidTerminate(host.web)
    try await ready()
    try await screen("All projects", selected: "")
    try await waitForPair(counts)
    try await verify("!labels.project && !labels.saved && !!$('remembered-list').querySelector('button.pair-name') && !$('remembered-list').querySelector('button.pair-more')")
    try await capture("remembered-projects")
    try await openLessonsFromHome()
    try await waitForPair(counts)
    try await verify("!labels.project && !snapshot.lessons && Object.keys(snapshot.remembered[0]).sort().join() === 'folder,name,selected'")
    try await verify("$('lesson-totals').hidden && $('capture-list').getClientRects().length > 0 && !$('pair-info-0').getClientRects().length && !document.querySelector('.lesson-welcome')")
    try await capture("remembered-lessons")
    guard let next = host.bridge, next !== bridge, let generation = Int(try await js("generation")) else {
      throw Refusal.invalid
    }
    next.remembered.confirm = { action, _ in
      prompts.append(action)
      return action == "forgetLessons" || prompts.filter { $0 == "openRemembered" }.count == 2
    }
    for request: Object in [
      ["action": "openRemembered", "generation": generation, "index": 0, "source": args[5]],
      ["action": "forgetLessons", "generation": generation - 1, "index": 0],
      ["action": "rememberedCount", "generation": generation, "index": 1],
    ] {
      guard (try? await next.handle(request)) == nil else { throw Refusal.invalid }
    }
    guard prompts.count == 2 else { throw Refusal.invalid }
    try await press("pair-open-0")
    try await waitForPair("!document.querySelector('[data-action=pair-open-0]').disabled")
    try await verify("!labels.project && !labels.saved")
    try await press("pair-open-0")
    try await waitForPair("!!labels.project && snapshot.lessons?.value?.totals.pending === 2")
    try await waitForPair(counts)
    try await js("$('remembered-list').querySelector('details').open = true")
    try await press("pair-more-0")
    try await verify("!$('pair-info-0').hidden")
    try await press("pair-forget-0")
    try await waitForPair("!labels.project && !labels.saved && !$('pair-0') && !$('screen').hasAttribute('aria-busy')")
    guard try store.read().isEmpty, prompts.last == "forgetLessons" else { throw Refusal.invalid }
    try await press("refresh")
    try await verify("!snapshot.remembered && !labels.project")
    guard chmod(file.path, 0o644) == 0, (try? store.read()) == nil, unlink(file.path) == 0 else { throw Refusal.invalid }
    print("Signed opt-in, restored counts, explicit opening and forgetting passed")
  }
}
