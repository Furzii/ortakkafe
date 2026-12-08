import Foundation
import GameKit
import QuartzCore

/// Oyunun canlı oturumu. Kurucu (host) cihaz motoru çalıştırır ve durumu yayınlar;
/// diğer cihazlar sadece komut gönderir ve gelen durumu çizer.
final class GameSession: ObservableObject {
    enum Mode { case menu, solo, online }

    @Published private(set) var mode: Mode = .menu
    /// SwiftUI arayüzünü saniyede birkaç kez yeniler (sahne kendi kendine 60 fps çizer).
    @Published private(set) var uiTick = 0
    @Published var toast: String?

    private(set) var state: GameState?
    private(set) var isHost = false
    private(set) var hostId = ""
    private(set) var localId = "local"

    let gc = GameCenterManager.shared
    private var timer: Timer?
    private var lastTime = CACurrentMediaTime()
    private var snapshotTimer = 0.0
    private var uiTimer = 0.0
    private var lastPhase: GamePhase?

    init() {
        gc.onMatchStarted = { [weak self] match in self?.startOnline(match) }
        gc.onData = { [weak self] data, player in self?.receive(data, from: player) }
        gc.onPlayersChanged = { [weak self] player, state in self?.playerChanged(player, state) }
    }

    // MARK: - Başlatma / bitirme

    func startSolo() {
        reset()
        mode = .solo
        localId = "local"
        isHost = true
        hostId = localId
        startLoop()
        bump()
    }

    private func startOnline(_ match: GKMatch) {
        reset()
        mode = .online
        localId = gc.localId
        electHost()
        startLoop()
        bump()
    }

    func leave() {
        if mode == .online { gc.disconnect() }
        reset()
        mode = .menu
        bump()
    }

    private func reset() {
        timer?.invalidate()
        timer = nil
        state = nil
        isHost = false
        hostId = ""
        lastPhase = nil
    }

    /// Maçtaki herkes (ben dahil), id sırasına göre. Sıra her cihazda aynıdır.
    var playerInfos: [GameEngine.PlayerInfo] {
        if mode != .online {
            return [GameEngine.PlayerInfo(id: localId, name: "Sen")]
        }
        var list = [GameEngine.PlayerInfo(id: gc.localId, name: gc.localName)]
        for p in gc.match?.players ?? [] {
            list.append(GameEngine.PlayerInfo(id: p.gamePlayerID, name: p.displayName))
        }
        return list.sorted { $0.id < $1.id }
    }

    var hostName: String {
        playerInfos.first { $0.id == hostId }?.name ?? "Kurucu"
    }

    private func electHost() {
        let ids = playerInfos.map { $0.id }
        hostId = ids.min() ?? localId
        let wasHost = isHost
        isHost = hostId == localId
        if isHost && !wasHost, state != nil {
            GameEngine.syncPlayers(&state!, players: playerInfos)
            toast = "Kurucu ayrıldı, oyunu artık senin cihazın yönetiyor."
            broadcast()
        }
    }

    // MARK: - Komutlar

    func chooseShop(_ shopId: String, resume: Bool) {
        if isHost {
            createGame(shopId, resume: resume)
        } else {
            sendToHost(.chooseShop(id: shopId, resume: resume))
        }
    }

    private func createGame(_ shopId: String, resume: Bool) {
        guard state == nil else { return }
        if resume, var saved = SaveStore.load(shopId) {
            GameEngine.syncPlayers(&saved, players: playerInfos)
            saved.addLog("Kaldığınız yerden devam: Gün \(saved.day).")
            state = saved
        } else {
            state = GameEngine.newGame(shopId: shopId, players: playerInfos)
        }
        lastPhase = state?.phase
        if let s = state { SaveStore.save(s) }
        broadcast()
        bump()
    }

    func act(_ action: PlayerAction) {
        if isHost {
            guard state != nil else { return }
            GameEngine.apply(action, from: localId, to: &state!)
            snapshotTimer = 1   // bir sonraki karede hemen yayınla
            bump()
        } else {
            sendToHost(.action(action))
        }
    }

    // MARK: - Döngü

    private func startLoop() {
        lastTime = CACurrentMediaTime()
        let t = Timer(timeInterval: 1.0 / 30.0, repeats: true) { [weak self] _ in self?.step() }
        RunLoop.main.add(t, forMode: .common)
        timer = t
    }

    private func step() {
        let now = CACurrentMediaTime()
        let dt = min(0.1, now - lastTime)
        lastTime = now

        if isHost, state != nil {
            GameEngine.tick(&state!, dt: dt)
            if let phase = state?.phase, phase != lastPhase {
                if phase == .dayEnd, let s = state { SaveStore.save(s) }
                if phase == .bankrupt, let s = state { SaveStore.delete(s.shopId) }
                lastPhase = phase
                bump()
            }
            if mode == .online {
                snapshotTimer += dt
                if snapshotTimer >= 0.2 {
                    snapshotTimer = 0
                    broadcast()
                }
            }
        }

        uiTimer += dt
        if uiTimer >= 0.25 {
            uiTimer = 0
            bump()
        }
    }

    private func bump() { uiTick &+= 1 }

    // MARK: - Ağ

    private func broadcast() {
        guard mode == .online, isHost, let s = state, let data = NetCodec.encode(.snapshot(s)) else { return }
        gc.sendToAll(data)
    }

    private func sendToHost(_ m: NetMessage) {
        guard let data = NetCodec.encode(m) else { return }
        gc.send(data, toPlayerId: hostId)
    }

    private func receive(_ data: Data, from player: GKPlayer) {
        guard mode == .online, let m = NetCodec.decode(data) else { return }
        let sender = player.gamePlayerID
        switch m {
        case .snapshot(let s):
            if isHost && sender > localId { return }   // iki kurucu çakışırsa küçük id kazanır
            let phaseChanged = state?.phase != s.phase
            state = s
            hostId = sender
            isHost = false
            if phaseChanged { bump() }
        case .action(let a):
            guard isHost, state != nil else { return }
            GameEngine.apply(a, from: sender, to: &state!)
            snapshotTimer = 1
        case .chooseShop(let id, let resume):
            guard isHost else { return }
            createGame(id, resume: resume)
        }
    }

    private func playerChanged(_ player: GKPlayer, _ connection: GKPlayerConnectionState) {
        guard mode == .online else { return }
        if connection == .disconnected {
            toast = "\(player.displayName) oyundan ayrıldı."
        } else if connection == .connected {
            toast = "\(player.displayName) katıldı."
        }
        if hostId == player.gamePlayerID || !playerInfos.contains(where: { $0.id == hostId }) {
            electHost()
        }
        if isHost, state != nil {
            GameEngine.syncPlayers(&state!, players: playerInfos)
            broadcast()
        }
        bump()
    }
}
