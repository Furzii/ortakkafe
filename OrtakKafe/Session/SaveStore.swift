import Foundation

/// Kurucunun cihazında her dükkan için bir kayıt tutulur (gün sonlarında).
enum SaveStore {
    private static func key(_ shopId: String) -> String { "kayit_\(shopId)" }

    static func save(_ s: GameState) {
        guard let data = try? JSONEncoder().encode(s) else { return }
        UserDefaults.standard.set(data, forKey: key(s.shopId))
    }

    static func load(_ shopId: String) -> GameState? {
        guard let data = UserDefaults.standard.data(forKey: key(shopId)) else { return nil }
        return try? JSONDecoder().decode(GameState.self, from: data)
    }

    static func delete(_ shopId: String) {
        UserDefaults.standard.removeObject(forKey: key(shopId))
    }
}
