import AppKit

extension Smoke {
  // The native-only contract must not acquire evidence controls or accept
  // a project inbox frame in place of an eligible Desktop draft.
  static func unassignedInputCheck() throws {
    let pair = String(repeating: "b", count: 64)
    let original: Object = [
      "kind": "unassigned", "project": "Imports", "checkout": "/Imports", "folder": "/Saved",
      "operation": "import", "symptom": "incomplete-result",
      "problem": "The last row was missing.", "fix": "Keep the final row.",
      "check": "Compared both imports.", "sameRevision": false, "canSave": true, "savePair": pair,
    ]
    func input(_ changes: Object) -> LessonPanelInput? {
      LessonPanelInput.unassigned(original.merging(changes) { _, new in new })
    }
    guard let eligible = input([:]), eligible.permitsSave, eligible.agents.isEmpty,
      eligible.hintRecipients == nil, eligible.measurement == nil,
      input(["checkout": "/ Imports"])?.checkout == "/ Imports",
      eligible.reviewSource.contains("Different commit since this draft arrived"),
      eligible.savePair == pair,
      input(["correction": "fix"])?.correction == .fix,
      LessonPanelInput.parse(try JSONSerialization.data(withJSONObject: original)) == nil
    else { throw Refusal.invalid }
    let bad: [Object] = [
      ["canConfirm": true], ["kind": "pending"], ["kind": "saved"], ["canSave": 1], ["canSave": NSNull()],
      ["sameRevision": NSNull()], ["savePair": "short"], ["measurement": "verified"], ["agents": ["codex-desktop"]],
      ["hintOptIn": true], ["claim": "inventory"], ["folder": "relative"],
      ["canSave": false, "correction": "fix"], ["problem": String(repeating: "a", count: 241)],
    ]
    for change in bad {
      guard input(change) == nil else { throw Refusal.invalid }
    }
    var readonly = original
    readonly.removeValue(forKey: "savePair")
    guard LessonPanelInput.unassigned(readonly) == nil else { throw Refusal.invalid }
    readonly["canSave"] = false
    readonly["sameRevision"] = NSNull()
    for invalid in [false, 1, NSNull()] as [Any] {
      guard LessonPanelInput.unassigned(readonly.merging(["canConfirm": invalid]) { _, new in new }) == nil
      else { throw Refusal.invalid }
    }
    let offer = readonly.merging(["canConfirm": true]) { _, new in new }
    guard let preview = LessonPanelInput.unassigned(offer), preview.canConfirm == true, !preview.permitsSave
    else { throw Refusal.invalid }
    for (project, checkout, folder) in [
      ("Imports", "/Imports\\u{FE0E}", "/Saved"),
      ("Checkout", "/\\u{2800}", "/Saved"),
      ("Imports", "/Imports", "/Saved\\u{20}"),
    ] {
      readonly["project"] = project
      readonly["checkout"] = checkout
      readonly["folder"] = folder
      guard let display = LessonPanelInput.unassigned(readonly), !display.permitsSave,
        display.project == project else { throw Refusal.invalid }
    }

    let row: Object = [
      "ref": String(repeating: "a", count: 64), "created": 100,
      "problem": "The last row was missing.", "project": "Imports",
    ]
    let originalPage: Object = [
      "state": "list", "items": [row], "withheld": 0, "more": false, "capacity": "available",
    ]
    func page(_ changes: Object) -> UnassignedPage? {
      try? UnassignedPage(originalPage.merging(changes) { _, new in new })
    }
    guard page([:])?.items.count == 1,
      page(["items": [], "setup": "not-configured"])?.emptyMessage.contains("set up") == true,
      page(["items": [], "setup": "no-approvals"])?.emptyMessage.contains("No checkout") == true,
      page(["items": [], "setup": "no-approvals", "capacity": "installation"])?.capacity == "installation",
      page(["items": [], "setup": "not-configured", "capacity": "installation"]) == nil,
      page(["items": [], "setup": "unexpected"]) == nil, page(["setup": "not-configured"]) == nil,
      page(["items": [], "setup": "no-approvals", "withheld": 1]) == nil,
      page(["capacity": "pending"])?.caution.contains("dismiss") == true,
      page(["capacity": "combined"])?.caution.contains("expire") == true,
      page(["capacity": "installation"])?.caution.isEmpty == false,
      page(["withheld": 1])?.caution.contains("withheld") == true,
      page(["items": [row, row]]) == nil, page(["more": 1]) == nil,
      page(["capacity": "unexpected"]) == nil, page(["withheld": -1]) == nil,
      page(["inspected": false]) == nil, page(["inspected": 1]) == nil,
      page(["items": [row.merging(["fix": "Text"]) { _, new in new }]]) == nil,
      page(["items": [row.merging(["ref": "short"]) { _, new in new }]]) == nil
    else { throw Refusal.invalid }
    let alternate = row.merging(["ref": pair, "project": "Checkout"]) { _, new in new }
    guard page(["items": [row, alternate]])?.items.count == 2,
      let queue = page([:]), let inspected = page(["inspected": true]) else { throw Refusal.invalid }
    try sectionStates(originalPage)
    try unassignedInterruptionCheck(pair, queue: queue, inspected: inspected)
    try unassignedDestinationCheck()
    print("Native unassigned draft and list contracts checked")
  }

