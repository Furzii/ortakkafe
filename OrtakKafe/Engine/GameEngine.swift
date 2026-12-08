import Foundation

/// Oyunun tüm kuralları. Sadece kurucu (host) cihazda çalışır;
/// diğer oyuncular sonucu anlık görüntü (snapshot) olarak alır.
enum GameEngine {
    static let dayLength: Double = 150       // bir iş günü = 2,5 dakika
    static let openHour: Double = 9
    static let closeHour: Double = 22
    static let maxQueue = 6
    static let maxUpgradeLevel = 5
    static let rerollCost = 150

    struct PlayerInfo {
        let id: String
        let name: String
    }

    // MARK: - Kurulum

    static func newGame(shopId: String, players: [PlayerInfo]) -> GameState {
        let shop = ShopType.find(shopId)
        var s = GameState(shopId: shopId, money: shop.startMoney, tableCount: shop.baseTables)
        rebuildTables(&s)
        let firstCandidates = CandidateFactory.batch(state: &s)
        s.candidates = firstCandidates
        syncPlayers(&s, players: players)
        s.addLog("\(shop.name) açıldı! Eleman alın ve ilk günü başlatın.")
        return s
    }

    static func rebuildTables(_ s: inout GameState) {
        while s.tables.count < s.tableCount {
            let i = s.tables.count
            s.tables.append(CafeTable(id: i, pos: Layout.tablePos(i)))
        }
    }

    /// Maçtaki oyuncu listesi değişince oyuncu karakterlerini ekler/çıkarır.
    static func syncPlayers(_ s: inout GameState, players: [PlayerInfo]) {
        let ids = Set(players.map { "p:" + $0.id })
        for w in s.workers where w.isPlayer && !ids.contains(w.id) {
            release(&s, workerId: w.id)
        }
        s.workers.removeAll { $0.isPlayer && !ids.contains($0.id) }
        for (i, p) in players.enumerated() {
            let wid = "p:" + p.id
            if let idx = s.workers.firstIndex(where: { $0.id == wid }) {
                s.workers[idx].name = p.name
                s.workers[idx].colorIndex = i
            } else {
                let start = Vec(x: 520 + Double(i) * 55, y: 470)
                s.workers.append(Worker(id: wid, name: p.name, role: nil, isPlayer: true,
                                        skill: 3, salary: 0, pos: start, colorIndex: i))
            }
        }
    }

    static func timeText(_ clock: Double) -> String {
        let h = openHour + min(1, clock / dayLength) * (closeHour - openHour)
        let hour = Int(h)
        let minute = Int((h - Double(hour)) * 60) / 5 * 5
        return String(format: "%02d:%02d", hour, minute)
    }

    // MARK: - Ana döngü

    static func tick(_ s: inout GameState, dt: Double) {
        guard s.phase == .running else { return }
        s.clock += dt
        if s.clock < dayLength { spawn(&s, dt: dt) }
        seatQueue(&s)
        updateCustomers(&s, dt: dt)
        assignStaff(&s)
        updateWorkers(&s, dt: dt)
        if s.clock >= dayLength && (s.customers.isEmpty || s.clock >= dayLength + 45) {
            endDay(&s)
        }
    }

