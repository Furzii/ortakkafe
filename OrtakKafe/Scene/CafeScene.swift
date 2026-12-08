import SpriteKit
import UIKit

/// Kafenin kuşbakışı görünümü. Durumu GameSession'dan okur, dokunuşları komuta çevirir.
final class CafeScene: SKScene {
    weak var session: GameSession?

    private var builtShopId: String?
    private let staticLayer = SKNode()
    private let dynamicLayer = SKNode()
    private var tableNodes: [Int: TableNode] = [:]
    private var customerNodes: [Int: PersonNode] = [:]
    private var workerNodes: [String: PersonNode] = [:]
    private var plateNodes: [Int: SKNode] = [:]
    private var stationInfo: [Station: SKLabelNode] = [:]
    private var stationBar: [Station: SKShapeNode] = [:]
    private var lastUpdate: TimeInterval = 0

    convenience init(session: GameSession) {
        self.init(size: CGSize(width: Layout.width, height: Layout.height))
        self.session = session
        scaleMode = .aspectFit
        anchorPoint = .zero
        addChild(staticLayer)
        addChild(dynamicLayer)
    }

    override func didMove(to view: SKView) {
        backgroundColor = UIColor(hex: 0x1D1D1F)
        view.ignoresSiblingOrder = true
    }

    // MARK: - Kare güncelleme

    override func update(_ currentTime: TimeInterval) {
        let dt = lastUpdate == 0 ? 1.0 / 60.0 : min(0.1, currentTime - lastUpdate)
        lastUpdate = currentTime
        guard let s = session?.state else { return }
        if builtShopId != s.shopId { buildStatic(s.shop) }
        syncTables(s)
        syncCustomers(s, dt: dt)
        syncWorkers(s, dt: dt)
        syncTickets(s)
    }

    private func smooth(_ node: SKNode, to v: Vec, dt: Double) {
        let target = CGPoint(x: v.x, y: v.y)
        let k = CGFloat(min(1, dt * 14))
        node.position = CGPoint(x: node.position.x + (target.x - node.position.x) * k,
                                y: node.position.y + (target.y - node.position.y) * k)
        node.zPosition = 1000 - node.position.y
    }

    // MARK: - Sabit dekor