  private static func sectionStates(_ page: Object) throws {
    let frame = NSRect(x: 188, y: 0, width: 692, height: 186)
    let pending = UnassignedView(frame: frame, dark: false, inline: true)
    pending.layoutSubtreeIfNeeded()
    guard pending.back.isHidden, pending.intro.isHidden, !pending.primary.isEnabled,
      pending.status.stringValue.contains("Checking drafts") else { throw Refusal.invalid }
    pending.populate(nil, number: 0, notice: "unavailable")
    pending.layoutSubtreeIfNeeded()
    guard pending.intro.isHidden, !pending.status.isHidden,
      pending.status.stringValue.contains("Couldn’t check"),
      pending.primary.isEnabled, pending.rows.isEmpty
    else { throw Refusal.invalid }
    var hidden = page
    hidden["items"] = [Object]()
    hidden["withheld"] = 1
    let withheld = UnassignedView(frame: frame, dark: true, inline: true)
    withheld.populate(try UnassignedPage(hidden), number: 0, notice: nil)
    withheld.layoutSubtreeIfNeeded()
    guard !withheld.warning.isHidden, withheld.warning.stringValue.contains("1 withheld"),
      !withheld.intro.isHidden, withheld.intro.stringValue.contains("No visible drafts"),
      withheld.frame == pending.frame, withheld.scroll.frame == pending.scroll.frame
    else { throw Refusal.invalid }
  }

  private static func unassignedInterruptionCheck(
    _ pair: String, queue: UnassignedPage, inspected: UnassignedPage
  ) throws {
    let receipt = LessonReceipt()
    receipt.interruptDesktop(.save(checkout: "/Imports", folder: "/Saved", pair: pair))
    let original: Object = ["checkout": "/Imports", "source": "/Saved", "inspection": pair]
    let other: Object = ["checkout": "/Reports", "source": "/Saved", "inspection": pair]
    let misplaced: Object = ["checkout": "/Imports", "source": "/Other", "inspection": pair]
    receipt.inspectedDesktop(inspected, request: [:])
    receipt.inspectedDesktop(inspected, request: other)
    receipt.inspectedDesktop(inspected, request: misplaced)
    receipt.inspectedDesktop(queue, request: original)
    receipt.interruptDesktop(.dismiss)
    guard !Selection().permitsConfirmation(receipt), receipt.desktopSaveInterrupted,
      receipt.desktopInterrupted?.inspection(original) == pair
    else { throw Refusal.invalid }
    receipt.inspectedDesktop(inspected, request: original)
    guard receipt.desktopInterrupted == nil, Selection().permitsConfirmation(receipt) else { throw Refusal.invalid }

    receipt.interruptDesktop(.dismiss)
    let queueOnly: Object = ["inspection": "queue"]
    receipt.inspectedDesktop(queue, request: queueOnly)
    guard receipt.desktopInterrupted?.inspection([:]) == "queue" else { throw Refusal.invalid }
    receipt.inspectedDesktop(inspected, request: queueOnly)
    guard receipt.desktopInterrupted == nil else { throw Refusal.invalid }
  }

  private static func unassignedDestinationCheck() throws {
    let checkout = try Folder(root.appendingPathComponent("Imports"))
    let saved = try Folder(root.appendingPathComponent("Saved"))
    let other = try Folder(root.appendingPathComponent("Reports"))
    for project in [checkout, other] {
      let incomplete = Selection(checkout: project)
      guard incomplete.reviewDestination.isEmpty, incomplete.permitsConfirmation(LessonReceipt())
      else { throw Refusal.invalid }
    }
    let temporary = root.appendingPathComponent("TemporaryDestination")
    try FileManager.default.createDirectory(at: temporary, withIntermediateDirectories: false)
    let missing = Selection(checkout: checkout, saved: try Folder(temporary))
    try FileManager.default.removeItem(at: temporary)
    guard missing.reviewDestination.isEmpty, !missing.permitsConfirmation(LessonReceipt())
    else { throw Refusal.invalid }
    var selection = Selection(checkout: checkout, saved: saved)
    let checkoutID = String(repeating: "a", count: 64)
    guard selection.bind(["checkoutId": checkoutID, "revisionId": String(repeating: "b", count: 64),
      "stamp": String(repeating: "c", count: 64)], key: "saved"),
      selection.reviewDestination["revisionId"] as? String == String(repeating: "b", count: 64),
      selection.draftDestination.count == 3,
      selection.draftDestination["checkoutId"] as? String == checkoutID,
      selection.draftDestination["revisionId"] == nil
    else { throw Refusal.invalid }

    var pinned = selection
    pinned.saved = nil
    guard pinned.permitsConfirmation(LessonReceipt()), pinned.reviewDestination["source"] == nil,
      pinned.reviewDestination["checkoutId"] as? String == checkoutID, !pinned.unchanged(since: selection)
    else { throw Refusal.invalid }
    let unsupported = root.appendingPathComponent("Format\u{200D}Path")
    try FileManager.default.createDirectory(at: unsupported, withIntermediateDirectories: false)
    defer { try? FileManager.default.removeItem(at: unsupported) }
    let folder = try Folder(unsupported)
    selection.checkout = folder
    guard selection.draftDestination.isEmpty, !selection.permitsConfirmation(LessonReceipt()) else { throw Refusal.invalid }
    selection.checkout = checkout
    selection.saved = folder
    guard selection.draftDestination.isEmpty, !selection.permitsConfirmation(LessonReceipt()) else { throw Refusal.invalid }
  }
}
