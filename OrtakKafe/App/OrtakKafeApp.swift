import SwiftUI

@main
struct OrtakKafeApp: App {
    @StateObject private var session = GameSession()
    @StateObject private var gc = GameCenterManager.shared

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(session)
                .environmentObject(gc)
                .onAppear { gc.authenticate() }
        }
    }
}

struct RootView: View {
    @EnvironmentObject var session: GameSession

    var body: some View {
        ZStack {
            switch session.mode {
            case .menu:
                MainMenuView()
            case .solo, .online:
                if session.state == nil {
                    ShopSelectView()
                } else {
                    GameScreen()
                }
            }
            ToastView()
        }
        .preferredColorScheme(.dark)
    }
}

struct ToastView: View {
    @EnvironmentObject var session: GameSession

    var body: some View {
        VStack {
            if let text = session.toast {
                Text(text)
                    .font(.system(.subheadline, design: .rounded).weight(.semibold))
                    .padding(.horizontal, 16).padding(.vertical, 10)
                    .background(.ultraThinMaterial, in: Capsule())
                    .padding(.top, 56)
                    .transition(.move(edge: .top).combined(with: .opacity))
                    .onTapGesture { session.toast = nil }
                    .task(id: text) {
                        try? await Task.sleep(nanoseconds: 3_000_000_000)
                        if session.toast == text { session.toast = nil }
                    }
            }
            Spacer()
        }
        .animation(.spring(), value: session.toast)
        .allowsHitTesting(session.toast != nil)
    }
}

/// "₺12.340" biçiminde para.
func tl(_ n: Int) -> String {
    let f = NumberFormatter()
    f.numberStyle = .decimal
    f.groupingSeparator = "."
    f.maximumFractionDigits = 0
    let body = f.string(from: NSNumber(value: abs(n))) ?? "\(abs(n))"
    return (n < 0 ? "-₺" : "₺") + body
}