    private static func spawn(_ s: inout GameState, dt: Double) {
        let shop = s.shop
        let t = s.clock / dayLength
        // Öğle ve akşam yoğunluğu
        let rush = 0.6 + 0.6 * exp(-pow((t - 0.3) / 0.1, 2)) + 0.5 * exp(-pow((t - 0.75) / 0.1, 2))
        let rep = 0.45 + s.reputation / 5 * 0.9
        let price: Double = s.priceLevel < 0 ? 1.25 : (s.priceLevel > 0 ? 0.75 : 1)
        let decor = 1 + 0.06 * Double(s.decorLevel)
        let perSecond = shop.customersPerMinute * 1.7 / 60 * rush * rep * price * decor
        guard Double.random(in: 0..<1) < perSecond * dt else { return }

        let queued = s.customers.filter { $0.phase == .queue }.count
        if queued >= maxQueue {
            s.stats.lost += 1
            s.reputation = max(0, s.reputation - 0.02)
            return
        }
        let patience = shop.patience * (1 + 0.08 * Double(s.decorLevel)) * Double.random(in: 0.85...1.15)
        let id = s.makeId()
        s.customers.append(Customer(id: id, pos: Layout.door, target: Layout.queueSpot(queued),
                                    phase: .queue, tableId: nil, patience: patience,
                                    maxPatience: patience, look: Int.random(in: 0..<8)))
    }

    private static func seatQueue(_ s: inout GameState) {
        var queueIndex = 0
        for i in s.customers.indices where s.customers[i].phase == .queue {
            if let ti = s.tables.firstIndex(where: { $0.customerId == nil && !$0.dirty }) {
                s.tables[ti].customerId = s.customers[i].id
                s.customers[i].tableId = s.tables[ti].id
                s.customers[i].phase = .walking
                s.customers[i].target = Layout.seat(for: s.tables[ti])
            } else {
                s.customers[i].target = Layout.queueSpot(queueIndex)
                queueIndex += 1
            }
        }
    }

    private static func updateCustomers(_ s: inout GameState, dt: Double) {
        var gone: [Int] = []
        for i in s.customers.indices {
            var c = s.customers[i]
            let arrived = c.pos.move(toward: c.target, step: 150 * dt)
            switch c.phase {
            case .queue:
                c.patience -= dt * 0.6
            case .walking:
                if arrived { c.phase = .readyToOrder }
            case .readyToOrder:
                c.patience -= dt
            case .waitingFood:
                c.patience -= dt * 0.8
            case .eating:
                c.eatTimer -= dt
                if c.eatTimer <= 0 { pay(&s, &c) }
            case .leaving:
                if arrived { gone.append(c.id) }
            }
            if c.patience <= 0 && (c.phase == .queue || c.phase == .readyToOrder || c.phase == .waitingFood) {
                walkOut(&s, &c)
            }
            s.customers[i] = c
        }
        if !gone.isEmpty { s.customers.removeAll { gone.contains($0.id) } }
    }

    private static func pay(_ s: inout GameState, _ c: inout Customer) {
        let shop = s.shop
        let mult = s.priceMultiplier
        let total = c.order.compactMap { shop.item($0) }
            .reduce(0) { $0 + Int((Double($1.price) * mult).rounded()) }
        let ratio = max(0, min(1, c.patience / c.maxPatience))
        let tip = ratio > 0.5 ? Int(Double(total) * 0.12 * ratio) : 0
        s.money += total + tip
        s.stats.revenue += total
        s.stats.tips += tip
        s.stats.served += 1
        let priceRep: Double = s.priceLevel > 0 ? -0.012 : (s.priceLevel < 0 ? 0.01 : 0)
        s.reputation = min(5, max(0, s.reputation + 0.01 + 0.03 * ratio + priceRep + 0.004 * Double(s.decorLevel)))
        freeTable(&s, c.tableId, dirty: true)
        c.tableId = nil
        c.phase = .leaving
        c.target = Layout.door
    }

    private static func walkOut(_ s: inout GameState, _ c: inout Customer) {
        c.angry = true
        s.stats.lost += 1
        s.reputation = max(0, s.reputation - 0.08)
        let hadOrder = !c.order.isEmpty
        freeTable(&s, c.tableId, dirty: hadOrder)
        s.tickets.removeAll { $0.customerId == c.id }
        c.tableId = nil
        c.phase = .leaving
        c.target = Layout.door
        s.addLog("Bir müşteri beklemekten sıkılıp gitti.")
    }

