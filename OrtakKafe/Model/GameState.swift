import Foundation

struct Vec: Codable, Equatable {
    var x: Double
    var y: Double

    static func + (a: Vec, b: Vec) -> Vec { Vec(x: a.x + b.x, y: a.y + b.y) }
    func distance(to o: Vec) -> Double { ((x - o.x) * (x - o.x) + (y - o.y) * (y - o.y)).squareRoot() }

    /// `speed * dt` kadar hedefe doğru ilerler; vardıysa true döner.
    mutating func move(toward t: Vec, step: Double) -> Bool {
        let d = distance(to: t)
        if d <= step || d < 0.5 { self = t; return true }
        x += (t.x - x) / d * step
        y += (t.y - y) / d * step
        return false
    }
}

enum StaffRole: String, Codable, CaseIterable, Identifiable {
    case waiter    // garson: sipariş alır, servis yapar
    case barista   // içecek tezgâhı (barista / çaycı...)
    case cook      // mutfak (aşçı / usta...)
    case cleaner   // komi: masa toplar
    var id: String { rawValue }

    var station: Station? {
        switch self {
        case .barista: return .bar
        case .cook: return .kitchen
        default: return nil
        }
    }

    var baseSalary: Int {
        switch self {
        case .waiter: return 130
        case .barista: return 160
        case .cook: return 190
        case .cleaner: return 100
        }
    }
}

enum CustomerPhase: String, Codable {
    case queue          // kapıda masa bekliyor
    case walking        // masaya yürüyor
    case readyToOrder   // sipariş vermek istiyor
    case waitingFood    // siparişini bekliyor
    case eating
    case leaving
}

struct Customer: Codable, Identifiable {
    var id: Int
    var pos: Vec
    var target: Vec
    var phase: CustomerPhase
    var tableId: Int?
    var patience: Double
    var maxPatience: Double
    var order: [String] = []    // menü öğe id'leri
    var servedCount: Int = 0
    var eatTimer: Double = 0
    var look: Int               // görünüm (renk) indeksi
    var angry: Bool = false
}

enum TicketStage: String, Codable {
    case queued     // hazırlanmayı bekliyor
    case cooking    // hazırlanıyor
    case ready      // tezgâhta, servise hazır
    case carried    // birinin elinde
}

struct Ticket: Codable, Identifiable {
    var id: Int
    var itemId: String
    var customerId: Int
    var station: Station
    var progress: Double = 0
    var stage: TicketStage = .queued
}

struct CafeTable: Codable, Identifiable {
    var id: Int
    var pos: Vec
    var customerId: Int?
    var dirty: Bool = false
}

enum WorkTask: Codable, Equatable {
    case idle
    case walk(Vec)
    case takeOrder(Int)   // müşteri id
    case cook(Int)        // fiş id
    case pickup(Int)      // fiş id
    case serve(Int)       // fiş id
    case clean(Int)       // masa id
}

/// Hem kiralık personel hem de oyuncuların kendisi bir "Worker".
struct Worker: Codable, Identifiable {
    var id: String          // "s12" personel, "p:<gamePlayerID>" oyuncu
    var name: String
    var role: StaffRole?    // oyuncularda nil: her işi yapabilir
    var isPlayer: Bool
    var skill: Int          // 1...5
    var salary: Int
    var xp: Double = 0
    var pos: Vec
    var task: WorkTask = .idle
    var busy: Double = 0    // hedefte geçen iş süresi
    var carrying: Int?      // elindeki fiş
    var colorIndex: Int
}

struct Candidate: Codable, Identifiable {
    var id: Int
    var name: String
    var role: StaffRole
    var skill: Int
    var salary: Int
    var note: String
}

struct DayStats: Codable {
    var revenue: Int = 0
    var tips: Int = 0
    var ingredients: Int = 0
    var served: Int = 0
    var lost: Int = 0
}

struct DayReport: Codable {
    var day: Int
    var revenue: Int
    var tips: Int
    var ingredients: Int
    var salaries: Int
    var rent: Int
    var served: Int
    var lost: Int
    var net: Int { revenue + tips - ingredients - salaries - rent }
}

enum GamePhase: String, Codable {
    case running
    case dayEnd
    case bankrupt
}

struct GameState: Codable {
    var shopId: String
    var phase: GamePhase = .dayEnd
    var day: Int = 1
    var clock: Double = 0
    var money: Int
    var reputation: Double = 2.5
    var tableCount: Int
    var decorLevel: Int = 0
    var equipmentLevel: Int = 0
    var priceLevel: Int = 0     // -1 ucuz, 0 normal, 1 pahalı
    var tables: [CafeTable] = []
    var customers: [Customer] = []
    var tickets: [Ticket] = []
    var workers: [Worker] = []
    var candidates: [Candidate] = []
    var stats = DayStats()
    var lastReport: DayReport?
    var nextId: Int = 1
    var log: [String] = []

    var shop: ShopType { ShopType.find(shopId) }
    var staff: [Worker] { workers.filter { !$0.isPlayer } }
    var players: [Worker] { workers.filter { $0.isPlayer } }
    var maxStaff: Int { min(12, 3 + tableCount / 2 + decorLevel) }

    var priceMultiplier: Double {
        switch priceLevel {
        case ..<0: return 0.8
        case 1...: return 1.25
        default: return 1.0
        }
    }

    var tableUpgradeCost: Int { 1500 + 600 * max(0, tableCount - shop.baseTables) }
    var decorUpgradeCost: Int { 2000 * (decorLevel + 1) }
    var equipmentUpgradeCost: Int { 2500 * (equipmentLevel + 1) }

    mutating func makeId() -> Int {
        defer { nextId += 1 }
        return nextId
    }

    mutating func addLog(_ s: String) {
        log.append(s)
        if log.count > 4 { log.removeFirst(log.count - 4) }
    }
}

/// Oyuncuların gönderdiği komutlar. Sadece kurucu (host) cihaz uygular.
enum PlayerAction: Codable {
    case tapCustomer(Int)
    case tapTable(Int)
    case tapStation(Station)
    case tapPass
    case moveTo(Vec)
    case hire(Int)
    case fire(String)
    case rerollCandidates
    case buyTable
    case buyDecor
    case buyEquipment
    case setPrice(Int)
    case startDay
}
