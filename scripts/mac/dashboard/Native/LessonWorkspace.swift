import AppKit

// The page owns the navigation rail. The editor is a native sibling above
// the content area. Neither the DOM nor page messages contain its controls.
@MainActor final class LessonWorkspace: NSView {
  private(set) var editor: LessonPanelController?
  private(set) weak var unassignedView: UnassignedView?
  private weak var beforeDrafts: NSResponder?
  private weak var pageNext: NSView?
  private var draftsAutomatic = true
  private weak var beforeEditor: NSResponder?

  private(set) weak var sourceView: ProposalSettingsView?
  private weak var desktopView: DesktopSettingsView?
  private let shield = NSView()
  private var automatic = true

  // Keep unsaved changes in the native editor even for sidebar clicks,
  // Cmd-W and Quit. Invalidations (e.g. a renderer crash) still retire it.
  override func hitTest(_ point: NSPoint) -> NSView? {
    guard let hit = super.hitTest(point) else { return nil }
    if let editor, !hit.isDescendant(of: editor.view), editor.hasChanges { return self }
    return hit
  }

  override func mouseDown(with event: NSEvent) {
    if !keepEditing() { super.mouseDown(with: event) }
  }

  func keepEditing() -> Bool {
    guard let editor, editor.hasChanges else { return false }
    editor.resetDiscard()
    let hint = editor.view.hint
    hint.textColor = editor.view.colors.error
    hint.stringValue = "Save your changes or select Cancel twice to discard them before leaving."
    NSAccessibility.post(element: hint, notification: .valueChanged)
    return true
  }

  func showUnassigned(_ view: UnassignedView) {
    let takeFocus = !view.inline || unassignedView != nil
    if unassignedView == nil, let window {
      if view.inline { pageNext = subviews.first?.nextKeyView }
      else { beforeDrafts = window.firstResponder }
      // Lesson Sources can temporarily cover the strip with its own loop.
      draftsAutomatic = window.autorecalculatesKeyViewLoop
      window.autorecalculatesKeyViewLoop = false
    }
    unassignedView?.retire()
    unassignedView?.removeFromSuperview()
    subviews.first?.setAccessibilityHidden(!view.inline)
    unassignedView = view
    addSubview(view, positioned: .above, relativeTo: nil)
    introduce(view)
    needsLayout = true
    layoutSubtreeIfNeeded()
    view.configureFocus(nil, takeFocus: takeFocus)
  }

  func hideUnassigned() {
    guard let view = unassignedView else { return }
    hideEditor()
    view.retire()
    view.removeFromSuperview()
    unassignedView = nil
    subviews.first?.setAccessibilityHidden(false)
    if view.inline {
      subviews.first?.nextKeyView = pageNext
      pageNext = nil
    }
    window?.autorecalculatesKeyViewLoop = draftsAutomatic
    guard !view.inline else {
      // Closing an unedited draft can restore its loading strip just before
      // removal. Only repair focus if AppKit fell back to the window itself.
      if let window, window.firstResponder === window, window.attachedSheet == nil,
        sourceView == nil, let page = subviews.first, !page.isHiddenOrHasHiddenAncestor
      {
        window.makeFirstResponder(page)
      }
      return
    }
    window?.makeFirstResponder(beforeDrafts)
    beforeDrafts = nil
  }

  func showSources(_ view: ProposalSettingsView) {
    subviews.first?.setAccessibilityHidden(true)
    unassignedView?.isHidden = true
    shield.wantsLayer = true
    shield.layer?.backgroundColor = view.colors.canvas.withAlphaComponent(0.30).cgColor
    addSubview(shield)
    sourceView = view
    addSubview(view, positioned: .above, relativeTo: shield)
    introduce(view)
    needsLayout = true
    layoutSubtreeIfNeeded()
    guard let window else { return }
    automatic = window.autorecalculatesKeyViewLoop
    window.autorecalculatesKeyViewLoop = false
    view.configureFocus()
    window.makeFirstResponder(view.back)
  }

  // Keep sourceView attached while its Desktop page is open. This also
  // keeps WebKit and the script bridge outside the native permission flow.
  func showDesktop(_ page: DesktopSettingsView) {
    sourceView?.isHidden = true
    desktopView = page
    addSubview(page, positioned: .above, relativeTo: shield)
    introduce(page)
    needsLayout = true
    layoutSubtreeIfNeeded()
    page.configureFocus()
    window?.makeFirstResponder(page.back)
  }

  func hideDesktop() {
    desktopView?.removeFromSuperview()
    desktopView = nil
    sourceView?.isHidden = false
    if let sourceView { introduce(sourceView) }
    window?.makeFirstResponder(sourceView?.desktop)
  }

  func hideSources() {
    window?.autorecalculatesKeyViewLoop = automatic
    shield.removeFromSuperview()
    sourceView = nil
    unassignedView?.isHidden = false
    subviews.first?.setAccessibilityHidden(false)
  }

  override func layout() {
    super.layout()
    let rail: CGFloat = bounds.width > 1080 ? 224 : 188
    let content = NSRect(x: rail, y: 0, width: max(0, bounds.width - rail), height: bounds.height)
    // Keep this reservation constant, including when the private list is empty.
    if let view = unassignedView {
      view.frame = view.inline ? NSRect(x: rail, y: 0, width: content.width, height: 186) : content
    }
    editor?.view.frame = content
    shield.frame = bounds
    sourceView?.frame = content
    desktopView?.frame = content
  }

  func hideEditor() {
    let old = editor
    editor = nil
    old?.detach()
    old?.view.removeFromSuperview()
    unassignedView?.isHidden = sourceView != nil
    if let beforeEditor { window?.makeFirstResponder(beforeEditor) }
    beforeEditor = nil
    subviews.first?.setAccessibilityHidden(unassignedView?.inline == false || sourceView != nil)
  }

  func display(_ input: LessonPanelInput, dark: Bool, deadline: TimeInterval,
    send: @escaping @MainActor ([String: String]) -> Void)
  {
    hideEditor()
    let active = LessonPanelController(input, deadline: deadline, dark: dark, completion: send)
    beforeEditor = window?.firstResponder
    editor = active
    unassignedView?.isHidden = true
    subviews.first?.setAccessibilityHidden(true)
    addSubview(active.view, positioned: .above, relativeTo: nil)
    introduce(active.view)
    needsLayout = true
    layoutSubtreeIfNeeded()
    active.activate()
  }
}
