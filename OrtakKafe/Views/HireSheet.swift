import SwiftUI

struct HireSheet: View {
    @EnvironmentObject var session: GameSession
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            if let s = session.state {
                List {
                    Section {
                        ForEach(s.candidates) { c in
                            CandidateRow(candidate: c, shop: s.shop,
                                         canAfford: s.money >= c.salary,
                                         hasRoom: s.staff.count < s.maxStaff) {
                                session.act(.hire(c.id))
                            }
                        }
                        Button {
                            session.act(.rerollCandidates)
                        } label: {
                            Label("Yeni ilan ver (\(tl(GameEngine.rerollCost)))", systemImage: "arrow.clockwise")
                        }
                        .disabled(s.money < GameEngine.rerollCost)
                    } header: {
                        Text("Adaylar")
                    } footer: {
                        Text("İşe alırken ilk günün yevmiyesi peşin ödenir. Maaşlar her gün sonunda kasadan çıkar. Çalıştıkça elemanlar ustalaşır ve yıldız kazanır.")
                    }

                    Section("Personel (\(s.staff.count)/\(s.maxStaff))") {
                        if s.staff.isEmpty {
                            Text("Henüz kimse yok. Her işi siz yapıyorsunuz!")
                                .foregroundStyle(.secondary)
                        }
                        ForEach(s.staff) { w in
                            HStack {
                                RoleIcon(role: w.role ?? .waiter)
                                VStack(alignment: .leading) {
                                    Text(w.name).font(.headline)
                                    Text("\(s.shop.roleName(w.role ?? .waiter)) · \(String(repeating: "★", count: w.skill))")
                                        .font(.caption).foregroundStyle(.secondary)
                                }
                                Spacer()
                                Text("\(tl(w.salary))/gün").monospacedDigit().foregroundStyle(.secondary)
                                Button("Çıkar", role: .destructive) { session.act(.fire(w.id)) }
                                    .buttonStyle(.bordered)
                            }
                        }
                    }
                }
                .navigationTitle("Eleman alımı · Kasa \(tl(s.money))")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .confirmationAction) { Button("Tamam") { dismiss() } }
                }
            }
        }
    }
}

struct CandidateRow: View {
    let candidate: Candidate
    let shop: ShopType
    let canAfford: Bool
    let hasRoom: Bool
    let onHire: () -> Void

    var body: some View {
        HStack(spacing: 12) {
            RoleIcon(role: candidate.role)
            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    Text(candidate.name).font(.headline)
                    Text(shop.roleName(candidate.role))
                        .font(.caption.weight(.bold))
                        .padding(.horizontal, 6).padding(.vertical, 2)
                        .background(Color(hex: Palette.role(candidate.role)).opacity(0.35), in: Capsule())
                }
                Text(String(repeating: "★", count: candidate.skill) + String(repeating: "☆", count: 5 - candidate.skill))
                    .foregroundStyle(.yellow)
                Text(candidate.note).font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            VStack(alignment: .trailing) {
                Text("\(tl(candidate.salary))/gün").font(.subheadline.weight(.semibold)).monospacedDigit()
                Button(hasRoom ? "İşe al" : "Yer yok", action: onHire)
                    .buttonStyle(.borderedProminent)
                    .disabled(!canAfford || !hasRoom)
            }
        }
        .padding(.vertical, 4)
    }
}

struct RoleIcon: View {
    let role: StaffRole
    var body: some View {
        Image(systemName: symbol)
            .font(.title3)
            .frame(width: 40, height: 40)
            .background(Color(hex: Palette.role(role)).opacity(0.4), in: RoundedRectangle(cornerRadius: 10))
    }
    private var symbol: String {
        switch role {
        case .waiter: return "figure.walk"
        case .barista: return "cup.and.saucer.fill"
        case .cook: return "frying.pan.fill"
        case .cleaner: return "sparkles"
        }
    }
}
