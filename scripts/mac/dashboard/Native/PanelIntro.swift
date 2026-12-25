import AppKit
import QuartzCore

extension LessonWorkspace {
  func introduce(_ view: NSView) {
    guard !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion else { return }
    view.wantsLayer = true
    let fade = CABasicAnimation(keyPath: "opacity")
    fade.fromValue = 0.6
    fade.toValue = 1
    fade.duration = 0.16
    view.layer?.add(fade, forKey: "intro")
  }
}