    private func buildStatic(_ shop: ShopType) {
        builtShopId = shop.id
        staticLayer.removeAllChildren()
        dynamicLayer.removeAllChildren()
        tableNodes.removeAll()
        customerNodes.removeAll()
        workerNodes.removeAll()
        plateNodes.removeAll()

        let floor = UIColor(hex: shop.floorHex)
        let wall = UIColor(hex: shop.wallHex)
        let accent = UIColor(hex: shop.accentHex)

        let floorNode = SKShapeNode(rect: CGRect(x: 0, y: 0, width: Layout.width, height: 575))
        floorNode.fillColor = floor
        floorNode.strokeColor = .clear
        floorNode.zPosition = -100
        staticLayer.addChild(floorNode)

        // Döşeme deseni
        let tileColor = floor.mixed(with: .black, 0.08)
        for i in stride(from: 0, to: Int(Layout.width), by: 80) {
            for j in stride(from: 0, to: 575, by: 80) where (i / 80 + j / 80) % 2 == 0 {
                let tile = SKShapeNode(rect: CGRect(x: i, y: j, width: 80, height: 80))
                tile.fillColor = tileColor
                tile.strokeColor = .clear
                tile.zPosition = -99
                staticLayer.addChild(tile)
            }
        }

        let wallNode = SKShapeNode(rect: CGRect(x: 0, y: 575, width: Layout.width, height: Layout.height - 575))
        wallNode.fillColor = wall
        wallNode.strokeColor = .clear
        wallNode.zPosition = -98
        staticLayer.addChild(wallNode)

        let counter = SKShapeNode(rect: CGRect(x: 120, y: 572, width: 960, height: 26), cornerRadius: 6)
        counter.fillColor = accent.mixed(with: .black, 0.35)
        counter.strokeColor = accent.mixed(with: .white, 0.3)
        counter.lineWidth = 2
        counter.zPosition = -90
        staticLayer.addChild(counter)

        let sign = label(shop.name.uppercased(), size: 26, color: .white, bold: true)
        sign.position = CGPoint(x: Layout.width / 2, y: 668)
        sign.zPosition = -80
        staticLayer.addChild(sign)

        for st in Station.allCases {
            let p = Layout.station(st)
            let box = SKShapeNode(rectOf: CGSize(width: 200, height: 72), cornerRadius: 12)
            box.position = CGPoint(x: p.x, y: p.y)
            box.fillColor = st == .bar ? accent.mixed(with: .white, 0.2) : wall.mixed(with: .white, 0.25)
            box.strokeColor = .white
            box.lineWidth = 2
            box.zPosition = -70
            box.name = "station:\(st.rawValue)"
            staticLayer.addChild(box)

            let title = label(st == .bar ? "\(shop.barRoleName) tezgâhı" : "\(shop.kitchenRoleName) ocağı",
                              size: 15, color: .white, bold: true)
            title.position = CGPoint(x: p.x, y: p.y + 10)
            title.zPosition = -60
            staticLayer.addChild(title)

            let info = label("Boş", size: 12, color: .white, bold: false)
            info.position = CGPoint(x: p.x, y: p.y - 12)
            info.zPosition = -60
            staticLayer.addChild(info)
            stationInfo[st] = info

            let bar = SKShapeNode(rect: CGRect(x: 0, y: 0, width: 160, height: 6), cornerRadius: 3)
            bar.position = CGPoint(x: p.x - 80, y: p.y - 30)
            bar.fillColor = Palette.good
            bar.strokeColor = .clear
            bar.zPosition = -59
            bar.xScale = 0.001
            staticLayer.addChild(bar)
            stationBar[st] = bar
        }

        let pass = SKShapeNode(rectOf: CGSize(width: 300, height: 46), cornerRadius: 10)
        pass.position = CGPoint(x: Layout.pass.x, y: Layout.pass.y)
        pass.fillColor = UIColor(hex: 0xBDC3C7)
        pass.strokeColor = .white
        pass.lineWidth = 2
        pass.zPosition = -70
        staticLayer.addChild(pass)
        let passTitle = label("Servis tezgâhı", size: 12, color: Palette.ink, bold: true)
        passTitle.position = CGPoint(x: Layout.pass.x, y: Layout.pass.y + 30)
        passTitle.zPosition = -60
        staticLayer.addChild(passTitle)

        let door = SKShapeNode(rectOf: CGSize(width: 110, height: 18), cornerRadius: 4)
        door.position = CGPoint(x: Layout.door.x, y: 9)
        door.fillColor = wall
        door.strokeColor = .clear
        door.zPosition = -70
        staticLayer.addChild(door)
        let doorLabel = label("GİRİŞ", size: 12, color: .white, bold: true)
        doorLabel.position = CGPoint(x: Layout.door.x, y: 4)
        doorLabel.zPosition = -60
        staticLayer.addChild(doorLabel)
    }

    // MARK: - Masalar

    private func syncTables(_ s: GameState) {
        for t in s.tables {
            let node: TableNode
            if let n = tableNodes[t.id] {
                node = n
            } else {
                node = TableNode(shop: s.shop)
                node.position = CGPoint(x: t.pos.x, y: t.pos.y)
                node.zPosition = 1000 - CGFloat(t.pos.y) - 30
                dynamicLayer.addChild(node)
                tableNodes[t.id] = node
            }
            node.setDirty(t.dirty)
        }
    }

    // MARK: - Müşteriler

    private func syncCustomers(_ s: GameState, dt: Double) {
        var seen = Set<Int>()
        let shop = s.shop
        for c in s.customers {
            seen.insert(c.id)
            let node: PersonNode
            if let n = customerNodes[c.id] {
                node = n
            } else {
                node = PersonNode(shirt: UIColor(hex: Palette.customerShirts[c.look % Palette.customerShirts.count]),
                                  skin: UIColor(hex: Palette.skin[c.look % Palette.skin.count]))
                node.position = CGPoint(x: c.pos.x, y: c.pos.y)
                dynamicLayer.addChild(node)
                customerNodes[c.id] = node
            }
            smooth(node, to: c.pos, dt: dt)

            switch c.phase {
            case .readyToOrder:
                node.setBubble("Sipariş!", highlight: true)
            case .waitingFood:
                let names = c.order.compactMap { shop.item($0)?.name }
                node.setBubble(names.joined(separator: " + "), highlight: false)
            case .eating:
                node.setBubble("Afiyetle...", highlight: false)
            case .leaving:
                node.setBubble(c.angry ? "Hıh!" : nil, highlight: false)
            default:
                node.setBubble(nil, highlight: false)
            }
            let waiting = c.phase == .queue || c.phase == .readyToOrder || c.phase == .waitingFood
            node.setPatience(waiting ? c.patience / max(1, c.maxPatience) : nil)
            node.alpha = c.phase == .leaving ? 0.7 : 1
        }
        for (id, node) in customerNodes where !seen.contains(id) {
            node.removeFromParent()
            customerNodes[id] = nil
        }
    }

