import AppKit

// Draw the same vector at each pixel size without depending on a screen.
func render(_ source: NSImage, pixels: Int) -> Data {
    let image = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: pixels, pixelsHigh: pixels,
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
        colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    let bounds = NSRect(x: 0, y: 0, width: pixels, height: pixels)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: image)!
    NSGraphicsContext.current!.cgContext.clear(bounds)
    source.draw(in: bounds)
    NSGraphicsContext.restoreGraphicsState()
    return image.representation(using: .png, properties: [:])!
}

guard let source = NSImage(contentsOfFile: CommandLine.arguments[1]) else {
    fatalError("Unable to load the Project Memory icon")
}
let directory = URL(fileURLWithPath: CommandLine.arguments[2])
for size in [16, 32, 128, 256, 512] {
    for density in [1, 2] {
        let suffix = density == 2 ? "@2x" : ""
        let name = "icon_\(size)x\(size)\(suffix).png"
        try render(source, pixels: size * density).write(to: directory.appendingPathComponent(name))
    }
}
