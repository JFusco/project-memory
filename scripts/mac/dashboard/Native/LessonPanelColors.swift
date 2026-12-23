import AppKit

struct LessonPanelColors {
  let dark: Bool
  private static func rgb(_ hex: Int) -> NSColor {
    NSColor(
      srgbRed: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255,
      blue: CGFloat(hex & 255) / 255, alpha: 1)
  }

  // The build takes these from the compiled Tailwind theme for both screens.
  private func input(_ token: String, fallback: NSColor) -> NSColor {
    let key = "Input" + (dark ? "Dark" : "Light") + token
    guard let value = Bundle.main.object(forInfoDictionaryKey: key) as? Int,
      (0...0xFFFFFF).contains(value) else { return fallback }
    return Self.rgb(value)
  }

  var inputBorder: NSColor { input("edge", fallback: .labelColor) }
  var mint: NSColor { input("accent", fallback: .keyboardFocusIndicatorColor) }
  var bright: NSColor { input("ink", fallback: .labelColor) }
  var muted: NSColor { input("muted", fallback: .secondaryLabelColor) }
  var line: NSColor { input("divider", fallback: .separatorColor) }
  var field: NSColor { input("field", fallback: .textBackgroundColor) }
  var error: NSColor { input("error", fallback: .systemRed) }

  var canvas: NSColor { input("canvas", fallback: .windowBackgroundColor) }
  var bar: NSColor { input("bar", fallback: .controlBackgroundColor) }
  var badge: NSColor { input("badge", fallback: .controlBackgroundColor) }
  var badgeText: NSColor { input("badge-text", fallback: .labelColor) }
  var onAccent: NSColor { input("on-accent", fallback: .selectedControlTextColor) }

  // These are CSS pixels in the dashboard and points in AppKit.
  static func metric(_ token: String) -> CGFloat {
    guard let size = Bundle.main.object(forInfoDictionaryKey: "Input-" + token) as? Int,
      (1...99).contains(size) else { preconditionFailure("Missing signed control metric") }
    return CGFloat(size)
  }
  static let height = metric("spacing-control-height")
  static let inset = metric("spacing-control-inset")
  static let end = metric("spacing-control-end")
  static let icon = metric("spacing-control-icon")
  static let radius = metric("radius-control")
  static let size = metric("text-control")

  func drawInput(_ box: NSRect, focused: Bool, invalid: Bool = false) {
    let radius = Self.radius
    let path = NSBezierPath(roundedRect: box, xRadius: radius, yRadius: radius)
    field.setFill()
    path.fill()
    (invalid ? error : inputBorder).setStroke()
    path.lineWidth = 1
    path.stroke()
    if focused {
      let ring = NSBezierPath(roundedRect: box.insetBy(dx: -3.5, dy: -3.5),
        xRadius: radius + 3.5, yRadius: radius + 3.5)
      (invalid ? error : mint).setStroke()
      ring.lineWidth = 2
      ring.stroke()
    }
  }
}
