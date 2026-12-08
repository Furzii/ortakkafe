import SwiftUI

struct UpgradeSheet: View {
    @EnvironmentObject var session: GameSession
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            if let s = session.state {
                List {
                    Section {
                        UpgradeRow(icon: "table.furniture", title: "Yeni masa",
                                   detail: "Daha çok müşteri oturur, personel sınırı artar. Her masa günlük kiraya ₺25 ekler.",
                                   level: "\(s.tableCount)/\(Layout.maxTables)",
                                   cost: s.tableCount < Layout.maxTables ? s.tableUpgradeCost : nil,
                                   money: s.money) { session.act(.buyTable) }
                        UpgradeRow(icon: "paintpalette.fill", title: "Dekorasyon",
                                   detail: "Müşteriler daha sabırlı olur, itibar daha hızlı artar, daha çok kişi gelir.",
                                   level: "\(s.decorLevel)/\(GameEngine.maxUpgradeLevel)",
                                   cost: s.decorLevel < GameEngine.maxUpgradeLevel ? s.decorUpgradeCost : nil,
                                   money: s.money) { session.act(.buyDecor) }
                        UpgradeRow(icon: "wrench.and.screwdriver.fill", title: "Ekipman",
                                   detail: "Makine, ocak ve fırın yenilenir. Her şey %12 daha hızlı hazırlanır.",
                                   level: "\(s.equipmentLevel)/\(GameEngine.maxUpgradeLevel)",
                                   cost: s.equipmentLevel < GameEngine.maxUpgradeLevel ? s.equipmentUpgradeCost : nil,
                                   money: s.money) { session.act(.buyEquipment) }
                    } header: {
                        Text("Yükseltmeler")
                    }

                    Section("Menü (\(priceName(s.priceLevel)) fiyat)") {
                        ForEach(s.shop.menu) { item in
                            HStack {
                                Image(systemName: item.station == .bar ? "cup.and.saucer" : "fork.knife")
                                    .foregroundStyle(.secondary)
                                    .frame(width: 24)
                                Text(item.name)
                                Spacer()
                                Text("maliyet \(tl(item.cost))").font(.caption).foregroundStyle(.secondary)
                                Text(tl(Int((Double(item.price) * s.priceMultiplier).rounded())))
                                    .font(.headline).monospacedDigit()
                                    .frame(width: 80, alignment: .trailing)
                            }
                        }
                    }
                }
                .navigationTitle("Dükkan · Kasa \(tl(s.money))")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .confirmationAction) { Button("Tamam") { dismiss() } }
                }
            }
        }
    }

    private func priceName(_ p: Int) -> String {
        p < 0 ? "ucuz" : (p > 0 ? "pahalı" : "normal")
    }
}

struct UpgradeRow: View {
    let icon: String
    let title: String
    let detail: String
    let level: String
    let cost: Int?
    let money: Int
    let onBuy: () -> Void

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: icon)
                .font(.title2)
                .frame(width: 44, height: 44)
                .background(Color.orange.opacity(0.25), in: RoundedRectangle(cornerRadius: 10))
            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    Text(title).font(.headline)
                    Text(level).font(.caption).foregroundStyle(.secondary)
                }
                Text(detail).font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            if let cost = cost {
                Button(tl(cost), action: onBuy)
                    .buttonStyle(.borderedProminent)
                    .disabled(money < cost)
            } else {
                Text("En üst seviye").font(.caption).foregroundStyle(.secondary)
            }
        }
        .padding(.vertical, 4)
    }
}
