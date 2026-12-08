import Foundation

enum CandidateFactory {
    static let firstNames = [
        "Ahmet", "Mehmet", "Ayşe", "Fatma", "Emre", "Zeynep", "Burak", "Elif", "Murat", "Selin",
        "Hakan", "Derya", "Kemal", "Esra", "Oğuz", "Merve", "Cem", "Gizem", "Yusuf", "Büşra",
        "Serkan", "Ece", "Tolga", "Hülya", "Kaan", "Sibel", "Okan", "Nur", "Erdem", "Pınar"
    ]
    static let lastInitials = Array("ABCDEFGHIKLMNOPRSTUVYZ").map { String($0) }

    static let notes: [Int: [String]] = [
        1: ["Yeni başlıyor, öğrenmeye hevesli", "İlk işi", "Biraz dalgın"],
        2: ["Part-time çalışmış", "Hızlı öğrenir", "Öğrenci, akşamları müsait"],
        3: ["İki yıl tecrübeli", "Güler yüzlü", "Düzenli ve dakik"],
        4: ["Ünlü bir zincirden geliyor", "Çok hızlı", "Müşteriler onu sever"],
        5: ["Sektörde efsane", "Yarışma şampiyonu", "Yirmi yıllık usta"]
    ]

    static func make(id: Int, role: StaffRole? = nil) -> Candidate {
        let r = role ?? StaffRole.allCases.randomElement()!
        let roll = Double.random(in: 0..<1)
        let skill: Int
        switch roll {
        case ..<0.25: skill = 1
        case ..<0.55: skill = 2
        case ..<0.82: skill = 3
        case ..<0.96: skill = 4
        default: skill = 5
        }
        let salary = Int(Double(r.baseSalary) * (0.6 + 0.22 * Double(skill)) * Double.random(in: 0.9...1.1)) / 10 * 10
        let name = "\(firstNames.randomElement()!) \(lastInitials.randomElement()!)."
        let note = notes[skill]?.randomElement() ?? ""
        return Candidate(id: id, name: name, role: r, skill: skill, salary: salary, note: note)
    }

    /// Her rolden en az bir aday olacak şekilde liste üretir.
    static func batch(state: inout GameState, count: Int = 6) -> [Candidate] {
        var list: [Candidate] = []
        for role in StaffRole.allCases {
            list.append(make(id: state.makeId(), role: role))
        }
        while list.count < count {
            list.append(make(id: state.makeId()))
        }
        return list.shuffled()
    }
}