    private static func freeTable(_ s: inout GameState, _ tableId: Int?, dirty: Bool) {
        guard let tid = tableId, let ti = s.tables.firstIndex(where: { $0.id == tid }) else { return }
        s.tables[ti].customerId = nil
        if dirty { s.tables[ti].dirty = true }
    }

    private static func takeOrder(_ s: inout GameState, customerIndex ci: Int) {
        guard s.customers[ci].phase == .readyToOrder else { return }
        let menu = s.shop.menu
        var items: [MenuItem] = [menu.randomElement()!]
        if Double.random(in: 0..<1) < 0.45, let second = menu.filter({ $0.station != items[0].station }).randomElement() ?? menu.randomElement() {
            items.append(second)
        }
        var c = s.customers[ci]
        c.order = items.map { $0.id }
        c.phase = .waitingFood
        c.patience = min(c.maxPatience, c.patience + c.maxPatience * 0.4)
        s.customers[ci] = c
        for item in items {
            let ticketId = s.makeId()
            s.tickets.append(Ticket(id: ticketId, itemId: item.id, customerId: c.id, station: item.station))
            s.money -= item.cost
            s.stats.ingredients += item.cost
        }
    }

    private static func serve(_ s: inout GameState, ticketIndex ti: Int, customerIndex ci: Int) {
        s.tickets.remove(at: ti)
        s.customers[ci].servedCount += 1
        if s.customers[ci].servedCount >= s.customers[ci].order.count {
            s.customers[ci].phase = .eating
            s.customers[ci].eatTimer = Double.random(in: 6...10)
        }
    }

    // MARK: - Personel yapay zekâsı

    private struct Claims {
        var customers = Set<Int>()
        var tickets = Set<Int>()
        var tables = Set<Int>()
    }

    private static func claims(_ s: GameState, excluding wid: String? = nil) -> Claims {
        var c = Claims()
        for w in s.workers where w.id != wid {
            switch w.task {
            case .takeOrder(let id): c.customers.insert(id)
            case .cook(let id), .pickup(let id), .serve(let id): c.tickets.insert(id)
            case .clean(let id): c.tables.insert(id)
            default: break
            }
        }
        return c
    }

    private static func pickTask(_ s: GameState, role: StaffRole) -> WorkTask? {
        let cl = claims(s)
        switch role {
        case .waiter:
            if let t = s.tickets.first(where: { $0.stage == .ready && !cl.tickets.contains($0.id) }) {
                return .pickup(t.id)
            }
            let waiting = s.customers
                .filter { $0.phase == .readyToOrder && !cl.customers.contains($0.id) }
                .min { $0.patience < $1.patience }
            if let c = waiting { return .takeOrder(c.id) }
            let hasCleaner = s.workers.contains { $0.role == .cleaner }
            if !hasCleaner, let tb = s.tables.first(where: { $0.dirty && !cl.tables.contains($0.id) }) {
                return .clean(tb.id)
            }
            return nil
        case .barista, .cook:
            let st: Station = role == .barista ? .bar : .kitchen
            if let t = s.tickets.first(where: { $0.station == st && $0.stage == .queued && !cl.tickets.contains($0.id) }) {
                return .cook(t.id)
            }
            return nil
        case .cleaner:
            if let tb = s.tables.first(where: { $0.dirty && !cl.tables.contains($0.id) }) {
                return .clean(tb.id)
            }
            return nil
        }
    }

    private static func assignStaff(_ s: inout GameState) {
        for i in s.workers.indices {
            let w = s.workers[i]
            guard !w.isPlayer, w.task == .idle, w.carrying == nil, let role = w.role else { continue }
            if let t = pickTask(s, role: role) {
                s.workers[i].task = t
                s.workers[i].busy = 0
            }
        }
    }

