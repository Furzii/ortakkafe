import SwiftUI

struct DayEndView: View {
    @EnvironmentObject var session: GameSession
    let state: GameState
    @Binding var sheet: GameSheet?

    var body: some View {
        ZStack {
            Color.black.opacity(0.55).ignoresSafeArea()
            VStack(alignment: .leading, spacing: 14) {
                if let r = state.lastReport {
                    Text("Gün \(r.day) kapandı")
                        .font(.system(.title, design: .rounded).weight(.heavy))
                    HStack(alignment: .top, spacing: 28) {
                        VStack(alignment: .leading, spacing: 6) {
                            line("Satış", r.revenue, positive: true)
                            line("Bahşiş", r.tips, positive: true)
                            line("Malzeme", -r.ingredients, positive: false)
                            line("Maaşlar", -r.salaries, positive: false)
                            line("Kira", -r.rent, positive: false)
                            Divider()
                            line("Net", r.net, positive: r.net >= 0, bold: true)
                        }
                        .frame(width: 240)
                        VStack(alignment: .leading, spacing: 8) {
                            Label("\(r.served) mutlu müşteri", systemImage: "face.smiling")
                            Label("\(r.lost) kaçan müşteri", systemImage: "figure.walk.departure")
                                .foregroundStyle(r.lost > 0 ? Color.orange : Color.secondary)
                            HStack { Text("İtibar"); StarsView(value: state.reputation) }
                            Text("Kasa: \(tl(state.money))").font(.headline)
                            if r.lost > r.served / 3 && r.lost > 2 {
                                Text("İpucu: Çok müşteri kaçtı. Garson ve tezgâh elemanı almayı düşünün.")
                                    .font(.caption).foregroundStyle(.secondary)
                                    .frame(maxWidth: 260, alignment: .leading)
                            }
                        }
                    }
                } else {
                    Text("\(state.shop.name) açılışa hazır")
                        .font(.system(.title, design: .rounded).weight(.heavy))
                    Text("Kasada \(tl(state.money)) var. Açılıştan önce birkaç eleman alabilirsiniz, ya da ilk günü kendiniz idare edin. Müşteriler bekledikçe sabırları azalır; kaçan müşteri itibarı düşürür.")
                        .foregroundStyle(.secondary)
                        .frame(maxWidth: 520, alignment: .leading)
                }

                HStack(spacing: 10) {
                    Button { sheet = .hire } label: { Label("Eleman al", systemImage: "person.badge.plus") }
                        .buttonStyle(BigButton(color: Color(hex: 0x2C3E50)))
                    Button { sheet = .shop } label: { Label("Dükkan", systemImage: "hammer.fill") }
                        .buttonStyle(BigButton(color: Color(hex: 0x2C3E50)))
                    Button { session.act(.startDay) } label: {
                        Label(state.lastReport == nil ? "Kepenkleri aç" : "Yeni günü başlat", systemImage: "sun.max.fill")
                    }
                    .buttonStyle(BigButton(color: Color(hex: 0xE67E22)))
                }
                if session.mode == .online {
                    Text("Herhangi bir oyuncu günü başlatabilir.")
                        .font(.caption).foregroundStyle(.secondary)
                }
            }
            .padding(26)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 24))
            .padding(20)
        }
    }

    private func line(_ title: String, _ value: Int, positive: Bool, bold: Bool = false) -> some View {
        HStack {
            Text(title)
            Spacer()
            Text(tl(value))
                .monospacedDigit()
                .foregroundStyle(positive ? Color.green : Color.red)
        }
        .font(bold ? .headline : .body)
    }
}

struct BankruptView: View {
    @EnvironmentObject var session: GameSession
    let state: GameState

    var body: some View {
        ZStack {
            Color.black.opacity(0.7).ignoresSafeArea()
            VStack(spacing: 14) {
                Image(systemName: "xmark.octagon.fill").font(.system(size: 48)).foregroundStyle(.red)
                Text("Kepenk kapandı").font(.system(.largeTitle, design: .rounded).weight(.heavy))
                Text("\(state.shop.name), \(state.day - 1). günün sonunda borca battı. Kasa: \(tl(state.money))")
                    .foregroundStyle(.secondary)
                Button("Ana menüye dön") { session.leave() }
                    .buttonStyle(BigButton(color: Color(hex: 0xE67E22)))
            }
            .padding(30)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 24))
        }
    }
}
