import AppKit

// The page owns the navigation rail. The editor is a native sibling above
// the content area. Neither the DOM nor page messages contain its controls.
@MainActor final class LessonWorkspace: NSView {
  private(set) var editor: LessonPanelController?
  private(set) weak var unassignedView: UnassignedView?
  private weak var beforeDrafts: NSResponder?

  private(set) weak var sourceView: ProposalSettingsView?
  private weak var desktopView: DesktopSettingsView?
  private let shield = NSView()
  private var automatic = true

  func showUnassigned(_ view: UnassignedView) {
    if unassignedView == nil, let window {
      beforeDrafts = window.firstResponder
      automatic = window.autorecalculatesKeyViewLoop
      window.autorecalculatesKeyViewLoop = false
    }
    unassignedView?.retire()
    unassignedView?.removeFromSuperview()
    subviews.first?.setAccessibilityHidden(true)
    unassignedView = view
    addSubview(view, positioned: .above, relativeTo: nil)
    needsLayout = true
    layoutSubtreeIfNeeded()
    view.configureFocus(nil)
  }

  func hideUnassigned() {
    guard let view = unassignedView else { return }
    hideEditor()
    view.retire()
    view.removeFromSuperview()
    unassignedView = nil
    subviews.first?.setAccessibilityHidden(false)
    window?.autorecalculatesKeyViewLoop = automatic
    window?.makeFirstResponder(beforeDrafts)
    beforeDrafts = nil
  }

  func showSources(_ view: ProposalSettingsView) {
    subviews.first?.setAccessibilityHidden(true)
    shield.wantsLayer = true
    shield.layer?.backgroundColor = view.colors.canvas.withAlphaComponent(0.30).cgColor
    addSubview(shield)
    sourceView = view
    addSubview(view, positioned: .above, relativeTo: shield)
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
    needsLayout = true
    layoutSubtreeIfNeeded()
    page.configureFocus()
    window?.makeFirstResponder(page.back)
  }

  func hideDesktop() {
    desktopView?.removeFromSuperview()
    desktopView = nil
    sourceView?.isHidden = false
    window?.makeFirstResponder(sourceView?.desktop)
  }

  func hideSources() {
    window?.autorecalculatesKeyViewLoop = automatic
    shield.removeFromSuperview()
    sourceView = nil
    subviews.first?.setAccessibilityHidden(false)
  }

  override func layout() {
    super.layout()
    let rail: CGFloat = bounds.width > 1080 ? 212 : 188
    let content = NSRect(x: rail, y: 0, width: max(0, bounds.width - rail), height: bounds.height)
    unassignedView?.frame = content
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
    unassignedView?.isHidden = false
    subviews.first?.setAccessibilityHidden(unassignedView != nil)
  }

  func display(_ input: LessonPanelInput, dark: Bool, deadline: TimeInterval,
    send: @escaping @MainActor ([String: String]) -> Void)
  {
    hideEditor()
    let active = LessonPanelController(input, deadline: deadline, dark: dark, completion: send)
    editor = active
    unassignedView?.isHidden = true
    subviews.first?.setAccessibilityHidden(true)
    addSubview(active.view, positioned: .above, relativeTo: nil)
    needsLayout = true
    layoutSubtreeIfNeeded()
    active.activate()
  }
}