    private static func updateWorkers(_ s: inout GameState, dt: Double) {
        for i in s.workers.indices {
            var w = s.workers[i]
            // Elinde artık var olmayan bir fiş varsa bırak
            if let carried = w.carrying, !s.tickets.contains(where: { $0.id == carried }) {
                w.carrying = nil
                w.task = .idle
            }
            if let carried = w.carrying, w.task != .serve(carried) {
                w.task = .serve(carried)
            }
            let speed = w.isPlayer ? 240 : 130 + 22 * Double(w.skill)
            let skillFactor = w.isPlayer ? 1.0 : 0.55 + 0.15 * Double(w.skill)
            let step = speed * dt

            switch w.task {
            case .idle:
                if !w.isPlayer {
                    _ = w.pos.move(toward: Layout.idleSpot(for: w.role, index: i), step: step * 0.6)
                }

            case .walk(let p):
                if w.pos.move(toward: p, step: step) { w.task = .idle }

            case .takeOrder(let cid):
                guard let ci = s.customers.firstIndex(where: { $0.id == cid }),
                      s.customers[ci].phase == .readyToOrder,
                      let tid = s.customers[ci].tableId,
                      let table = s.tables.first(where: { $0.id == tid }) else {
                    finish(&w); break
                }
                if w.pos.move(toward: Layout.stand(for: table), step: step) {
                    w.busy += dt * skillFactor
                    if w.busy >= 1.2 {
                        takeOrder(&s, customerIndex: ci)
                        finish(&w, xp: true)
                    }
                }

            case .cook(let tid):
                guard let ti = s.tickets.firstIndex(where: { $0.id == tid }),
                      s.tickets[ti].stage == .queued || s.tickets[ti].stage == .cooking else {
                    finish(&w); break
                }
                if w.pos.move(toward: Layout.stationStand(s.tickets[ti].station), step: step) {
                    s.tickets[ti].stage = .cooking
                    let prep = s.shop.item(s.tickets[ti].itemId)?.prepTime ?? 3
                    let equipment = 1 + 0.12 * Double(s.equipmentLevel)
                    s.tickets[ti].progress += dt * skillFactor * equipment / prep
                    if s.tickets[ti].progress >= 1 {
                        s.tickets[ti].progress = 1
                        s.tickets[ti].stage = .ready
                        finish(&w, xp: true)
                    }
                }

            case .pickup(let tid):
                guard let ti = s.tickets.firstIndex(where: { $0.id == tid }), s.tickets[ti].stage == .ready else {
                    finish(&w); break
                }
                if w.pos.move(toward: Layout.passStand, step: step) {
                    s.tickets[ti].stage = .carried
                    w.carrying = tid
                    w.task = .serve(tid)
                    w.busy = 0
                }

            case .serve(let tid):
                guard w.carrying == tid,
                      let ti = s.tickets.firstIndex(where: { $0.id == tid }),
                      let ci = s.customers.firstIndex(where: { $0.id == s.tickets[ti].customerId }),
                      let tableId = s.customers[ci].tableId,
                      let table = s.tables.first(where: { $0.id == tableId }) else {
                    w.carrying = nil
                    finish(&w); break
                }
                if w.pos.move(toward: Layout.stand(for: table), step: step) {
                    w.busy += dt
                    if w.busy >= 0.3 {
                        serve(&s, ticketIndex: ti, customerIndex: ci)
                        w.carrying = nil
                        finish(&w, xp: true)
                    }
                }

            case .clean(let tbid):
                guard let tbi = s.tables.firstIndex(where: { $0.id == tbid }), s.tables[tbi].dirty else {
                    finish(&w); break
                }
                if w.pos.move(toward: Layout.stand(for: s.tables[tbi]), step: step) {
                    w.busy += dt * skillFactor
                    if w.busy >= 1.5 {
                        s.tables[tbi].dirty = false
                        finish(&w, xp: true)
                    }
                }
            }
            s.workers[i] = w
        }
    }

    private static func finish(_ w: inout Worker, xp: Bool = false) {
        w.task = .idle
        w.busy = 0
        if xp && !w.isPlayer { w.xp += 1 }
    }