    // MARK: - Çalışanlar ve oyuncular

    private func syncWorkers(_ s: GameState, dt: Double) {
        var seen = Set<String>()
        let me = "p:" + (session?.localId ?? "")
        for w in s.workers {
            seen.insert(w.id)
            let node: PersonNode
            if let n = workerNodes[w.id] {
                node = n
            } else {
                let shirt: UIColor
                if w.isPlayer {
                    shirt = UIColor(hex: Palette.players[w.colorIndex % Palette.players.count])
                } else {
                    shirt = UIColor(hex: Palette.role(w.role ?? .waiter))
                }
                let skinIndex = w.id.unicodeScalars.reduce(0) { $0 + Int($1.value) } % Palette.skin.count
                node = PersonNode(shirt: shirt, skin: UIColor(hex: Palette.skin[skinIndex]))
                node.position = CGPoint(x: w.pos.x, y: w.pos.y)
                if w.isPlayer {
                    node.setRing(UIColor.white)
                    node.setBadge(nil)
                } else if let r = w.role {
                    node.setBadge(Palette.roleLetter(r))
                }
                dynamicLayer.addChild(node)
                workerNodes[w.id] = node
            }
            smooth(node, to: w.pos, dt: dt)
            let title = w.id == me ? "SEN" : (w.isPlayer ? w.name : "\(w.name) \(String(repeating: "★", count: w.skill))")
            node.setName(title, strong: w.isPlayer)
            node.setCarrying(w.carrying != nil)
        }
        for (id, node) in workerNodes where !seen.contains(id) {
            node.removeFromParent()
            workerNodes[id] = nil
        }
    }

    // MARK: - Siparişler

    private func syncTickets(_ s: GameState) {
        for st in Station.allCases {
            let mine = s.tickets.filter { $0.station == st }
            let queued = mine.filter { $0.stage == .queued }.count
            let cooking = mine.filter { $0.stage == .cooking }
            if queued == 0 && cooking.isEmpty {
                stationInfo[st]?.text = "Boş"
            } else {
                stationInfo[st]?.text = "Sırada \(queued) · Hazırlanan \(cooking.count)"
            }
            let progress = cooking.map { $0.progress }.max() ?? 0
            stationBar[st]?.xScale = CGFloat(max(0.001, progress))
            stationInfo[st]?.fontColor = queued > 3 ? UIColor(hex: 0xFFD60A) : .white
        }

        let ready = s.tickets.filter { $0.stage == .ready }
        var seen = Set<Int>()
        for (i, t) in ready.prefix(6).enumerated() {
            seen.insert(t.id)
            let node: SKNode
            if let n = plateNodes[t.id] {
                node = n
            } else {
                let n = SKNode()
                let plate = SKShapeNode(circleOfRadius: 15)
                plate.fillColor = .white
                plate.strokeColor = UIColor(hex: 0x95A5A6)
                plate.lineWidth = 2
                n.addChild(plate)
                let food = SKShapeNode(circleOfRadius: 8)
                food.fillColor = t.station == .bar ? UIColor(hex: 0x6F4E37) : UIColor(hex: 0xE67E22)
                food.strokeColor = .clear
                n.addChild(food)
                let name = s.shop.item(t.itemId)?.name ?? ""
                let l = label(String(name.prefix(10)), size: 10, color: Palette.ink, bold: true)
                l.position = CGPoint(x: 0, y: -27)
                n.addChild(l)
                n.zPosition = 50
                dynamicLayer.addChild(n)
                plateNodes[t.id] = n
                node = n
            }
            node.position = CGPoint(x: Layout.pass.x - 120 + Double(i) * 48, y: Layout.pass.y)
            node.zPosition = 50
        }
        for (id, node) in plateNodes where !seen.contains(id) {
            node.removeFromParent()
            plateNodes[id] = nil
        }
    }

    // MARK: - Dokunma

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let touch = touches.first, let session = session, let s = session.state, s.phase == .running else { return }
        let p = touch.location(in: self)
        let v = Vec(x: Double(p.x), y: Double(p.y))
        showTapMarker(at: p)

