import AppKit

let taille = 1024
guard CommandLine.arguments.count > 1 else {
    FileHandle.standardError.write(Data("usage: icon <sortie.png>\n".utf8))
    exit(1)
}
guard let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: taille, pixelsHigh: taille,
                                 bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                                 colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0),
      let ctx = NSGraphicsContext(bitmapImageRep: rep) else { exit(1) }
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = ctx

func couleur(_ h: UInt32) -> NSColor {
    NSColor(srgbRed: CGFloat((h >> 16) & 255) / 255, green: CGFloat((h >> 8) & 255) / 255,
            blue: CGFloat(h & 255) / 255, alpha: 1)
}

let T = CGFloat(taille)
// Carré arrondi (marge de 100 px, convention macOS)
let carre = NSRect(x: 100, y: 100, width: T - 200, height: T - 200)
couleur(0x06121c).setFill()
NSBezierPath(roundedRect: carre, xRadius: 185, yRadius: 185).fill()

let c = NSPoint(x: T / 2, y: T / 2)
let a: CGFloat = 330, b: CGFloat = 150, inclinaison: CGFloat = -25 * .pi / 180

func point(_ t: CGFloat) -> NSPoint {
    let x = a * cos(t), y = b * sin(t)
    return NSPoint(x: c.x + x * cos(inclinaison) - y * sin(inclinaison),
                   y: c.y + x * sin(inclinaison) + y * cos(inclinaison))
}

// Orbite
let orbite = NSBezierPath()
for i in 0...180 {
    let p = point(CGFloat(i) / 180 * 2 * .pi)
    if i == 0 { orbite.move(to: p) } else { orbite.line(to: p) }
}
orbite.close()
orbite.lineWidth = 14
couleur(0x9dbccb).setStroke()
orbite.stroke()

// Astre central
couleur(0xff7657).setFill()
NSBezierPath(ovalIn: NSRect(x: c.x - 85, y: c.y - 85, width: 170, height: 170)).fill()

// Planète
let p = point(0.9)
couleur(0xe8f1f5).setFill()
NSBezierPath(ovalIn: NSRect(x: p.x - 38, y: p.y - 38, width: 76, height: 76)).fill()

NSGraphicsContext.restoreGraphicsState()
guard let png = rep.representation(using: .png, properties: [:]) else { exit(1) }
do { try png.write(to: URL(fileURLWithPath: CommandLine.arguments[1])) } catch { exit(1) }
