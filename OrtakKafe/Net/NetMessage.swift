import Foundation

/// Cihazlar arasında giden mesajlar.
enum NetMessage: Codable {
    /// Kurucudan herkese: oyunun tam durumu (saniyede ~5 kez).
    case snapshot(GameState)
    /// Oyuncudan kurucuya: bir komut.
    case action(PlayerAction)
    /// Oyuncudan kurucuya: dükkan seçimi.
    case chooseShop(id: String, resume: Bool)
}

enum NetCodec {
    static func encode(_ m: NetMessage) -> Data? {
        guard let json = try? JSONEncoder().encode(m) else { return nil }
        if let packed = try? (json as NSData).compressed(using: .lzfse) as Data {
            return packed
        }
        return json
    }

    static func decode(_ data: Data) -> NetMessage? {
        if let unpacked = try? (data as NSData).decompressed(using: .lzfse) as Data,
           let m = try? JSONDecoder().decode(NetMessage.self, from: unpacked) {
            return m
        }
        return try? JSONDecoder().decode(NetMessage.self, from: data)
    }
}
