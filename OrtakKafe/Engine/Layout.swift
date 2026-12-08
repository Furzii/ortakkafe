import Foundation

/// Oyun dünyası 1200 x 700 birimlik yatay bir alan. (0,0) sol alt köşe.
enum Layout {
    static let width: Double = 1200
    static let height: Double = 700
    static let maxTables = 12

    static let door = Vec(x: 70, y: 60)
    static let counterY: Double = 600

    static let barStation = Vec(x: 250, y: 615)
    static let kitchenStation = Vec(x: 950, y: 615)
    static let pass = Vec(x: 600, y: 610)

    static let barStand = Vec(x: 250, y: 550)
    static let kitchenStand = Vec(x: 950, y: 550)
    static let passStand = Vec(x: 600, y: 548)

    static func station(_ s: Station) -> Vec { s == .bar ? barStation : kitchenStation }
    static func stationStand(_ s: Station) -> Vec { s == .bar ? barStand : kitchenStand }

    private static let cols: [Double] = [340, 540, 740, 940]
    private static let rows: [Double] = [430, 290, 150]

    static func tablePos(_ index: Int) -> Vec {
        let i = max(0, min(maxTables - 1, index))
        return Vec(x: cols[i % 4], y: rows[i / 4])
    }

    static func seat(for table: CafeTable) -> Vec { table.pos + Vec(x: 52, y: 6) }
    static func stand(for table: CafeTable) -> Vec { table.pos + Vec(x: -58, y: 0) }

    static func queueSpot(_ i: Int) -> Vec { Vec(x: 70, y: 120 + Double(i) * 48) }

    static func idleSpot(for role: StaffRole?, index: Int) -> Vec {
        switch role {
        case .barista: return barStand + Vec(x: Double(index % 3) * 40 - 40, y: -10)
        case .cook: return kitchenStand + Vec(x: Double(index % 3) * 40 - 40, y: -10)
        case .cleaner: return Vec(x: 1130, y: 120 + Double(index % 4) * 50)
        case .waiter: return passStand + Vec(x: Double(index % 4) * 45 - 80, y: -60)
        case nil: return Vec(x: 600, y: 470)
        }
    }
}