        // 1) Müşteri (sipariş verecek / yemek bekleyen)
        let customer = s.customers
            .filter { $0.phase == .readyToOrder || $0.phase == .waitingFood }
            .map { ($0, $0.pos.distance(to: v)) }
            .filter { $0.1 < 45 }
            .min { $0.1 < $1.1 }
        if let hit = customer {
            session.act(.tapCustomer(hit.0.id))
            return
        }
        // 2) Masa (kirli ya da dolu)
        let table = s.tables
            .map { ($0, $0.pos.distance(to: v)) }
            .filter { $0.1 < 55 }
            .min { $0.1 < $1.1 }
        if let hit = table, hit.0.dirty || hit.0.customerId != nil {
            session.act(.tapTable(hit.0.id))
            return
        }
        // 3) Tezgâhlar
        for st in Station.allCases {
            let c = Layout.station(st)
            if abs(c.x - v.x) < 110 && abs(c.y - v.y) < 60 {
                session.act(.tapStation(st))
                return
            }
        }
        if abs(Layout.pass.x - v.x) < 160 && abs(Layout.pass.y - v.y) < 50 {
            session.act(.tapPass)
            return
        }
        // 4) Boş yere dokununca oraya yürü
        session.act(.moveTo(v))
    }

    private func showTapMarker(at p: CGPoint) {
        let ring = SKShapeNode(circleOfRadius: 18)
        ring.position = p
        ring.strokeColor = .white
        ring.lineWidth = 3
        ring.fillColor = .clear
        ring.zPosition = 2000
        dynamicLayer.addChild(ring)
        ring.run(.sequence([.group([.scale(to: 1.8, duration: 0.3), .fadeOut(withDuration: 0.3)]), .removeFromParent()]))
    }
}

// MARK: - Yardımcı düğümler

func label(_ text: String, size: CGFloat, color: UIColor, bold: Bool) -> SKLabelNode {
    let l = SKLabelNode(text: text)
    l.fontName = bold ? "AvenirNext-Bold" : "AvenirNext-Medium"
    l.fontSize = size
    l.fontColor = color
    l.verticalAlignmentMode = .center
    l.horizontalAlignmentMode = .center
    return l
}

final class TableNode: SKNode {
    private let mess = SKNode()

    init(shop: ShopType) {
        super.init()
        let wood = UIColor(hex: shop.accentHex).mixed(with: UIColor(hex: 0x8B5A2B), 0.7)
        for dx in [-40.0, 40.0] {
            let chair = SKShapeNode(rectOf: CGSize(width: 20, height: 26), cornerRadius: 5)
            chair.position = CGPoint(x: dx, y: 0)
            chair.fillColor = wood.mixed(with: .black, 0.3)
            chair.strokeColor = .clear
            addChild(chair)
        }
        let shadow = SKShapeNode(ellipseOf: CGSize(width: 74, height: 30))
        shadow.position = CGPoint(x: 0, y: -24)
        shadow.fillColor = UIColor.black.withAlphaComponent(0.18)
        shadow.strokeColor = .clear
        addChild(shadow)
        let top = SKShapeNode(circleOfRadius: 32)
        top.fillColor = wood
        top.strokeColor = wood.mixed(with: .white, 0.35)
        top.lineWidth = 3
        addChild(top)

        for (x, y) in [(-10.0, 8.0), (12.0, -6.0), (2.0, 14.0)] {
            let crumb = SKShapeNode(circleOfRadius: 7)
            crumb.position = CGPoint(x: x, y: y)
            crumb.fillColor = UIColor(white: 0.92, alpha: 1)
            crumb.strokeColor = UIColor(white: 0.6, alpha: 1)
            mess.addChild(crumb)
        }
        let tag = label("Topla", size: 11, color: .white, bold: true)
        tag.position = CGPoint(x: 0, y: -44)
        mess.addChild(tag)
        mess.isHidden = true
        addChild(mess)
    }

    required init?(coder aDecoder: NSCoder) { fatalError("init(coder:) kullanılmıyor") }

    func setDirty(_ dirty: Bool) {
        if mess.isHidden == dirty { mess.isHidden = !dirty }
    }
}

final class PersonNode: SKNode {
    private let body: SKShapeNode
    private let badge = label("", size: 12, color: .white, bold: true)
    private let nameLabel = label("", size: 11, color: .white, bold: false)
    private let bubble = SKNode()
    private let bubbleBox = SKShapeNode()
    private let bubbleText = label("", size: 12, color: UIColor(hex: 0x1D1D1F), bold: true)
    private let patienceBack = SKShapeNode(rect: CGRect(x: -20, y: 0, width: 40, height: 5), cornerRadius: 2)
    private let patienceFill = SKShapeNode(rect: CGRect(x: -20, y: 0, width: 40, height: 5), cornerRadius: 2)
    private let plate = SKShapeNode(circleOfRadius: 9)
    private var ring: SKShapeNode?
    private var currentBubble: String?
    private var currentName = ""

