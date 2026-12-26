import AppKit

// One layer tree per gesture. No page snapshots, display timers or bridge
// round trips on the animation path. AppKit supplies the elastic progress.
@MainActor final class SwipeFeedback: NSView {
  private let bubble = CALayer(), arrow = CAShapeLayer(), halo = CAGradientLayer()
  private let mint = NSColor(srgbRed: 0.54, green: 0.91, blue: 0.79, alpha: 1)
  private let ink = NSColor(srgbRed: 0.03, green: 0.13, blue: 0.16, alpha: 1)
  private let reduced = NSWorkspace.shared.accessibilityDisplayShouldReduceMotion

  init(_ bounds: NSRect, forward: Bool) {
    super.init(frame: bounds)
    autoresizingMask = [.width, .height]
    wantsLayer = true
    setAccessibilityElement(false)
    guard let layer else { return }
    halo.type = .radial
    halo.bounds = CGRect(x: 0, y: 0, width: 168, height: 244)
    halo.startPoint = CGPoint(x: 0.5, y: 0.5)
    halo.endPoint = CGPoint(x: 1, y: 1)
    halo.colors = [mint.withAlphaComponent(0.36).cgColor, mint.withAlphaComponent(0).cgColor]
    layer.addSublayer(halo)
    bubble.bounds = CGRect(x: 0, y: 0, width: 48, height: 48)
    bubble.cornerRadius = 24
    bubble.borderWidth = 1.25
    bubble.borderColor = mint.cgColor
    bubble.shadowColor = mint.cgColor
    bubble.shadowRadius = 14
    bubble.shadowOffset = .zero
    bubble.shadowPath = CGPath(ellipseIn: bubble.bounds, transform: nil)
    layer.addSublayer(bubble)
    arrow.frame = bubble.bounds
    let path = CGMutablePath()
    path.move(to: CGPoint(x: 33, y: 24))
    path.addLine(to: CGPoint(x: 15, y: 24))
    path.move(to: CGPoint(x: 23, y: 32))
    path.addLine(to: CGPoint(x: 15, y: 24))
    path.addLine(to: CGPoint(x: 23, y: 16))
    arrow.path = path
    arrow.lineWidth = 2.6
    arrow.lineCap = .round
    arrow.lineJoin = .round
    arrow.fillColor = nil
    if forward { arrow.setAffineTransform(CGAffineTransform(scaleX: -1, y: 1)) }
    bubble.addSublayer(arrow)
    update(0, forward: forward)
  }

  required init?(coder: NSCoder) { nil }
  override func hitTest(_ point: NSPoint) -> NSView? { nil }

  func update(_ fraction: CGFloat, forward: Bool) {
    let amount = min(1, abs(fraction))
    let progress = reduced ? 1 : 1 - pow(1 - min(1, amount * 2.4), 3)
    let inset = -26 + 78 * progress
    let emphasis = min(1, max(0, (amount - 0.20) * 5))
    let scale = reduced ? 1 : 0.82 + 0.18 * progress + 0.07 * sin(emphasis * .pi)
    CATransaction.begin()
    CATransaction.setDisableActions(true)
    bubble.position = CGPoint(x: forward ? bounds.width - inset : inset, y: bounds.midY)
    bubble.setAffineTransform(CGAffineTransform(scaleX: scale, y: scale))
    bubble.opacity = Float(min(1, amount * 15))
    bubble.backgroundColor = ink.blended(withFraction: emphasis, of: mint)?.cgColor
    arrow.strokeColor = mint.blended(withFraction: emphasis, of: ink)?.cgColor
    bubble.shadowOpacity = Float(emphasis * 0.55)
    halo.position = CGPoint(x: forward ? bounds.width : 0, y: bounds.midY)
    halo.opacity = reduced ? 0 : Float(progress)
    CATransaction.commit()
  }

  func finish(committed: Bool) {
    guard committed, !reduced else { removeFromSuperview(); return }
    NSAnimationContext.runAnimationGroup { context in
      context.duration = 0.16
      context.timingFunction = CAMediaTimingFunction(name: .easeOut)
      animator().alphaValue = 0
    } completionHandler: { [weak self] in self?.removeFromSuperview() }
  }
}
