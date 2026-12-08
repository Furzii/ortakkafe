import SwiftUI

struct ShopSelectView: View {
    @EnvironmentObject var session: GameSession

    private let columns = [GridItem(.adaptive(minimum: 230), spacing: 14)]

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Hangi dükkanı açalım?")
                        .font(.system(.title, design: .rounded).weight(.heavy))
                    Text(subtitle)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
                Spacer()
                PlayerChips()
                Button("Çık") { session.leave() }
                    .buttonStyle(.bordered)
            }

            ScrollView {
                LazyVGrid(columns: columns, spacing: 14) {
                    ForEach(ShopType.all) { shop in
                        ShopCard(shop: shop, saved: session.isHost ? SaveStore.load(shop.id) : nil) { resume in
                            session.chooseShop(shop.id, resume: resume)
                        }
                    }
                }
                .padding(.bottom, 20)
            }
        }
        .padding(.horizontal, 24)
        .padding(.top, 16)
        .background(Color(hex: 0x1D1D1F).ignoresSafeArea())
    }

    private var subtitle: String {
        if session.mode == .online {
            return "Herhangi biriniz seçebilir, ilk seçim geçerli olur. Oyunu \(session.hostName) cihazı yönetiyor."
        }
        return "Tek başına deneme. Arkadaşlarınla oynamak için ana menüden davet et."
    }
}

struct ShopCard: View {
    let shop: ShopType
    let saved: GameState?
    let onPick: (Bool) -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            ZStack(alignment: .bottomLeading) {
                LinearGradient(colors: [Color(hex: shop.wallHex), Color(hex: shop.accentHex)],
                               startPoint: .topLeading, endPoint: .bottomTrailing)
                Text(shop.name)
                    .font(.system(.title3, design: .rounded).weight(.heavy))
                    .foregroundStyle(.white)
                    .padding(12)
            }
            .frame(height: 74)
            .clipShape(RoundedRectangle(cornerRadius: 12))

            Text(shop.tagline)
                .font(.footnote)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)

            HStack(spacing: 12) {
                stat("Sermaye", tl(shop.startMoney))
                stat("Kira/gün", tl(shop.rent))
                stat("Masa", "\(shop.baseTables)")
            }

            Text(shop.menu.map { $0.name }.joined(separator: " · "))
                .font(.caption)
                .foregroundStyle(.secondary)
                .lineLimit(2)

            HStack {
                Button { onPick(false) } label: {
                    Text(saved == nil ? "Bu dükkanı aç" : "Sıfırdan aç").frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .tint(Color(hex: shop.accentHex))

                if let saved = saved {
                    Button { onPick(true) } label: {
                        Text("Devam: Gün \(saved.day)").frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.bordered)
                }
            }
        }
        .padding(12)
        .background(Color.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 16))
    }

    private func stat(_ title: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(title).font(.caption2).foregroundStyle(.secondary)
            Text(value).font(.system(.subheadline, design: .rounded).weight(.bold)).monospacedDigit()
        }
    }
}

struct PlayerChips: View {
    @EnvironmentObject var session: GameSession

    var body: some View {
        HStack(spacing: 6) {
            ForEach(Array(session.playerInfos.enumerated()), id: \.element.id) { i, p in
                HStack(spacing: 5) {
                    Circle()
                        .fill(Color(hex: Palette.players[i % Palette.players.count]))
                        .frame(width: 10, height: 10)
                    Text(p.id == session.localId ? "Sen" : p.name)
                        .font(.caption.weight(.semibold))
                        .lineLimit(1)
                    if p.id == session.hostId && session.mode == .online {
                        Image(systemName: "crown.fill").font(.caption2).foregroundStyle(.yellow)
                    }
                }
                .padding(.horizontal, 8).padding(.vertical, 5)
                .background(.ultraThinMaterial, in: Capsule())
            }
        }
    }
}