    /// Bir çalışanın elindeki işi bırakır (yarım kalan yemek tekrar sıraya döner).
    static func release(_ s: inout GameState, workerId: String) {
        guard let wi = s.workers.firstIndex(where: { $0.id == workerId }) else { return }
        if case .cook(let tid) = s.workers[wi].task,
           let ti = s.tickets.firstIndex(where: { $0.id == tid }), s.tickets[ti].stage == .cooking {
            s.tickets[ti].stage = .queued
        }
        if let carried = s.workers[wi].carrying,
           let ti = s.tickets.firstIndex(where: { $0.id == carried }) {
            s.tickets[ti].stage = .ready
        }
        s.workers[wi].carrying = nil
        s.workers[wi].task = .idle
        s.workers[wi].busy = 0
    }

    /// Oyuncuya görev verir. Aynı işi yapan personel varsa işi oyuncu devralır.
    private static func assign(_ s: inout GameState, workerId: String, task: WorkTask) {
        guard let wi = s.workers.firstIndex(where: { $0.id == workerId }) else { return }
        if s.workers[wi].carrying != nil { return }     // elindekini önce servis etmeli
        if s.workers[wi].task == task { return }
        release(&s, workerId: workerId)
        for oi in s.workers.indices where s.workers[oi].id != workerId && s.workers[oi].task == task {
            release(&s, workerId: s.workers[oi].id)
        }
        s.workers[wi].task = task
        s.workers[wi].busy = 0
    }

    // MARK: - Oyuncu komutları

