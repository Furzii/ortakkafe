import SwiftUI
import SpriteKit

enum GameSheet: String, Identifiable {
    case hire, shop
    var id: String { rawValue }
}

struct GameScreen: View {
    @EnvironmentObject var session: GameSession
    @State private var scene: CafeScene?
    @State private var sheet: GameSheet?
    @State private var confirmLeave = false

    var body: some View {
        ZStack {
            Color(hex: 0x1D1D1F).ignoresSafeArea()
            if let scene = scene {
                SpriteView(scene: scene, options: [.ignoresSiblingOrder])
                    .ignoresSafeArea()
            }
            if let s = session.state {
                VStack(spacing: 0) {
                    HUDBar(state: s, onMenu: { confirmLeave = true })
                    Spacer()
                    BottomBar(state: s, sheet: $sheet)
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 6)

                if s.phase == .dayEnd {
                    DayEndView(state: s, sheet: $sheet)
                } else if s.phase == .bankrupt {
                    BankruptView(state: s)
                }
            }
        }
        .onAppear {
            if scene == nil { scene = CafeScene(session: session) }
        }
        .sheet(item: $sheet) { kind in
            switch kind {
            case .hire: HireSheet()
            case .shop: UpgradeSheet()
            }
        }
        .confirmationDialog("Oyundan çıkılsın mı?", isPresented: $confirmLeave, titleVisibility: .visible) {
            Button("Ana menüye dön", role: .destructive) { session.leave() }
            Button("Vazgeç", role: .cancel) {}
        } message: {
            Text(session.isHost ? "Kafe en son gün sonundaki hâliyle kayıtlı; oradan devam edebilirsin." : "Arkadaşların oynamaya devam edebilir.")
        }
    }
}

struct HUDBar: View {
    let state: GameState
    let onMenu: () -> Void

    var body: some View {
        HStack(spacing: 10) {
            Button(action: onMenu) {
                Image(systemName: "line.3.horizontal")
                    .font(.headline)
                    .frame(width: 40, height: 40)
                    .background(.ultraThinMaterial, in: Circle())
            }
            .foregroundStyle(.white)

            pill {
                Text(tl(state.money))
                    .font(.system(.headline, design: .rounded).weight(.heavy))
                    .monospacedDigit()
                    .foregroundStyle(state.money < 0 ? Color.red : Color.white)
            }
            pill {
                HStack(spacing: 6) {
                    Text("Gün \(state.day)").font(.system(.subheadline, design: .rounded).weight(.bold))
                    Text(GameEngine.timeText(state.clock))
                        .font(.system(.subheadline, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(.white.opacity(0.75))
                }
            }
            pill { StarsView(value: state.reputation) }
            pill {
                Label("\(state.staff.count)/\(state.maxStaff)", systemImage: "person.2.fill")
                    .font(.system(.subheadline, design: .rounded).weight(.semibold))
            }
            Spacer(minLength: 4)
            PlayerChips()
        }
        .foregroundStyle(.white)
    }

    private func pill<C: View>(@ViewBuilder _ content: () -> C) -> some View {
        content()
            .padding(.horizontal, 12)
            .frame(height: 40)
            .background(.ultraThinMaterial, in: Capsule())
    }
}

struct StarsView: View {
    let value: Double
    var body: some View {
        HStack(spacing: 1) {
            ForEach(0..<5, id: \.self) { i in
                let fill = max(0, min(1, value - Double(i)))
                Image(systemName: fill >= 0.75 ? "star.fill" : (fill >= 0.25 ? "star.leadinghalf.filled" : "star"))
                    .font(.caption)
                    .foregroundStyle(.yellow)
            }
        }
    }
}

struct BottomBar: View {
    @EnvironmentObject var session: GameSession
    let state: GameState
    @Binding var sheet: GameSheet?

    var body: some View {
        HStack(alignment: .bottom, spacing: 10) {
            VStack(alignment: .leading, spacing: 2) {
                ForEach(Array(state.log.suffix(2).enumerated()), id: \.offset) { _, line in
                    Text(line).font(.caption).lineLimit(1)
                }
                Text("Sarı balon: sipariş al · Tezgâh: hazırla · Servis tezgâhı: tabağı al · Kirli masa: topla")
                    .font(.caption2)
                    .foregroundStyle(.white.opacity(0.6))
                    .lineLimit(1)
            }
            .padding(.horizontal, 12).padding(.vertical, 8)
            .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 12))
            .frame(maxWidth: .infinity, alignment: .leading)

            Picker("Fiyat", selection: Binding(
                get: { state.priceLevel },
                set: { session.act(.setPrice($0)) })) {
                Text("Ucuz").tag(-1)
                Text("Normal").tag(0)
                Text("Pahalı").tag(1)
            }
            .pickerStyle(.segmented)
            .frame(width: 220)

            Button { sheet = .hire } label: {
                Label("Eleman al", systemImage: "person.badge.plus")
            }
            .buttonStyle(BigButton(color: Color(hex: 0xE67E22)))

            Button { sheet = .shop } label: {
                Label("Dükkan", systemImage: "hammer.fill")
            }
            .buttonStyle(BigButton(color: Color(hex: 0x2C3E50)))
        }
        .foregroundStyle(.white)
    }
}