    init(shirt: UIColor, skin: UIColor) {
        body = SKShapeNode(circleOfRadius: 16)
        super.init()

        let shadow = SKShapeNode(ellipseOf: CGSize(width: 34, height: 12))
        shadow.position = CGPoint(x: 0, y: -15)
        shadow.fillColor = UIColor.black.withAlphaComponent(0.22)
        shadow.strokeColor = .clear
        addChild(shadow)

        body.fillColor = shirt
        body.strokeColor = shirt.mixed(with: .black, 0.3)
        body.lineWidth = 2
        addChild(body)

        let head = SKShapeNode(circleOfRadius: 10)
        head.position = CGPoint(x: 0, y: 18)
        head.fillColor = skin
        head.strokeColor = skin.mixed(with: .black, 0.25)
        addChild(head)

        badge.position = CGPoint(x: 0, y: -2)
        badge.fontColor = shirt.mixed(with: .white, 0.85).mixed(with: .black, shirt == UIColor(hex: 0xF4F4F4) ? 0.8 : 0)
        addChild(badge)

        nameLabel.position = CGPoint(x: 0, y: -30)
        addChild(nameLabel)

        patienceBack.fillColor = UIColor.black.withAlphaComponent(0.35)
        patienceBack.strokeColor = .clear
        patienceBack.position = CGPoint(x: 0, y: 32)
        patienceFill.strokeColor = .clear
        patienceFill.position = CGPoint(x: 0, y: 32)
        addChild(patienceBack)
        addChild(patienceFill)
        setPatience(nil)

        bubble.position = CGPoint(x: 0, y: 54)
        bubbleBox.lineWidth = 1.5
        bubble.addChild(bubbleBox)
        bubble.addChild(bubbleText)
        bubble.isHidden = true
        addChild(bubble)

        plate.position = CGPoint(x: 18, y: 6)
        plate.fillColor = .white
        plate.strokeColor = UIColor(hex: 0xE67E22)
        plate.lineWidth = 4
        plate.isHidden = true
        addChild(plate)
    }

    required init?(coder aDecoder: NSCoder) { fatalError("init(coder:) kullanılmıyor") }

    func setBadge(_ text: String?) {
        badge.text = text ?? ""
    }

    func setRing(_ color: UIColor) {
        let r = SKShapeNode(circleOfRadius: 21)
        r.strokeColor = color
        r.lineWidth = 3
        r.fillColor = .clear
        insertChild(r, at: 1)
        ring = r
    }

    func setName(_ text: String, strong: Bool) {
        guard text != currentName else { return }
        currentName = text
        nameLabel.text = text
        nameLabel.fontName = strong ? "AvenirNext-Bold" : "AvenirNext-Medium"
        nameLabel.fontSize = strong ? 13 : 11
    }

    func setCarrying(_ carrying: Bool) {
        if plate.isHidden == carrying { plate.isHidden = !carrying }
    }

    func setPatience(_ ratio: Double?) {
        guard let ratio = ratio else {
            patienceBack.isHidden = true
            patienceFill.isHidden = true
            return
        }
        patienceBack.isHidden = false
        patienceFill.isHidden = false
        let r = CGFloat(max(0.02, min(1, ratio)))
        patienceFill.xScale = r
        patienceFill.position = CGPoint(x: -20 * (1 - r), y: 32)
        patienceFill.fillColor = r > 0.5 ? Palette.good : (r > 0.25 ? Palette.warn : Palette.bad)
    }

    func setBubble(_ text: String?, highlight: Bool) {
        guard text != currentBubble else { return }
        currentBubble = text
        guard let text = text else {
            bubble.isHidden = true
            return
        }
        bubble.isHidden = false
        bubbleText.text = text
        let width = max(54, bubbleText.frame.width + 18)
        bubbleBox.path = CGPath(roundedRect: CGRect(x: -width / 2, y: -13, width: width, height: 26),
                                cornerWidth: 12, cornerHeight: 12, transform: nil)
        bubbleBox.fillColor = highlight ? UIColor(hex: 0xFFD60A) : Palette.paper
        bubbleBox.strokeColor = highlight ? UIColor(hex: 0xC69C00) : UIColor(hex: 0xC7C7CC)
        if highlight {
            bubble.removeAllActions()
            bubble.run(.repeatForever(.sequence([.scale(to: 1.12, duration: 0.35), .scale(to: 1.0, duration: 0.35)])))
        } else {
            bubble.removeAllActions()
            bubble.setScale(1)
        }
    }
}
