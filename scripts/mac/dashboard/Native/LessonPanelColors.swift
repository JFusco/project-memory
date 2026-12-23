import AppKit

struct LessonPanelColors {
  let dark: Bool
  func color(_ night: Int, _ day: Int) -> NSColor {
    return Self.rgb(dark ? night : day)
  }

  private static func rgb(_ hex: Int) -> NSColor {
    NSColor(
      srgbRed: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255,
      blue: CGFloat(hex & 255) / 255, alpha: 1)
  }

  // The build takes these from the same CSS declarations as the Activity inputs.
  private func input(_ token: String, fallback: NSColor) -> NSColor {
    let key = "Input" + (dark ? "Dark" : "Light") + token
    guard let value = Bundle.main.object(forInfoDictionaryKey: key) as? Int,
      (0...0xFFFFFF).contains(value) else { return fallback }
    return Self.rgb(value)
  }

  var inputBorder: NSColor { input("soft", fallback: .labelColor) }
  var mint: NSColor { input("mint", fallback: .keyboardFocusIndicatorColor) }
  var bright: NSColor { color(0xEAF4FB, 0x142B36) }
  var muted: NSColor { color(0xA9C1D1, 0x496274) }
  var line: NSColor { color(0x283F51, 0xCBDDE3) }
  var field: NSColor { color(0x0F2131, 0xFFFFFF) }
  var error: NSColor { color(0xFFB5A4, 0xA02420) }
}
