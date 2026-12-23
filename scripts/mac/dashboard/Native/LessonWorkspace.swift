import AppKit

// The page owns the navigation rail. The editor is a native sibling above
// the content area. Neither the DOM nor page messages contain its controls.
@MainActor final class LessonWorkspace: NSView {
  private(set) var editor: LessonPanelController?

  override func layout() {
    super.layout()
    let rail: CGFloat = bounds.width > 1080 ? 212 : 188
    editor?.view.frame = NSRect(x: rail, y: 0, width: max(0, bounds.width - rail), height: bounds.height)
  }

  func hideEditor() {
    let old = editor
    editor = nil
    old?.detach()
    old?.view.removeFromSuperview()
    subviews.first?.setAccessibilityHidden(false)
  }

  func display(_ input: LessonPanelInput, dark: Bool, deadline: TimeInterval,
    send: @escaping @MainActor ([String: String]) -> Void)
  {
    hideEditor()
    let active = LessonPanelController(input, deadline: deadline, dark: dark, completion: send)
    editor = active
    subviews.first?.setAccessibilityHidden(true)
    addSubview(active.view, positioned: .above, relativeTo: nil)
    needsLayout = true
    layoutSubtreeIfNeeded()
    active.activate()
  }
}
