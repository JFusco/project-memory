import Foundation

// Keep a confirmation local to one signed exchange. Nothing here changes
// the project picker or grants permission to save a lesson.
struct UnassignedDestination {
  private let preview: LessonPanelInput
  private let folders: Selection

  init?(_ input: LessonPanelInput) {
    guard input.desktopDraft, input.canConfirm == true, !input.permitsSave,
      let project = try? Folder(URL(fileURLWithPath: input.checkout)),
      let saved = try? Folder(URL(fileURLWithPath: input.folder))
    else { return nil }
    preview = input
    folders = Selection(checkout: project, saved: saved)
    guard matches(input) else { return nil }
  }

  // draftDestination rechecks physical identities and local storage.
  func matches(_ input: LessonPanelInput) -> Bool {
    let current = folders.draftDestination
    guard let root = current["checkout"] as? String, let source = current["source"] as? String else { return false }
    return root.utf8.elementsEqual(input.checkout.utf8) && source.utf8.elementsEqual(input.folder.utf8)
      && root.utf8.elementsEqual(preview.checkout.utf8) && source.utf8.elementsEqual(preview.folder.utf8)
      && preview.project.utf8.elementsEqual(input.project.utf8)
  }

  func permitsEditor(_ input: LessonPanelInput) -> Bool {
    guard input.permitsSave, input.correction == nil, matches(input),
      input.operation == preview.operation, input.symptom == preview.symptom else { return false }
    return zip(preview.original, input.original).allSatisfy { $0.utf8.elementsEqual($1.utf8) }
  }
}

extension Selection {
  // A missing selection is normal. A previously selected folder that
  // failed validation must never be treated as missing.
  @MainActor func permitsConfirmation(_ receipt: LessonReceipt) -> Bool {
    guard receipt.desktopInterrupted == nil else { return false }
    if saved != nil { return !draftDestination.isEmpty }
    guard let checkout else { return checkoutID == nil && revisionID == nil }
    guard checkout.current, let root = checkout.physicalPath else { return false }
    return ProposalEnrollment.safe(root)
  }

  // A dashboard change must not convert an earlier offer into authority
  // for a different destination. This also covers a checkout without a folder.
  func unchanged(since original: Selection) -> Bool {
    func same(_ first: Folder?, _ second: Folder?) -> Bool {
      guard let first, let second else { return first == nil && second == nil }
      return first.current && second.current && first.path.utf8.elementsEqual(second.path.utf8)
    }
    return checkoutID == original.checkoutID && revisionID == original.revisionID
      && same(checkout, original.checkout) && same(saved, original.saved)
  }

  // List and recovery inspection use only the physical pair. Opening
  // a draft also carries the dashboard's pinned revision, when present.
  var reviewDestination: Object {
    var result = draftDestination
    if saved == nil, let checkout, checkout.current,
      let root = checkout.physicalPath, ProposalEnrollment.safe(root),
      checkoutID != nil || revisionID != nil
    {
      result["checkout"] = root
      result["checkoutId"] = checkoutID
    }
    if !result.isEmpty { result["revisionId"] = revisionID }
    return result
  }

  var draftDestination: Object {
    guard let scope = enrollment, let folder = scope.saved?.physicalPath,
      let project = scope.checkout, project.current, let root = project.physicalPath,
      ProposalEnrollment.safe(root), ProposalEnrollment.safe(folder)
    else { return [:] }
    var result: Object = ["checkout": root, "source": folder]
    result["checkoutId"] = scope.checkoutID
    return result
  }
}
