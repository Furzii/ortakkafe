import Foundation
import GameKit
import UIKit

/// Game Center girişi, 2-4 kişilik eşleşme ve veri gönderimi.
final class GameCenterManager: NSObject, ObservableObject {
    static let shared = GameCenterManager()

    @Published private(set) var isAuthenticated = false
    @Published var errorText: String?
    @Published private(set) var match: GKMatch?

    /// Oturum bu kancaları doldurur.
    var onMatchStarted: ((GKMatch) -> Void)?
    var onData: ((Data, GKPlayer) -> Void)?
    var onPlayersChanged: ((GKPlayer, GKPlayerConnectionState) -> Void)?

    var localId: String { GKLocalPlayer.local.gamePlayerID }
    var localName: String { GKLocalPlayer.local.displayName }

    private var registered = false

    func authenticate() {
        GKLocalPlayer.local.authenticateHandler = { [weak self] viewController, error in
            guard let self = self else { return }
            DispatchQueue.main.async {
                if let viewController = viewController {
                    self.present(viewController)
                    return
                }
                if let error = error {
                    self.errorText = "Game Center: \(error.localizedDescription)"
                }
                self.isAuthenticated = GKLocalPlayer.local.isAuthenticated
                if self.isAuthenticated && !self.registered {
                    GKLocalPlayer.local.register(self)
                    self.registered = true
                }
            }
        }
    }

    /// Arkadaş davet etme / rastgele eşleşme ekranı (2-4 oyuncu).
    func startMatchmaking() {
        guard isAuthenticated else {
            errorText = "Önce Game Center'a giriş yapmalısın (Ayarlar > Game Center)."
            authenticate()
            return
        }
        let request = GKMatchRequest()
        request.minPlayers = 2
        request.maxPlayers = 4
        request.defaultNumberOfPlayers = 2
        guard let vc = GKMatchmakerViewController(matchRequest: request) else { return }
        vc.matchmakerDelegate = self
        present(vc)
    }

    func disconnect() {
        match?.delegate = nil
        match?.disconnect()
        match = nil
    }

    func sendToAll(_ data: Data) {
        guard let match = match, !match.players.isEmpty else { return }
        do {
            try match.sendData(toAllPlayers: data, with: .reliable)
        } catch {
            print("Gönderim hatası: \(error)")
        }
    }

    func send(_ data: Data, toPlayerId id: String) {
        guard let match = match, let p = match.players.first(where: { $0.gamePlayerID == id }) else { return }
        do {
            try match.send(data, to: [p], dataMode: .reliable)
        } catch {
            print("Gönderim hatası: \(error)")
        }
    }

    // MARK: - Ekran gösterme

    func present(_ vc: UIViewController) {
        guard let top = topViewController() else { return }
        top.present(vc, animated: true)
    }

    private func topViewController() -> UIViewController? {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        let scene = scenes.first { $0.activationState == .foregroundActive } ?? scenes.first
        let window = scene?.windows.first { $0.isKeyWindow } ?? scene?.windows.first
        var top = window?.rootViewController
        while let presented = top?.presentedViewController { top = presented }
        return top
    }
}

extension GameCenterManager: GKMatchmakerViewControllerDelegate {
    func matchmakerViewControllerWasCancelled(_ viewController: GKMatchmakerViewController) {
        viewController.dismiss(animated: true)
    }

    func matchmakerViewController(_ viewController: GKMatchmakerViewController, didFailWithError error: Error) {
        viewController.dismiss(animated: true)
        errorText = "Eşleşme başarısız: \(error.localizedDescription)"
    }

    func matchmakerViewController(_ viewController: GKMatchmakerViewController, didFind match: GKMatch) {
        viewController.dismiss(animated: true)
        self.match = match
        match.delegate = self
        onMatchStarted?(match)
    }
}

extension GameCenterManager: GKMatchDelegate {
    func match(_ match: GKMatch, didReceive data: Data, fromRemotePlayer player: GKPlayer) {
        DispatchQueue.main.async { self.onData?(data, player) }
    }

    func match(_ match: GKMatch, player: GKPlayer, didChange state: GKPlayerConnectionState) {
        DispatchQueue.main.async { self.onPlayersChanged?(player, state) }
    }

    func match(_ match: GKMatch, didFailWithError error: Error?) {
        DispatchQueue.main.async {
            self.errorText = "Bağlantı koptu: \(error?.localizedDescription ?? "bilinmeyen hata")"
        }
    }
}

extension GameCenterManager: GKLocalPlayerListener {
    /// Arkadaşın gönderdiği daveti kabul edince.
    func player(_ player: GKPlayer, didAccept invite: GKInvite) {
        DispatchQueue.main.async {
            guard let vc = GKMatchmakerViewController(invite: invite) else { return }
            vc.matchmakerDelegate = self
            self.present(vc)
        }
    }
}