    static func apply(_ action: PlayerAction, from playerId: String, to s: inout GameState) {
        let wid = "p:" + playerId
        switch action {
        case .tapCustomer(let cid):
            guard s.phase == .running, let c = s.customers.first(where: { $0.id == cid }) else { return }
            if c.phase == .readyToOrder {
                assign(&s, workerId: wid, task: .takeOrder(cid))
            } else if c.phase == .waitingFood {
                if let t = s.tickets.first(where: { $0.customerId == cid && $0.stage == .ready }) {
                    assign(&s, workerId: wid, task: .pickup(t.id))
                } else if let t = s.tickets.first(where: { $0.customerId == cid && $0.stage == .queued }) {
                    assign(&s, workerId: wid, task: .cook(t.id))
                }
            }

        case .tapTable(let tid):
            guard s.phase == .running, let table = s.tables.first(where: { $0.id == tid }) else { return }
            if table.dirty {
                assign(&s, workerId: wid, task: .clean(tid))
            } else if let cid = table.customerId {
                apply(.tapCustomer(cid), from: playerId, to: &s)
            }

        case .tapStation(let st):
            guard s.phase == .running else { return }
            let cl = claims(s, excluding: wid)
            let candidates = s.tickets.filter { $0.station == st && ($0.stage == .queued || $0.stage == .cooking) }
            if let t = candidates.first(where: { !cl.tickets.contains($0.id) }) ?? candidates.first {
                assign(&s, workerId: wid, task: .cook(t.id))
            }

        case .tapPass:
            guard s.phase == .running else { return }
            let cl = claims(s, excluding: wid)
            let ready = s.tickets.filter { $0.stage == .ready }
            if let t = ready.first(where: { !cl.tickets.contains($0.id) }) ?? ready.first {
                assign(&s, workerId: wid, task: .pickup(t.id))
            }

        case .moveTo(let v):
            let clamped = Vec(x: max(30, min(Layout.width - 30, v.x)), y: max(30, min(Layout.counterY - 40, v.y)))
            assign(&s, workerId: wid, task: .walk(clamped))

        case .hire(let cid):
            guard let ci = s.candidates.firstIndex(where: { $0.id == cid }) else { return }
            let c = s.candidates[ci]
            guard s.staff.count < s.maxStaff else {
                s.addLog("Personel sınırı dolu. Masa veya dekor alarak artırın.")
                return
            }
            guard s.money >= c.salary else {
                s.addLog("Kasada \(c.name) için yeterli para yok.")
                return
            }
            s.money -= c.salary   // ilk günün yevmiyesi peşin
            let idx = s.staff.count
            let newId = s.makeId()
            s.workers.append(Worker(id: "s\(newId)", name: c.name, role: c.role, isPlayer: false,
                                    skill: c.skill, salary: c.salary,
                                    pos: Layout.door, colorIndex: idx))
            s.candidates.remove(at: ci)
            s.addLog("\(c.name) işe alındı (\(s.shop.roleName(c.role))).")

        case .fire(let staffId):
            guard let w = s.workers.first(where: { $0.id == staffId }), !w.isPlayer else { return }
            release(&s, workerId: staffId)
            s.workers.removeAll { $0.id == staffId }
            s.addLog("\(w.name) ile yollar ayrıldı.")

        case .rerollCandidates:
            guard s.money >= rerollCost else { return }
            s.money -= rerollCost
            let fresh = CandidateFactory.batch(state: &s)
            s.candidates = fresh
            s.addLog("İş ilanı verildi, yeni adaylar geldi.")

        case .buyTable:
            let cost = s.tableUpgradeCost
            guard s.tableCount < Layout.maxTables, s.money >= cost else { return }
            s.money -= cost
            s.tableCount += 1
            rebuildTables(&s)
            s.addLog("Yeni masa eklendi (\(s.tableCount) masa).")

        case .buyDecor:
            let cost = s.decorUpgradeCost
            guard s.decorLevel < maxUpgradeLevel, s.money >= cost else { return }
            s.money -= cost
            s.decorLevel += 1
            s.addLog("Dekorasyon yenilendi (seviye \(s.decorLevel)).")

        case .buyEquipment:
            let cost = s.equipmentUpgradeCost
            guard s.equipmentLevel < maxUpgradeLevel, s.money >= cost else { return }
            s.money -= cost
            s.equipmentLevel += 1
            s.addLog("Ekipman yükseltildi (seviye \(s.equipmentLevel)).")

        case .setPrice(let p):
            s.priceLevel = max(-1, min(1, p))

        case .startDay:
            guard s.phase == .dayEnd else { return }
            s.phase = .running
            s.clock = 0
            s.stats = DayStats()
            s.addLog("Gün \(s.day) başladı. Kepenkler açıldı!")
        }
    }

    // MARK: - Gün sonu

    static func endDay(_ s: inout GameState) {
        let salaries = s.staff.reduce(0) { $0 + $1.salary }
        let rent = s.shop.rent + 25 * s.tableCount
        s.lastReport = DayReport(day: s.day, revenue: s.stats.revenue, tips: s.stats.tips,
                                 ingredients: s.stats.ingredients, salaries: salaries, rent: rent,
                                 served: s.stats.served, lost: s.stats.lost)
        s.money -= salaries + rent
        s.day += 1
        s.customers.removeAll()
        s.tickets.removeAll()
        for i in s.tables.indices {
            s.tables[i].customerId = nil
            s.tables[i].dirty = false
        }
        for i in s.workers.indices {
            s.workers[i].task = .idle
            s.workers[i].carrying = nil
            s.workers[i].busy = 0
            let w = s.workers[i]
            if !w.isPlayer && w.skill < 5 && w.xp >= Double(30 * w.skill) {
                s.workers[i].skill += 1
                s.workers[i].xp = 0
                s.workers[i].salary = Int(Double(w.salary) * 1.12) / 10 * 10
                s.addLog("\(w.name) ustalaştı! Artık \(w.skill + 1) yıldız.")
            }
        }
        let fresh = CandidateFactory.batch(state: &s)
        s.candidates = fresh
        s.phase = s.money < -3000 ? .bankrupt : .dayEnd
    }
}
