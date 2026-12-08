import SwiftUI

struct MainMenuView: View {
    @EnvironmentObject var session: GameSession
    @EnvironmentObject var gc: GameCenterManager

    var body: some View {
        ZStack {
            LinearGradient(colors: [Color(hex: 0x3E2A1E), Color(hex: 0x1D1D1F)], startPoint: .top, endPoint: .bottom)
                .ignoresSafeArea()

            HStack(spacing: 40) {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Ortak Kafe")
                        .font(.system(size: 52, weight: .heavy, design: .rounded))
                        .foregroundStyle(.white)
                    Text("Arkadaşlarınla aynı dükkanı işlet. Kıraathaneden dönerciye 10 dükkan, garson ve barista alımı, gerçek zamanlı servis.")
                        .font(.system(.title3, design: .rounded))
                        .foregroundStyle(.white.opacity(0.8))
                        .frame(maxWidth: 460, alignment: .leading)

                    VStack(alignment: .leading, spacing: 12) {
                        Button {
                            gc.startMatchmaking()
                        } label: {
                            Label("Arkadaşlarla oyna (2-4 kişi)", systemImage: "person.3.fill")
                                .frame(maxWidth: 320)
                        }
                        .buttonStyle(BigButton(color: Color(hex: 0xE67E22)))

                        Button {
                            session.startSolo()
                        } label: {
                            Label("Tek başına antrenman", systemImage: "cup.and.saucer.fill")
                                .frame(maxWidth: 320)
                        }
                        .buttonStyle(BigButton(color: Color(hex: 0x2C3E50)))
                    }
                    .padding(.top, 8)

                    HStack(spacing: 8) {
                        Circle()
                            .fill(gc.isAuthenticated ? Color.green : Color.orange)
                            .frame(width: 10, height: 10)
                        Text(gc.isAuthenticated ? "Game Center bağlı: \(gc.localName)" : "Game Center'a bağlanılıyor...")
                            .font(.footnote)
                            .foregroundStyle(.white.opacity(0.7))
                    }
                    if let err = gc.errorText {
                        Text(err)
                            .font(.footnote)
                            .foregroundStyle(.orange)
                            .onTapGesture { gc.errorText = nil }
                    }
                }

                HowToPlayCard()
                    .frame(maxWidth: 360)
            }
            .padding(32)
        }
    }
}

struct HowToPlayCard: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Nasıl oynanır")
                .font(.system(.headline, design: .rounded))
            row("1", "Bir dükkan seçin. Kasa ortaktır, kararları birlikte verirsiniz.")
            row("2", "Sarı balonlu müşteriye dokun: siparişi al.")
            row("3", "Tezgâha dokun: içecek ya da yemeği hazırla.")
            row("4", "Servis tezgâhına dokun: tabağı al, müşteriye götürülür.")
            row("5", "Kirli masaya dokun: topla. Garson, barista, usta ve komi alarak işi devret.")
        }
        .padding(20)
        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 20))
        .foregroundStyle(.white)
    }

    private func row(_ n: String, _ text: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            Text(n)
                .font(.system(.caption, design: .rounded).weight(.bold))
                .frame(width: 22, height: 22)
                .background(Color(hex: 0xE67E22), in: Circle())
            Text(text).font(.subheadline)
        }
    }
}

struct BigButton: ButtonStyle {
    var color: Color
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(.headline, design: .rounded))
            .foregroundStyle(.white)
            .padding(.vertical, 14)
            .padding(.horizontal, 22)
            .background(color.opacity(configuration.isPressed ? 0.75 : 1), in: RoundedRectangle(cornerRadius: 16))
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
    }
}
