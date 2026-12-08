import UIKit
import SwiftUI

extension UIColor {
    convenience init(hex: UInt32, alpha: CGFloat = 1) {
        self.init(red: CGFloat((hex >> 16) & 0xFF) / 255,
                  green: CGFloat((hex >> 8) & 0xFF) / 255,
                  blue: CGFloat(hex & 0xFF) / 255,
                  alpha: alpha)
    }

    func mixed(with other: UIColor, _ t: CGFloat) -> UIColor {
        var r1: CGFloat = 0, g1: CGFloat = 0, b1: CGFloat = 0, a1: CGFloat = 0
        var r2: CGFloat = 0, g2: CGFloat = 0, b2: CGFloat = 0, a2: CGFloat = 0
        getRed(&r1, green: &g1, blue: &b1, alpha: &a1)
        other.getRed(&r2, green: &g2, blue: &b2, alpha: &a2)
        return UIColor(red: r1 + (r2 - r1) * t, green: g1 + (g2 - g1) * t,
                       blue: b1 + (b2 - b1) * t, alpha: a1 + (a2 - a1) * t)
    }
}

extension Color {
    init(hex: UInt32) { self.init(UIColor(hex: hex)) }
}

enum Palette {
    static let customerShirts: [UInt32] = [0xE74C3C, 0x3498DB, 0x9B59B6, 0x1ABC9C, 0xF39C12, 0x34495E, 0xE84393, 0x6C5CE7]
    static let skin: [UInt32] = [0xF5CBA7, 0xE0AC69, 0xC68642, 0x8D5524]
    static let players: [UInt32] = [0xFF3B30, 0x007AFF, 0xFFCC00, 0xAF52DE]

    static func role(_ r: StaffRole) -> UInt32 {
        switch r {
        case .waiter: return 0x2C3E50
        case .barista: return 0x8E5A2B
        case .cook: return 0xF4F4F4
        case .cleaner: return 0x27AE60
        }
    }

    static func roleLetter(_ r: StaffRole) -> String {
        switch r {
        case .waiter: return "G"
        case .barista: return "B"
        case .cook: return "U"
        case .cleaner: return "K"
        }
    }

    static let ink = UIColor(hex: 0x1D1D1F)
    static let paper = UIColor(hex: 0xFFFDF7)
    static let good = UIColor(hex: 0x34C759)
    static let warn = UIColor(hex: 0xFF9500)
    static let bad = UIColor(hex: 0xFF3B30)
}
