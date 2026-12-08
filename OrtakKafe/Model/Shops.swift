import Foundation

/// Siparişin hazırlandığı yer: içecek tezgâhı ya da mutfak/ocak.
enum Station: String, Codable, CaseIterable {
    case bar
    case kitchen
}

struct MenuItem: Codable, Hashable, Identifiable {
    let id: String
    let name: String
    let price: Int          // TL, normal fiyat seviyesinde
    let cost: Int           // malzeme maliyeti
    let station: Station
    let prepTime: Double    // saniye, 3 yıldızlı bir eleman için
}

/// Seçilebilen 10 dükkan tipi.
struct ShopType: Identifiable, Hashable {
    let id: String
    let name: String
    let tagline: String
    let startMoney: Int
    let rent: Int               // günlük kira
    let baseTables: Int
    let customersPerMinute: Double
    let patience: Double        // müşterinin sabır süresi (sn)
    let barRoleName: String     // içecek tezgâhı elemanının adı (Barista, Çaycı...)
    let kitchenRoleName: String // mutfak elemanının adı (Aşçı, Döner Ustası...)
    let floorHex: UInt32
    let wallHex: UInt32
    let accentHex: UInt32
    let menu: [MenuItem]

    static func find(_ id: String) -> ShopType {
        all.first { $0.id == id } ?? all[0]
    }

    func item(_ id: String) -> MenuItem? {
        menu.first { $0.id == id }
    }

    func roleName(_ role: StaffRole) -> String {
        switch role {
        case .waiter: return "Garson"
        case .barista: return barRoleName
        case .cook: return kitchenRoleName
        case .cleaner: return "Komi"
        }
    }

    static func == (a: ShopType, b: ShopType) -> Bool { a.id == b.id }
    func hash(into h: inout Hasher) { h.combine(id) }

    static let all: [ShopType] = [
        ShopType(
            id: "kiraathane", name: "Kıraathane",
            tagline: "Çay, okey sesi ve bitmeyen sohbet. Ucuz ama kalabalık.",
            startMoney: 4000, rent: 175, baseTables: 5,
            customersPerMinute: 12, patience: 70,
            barRoleName: "Çaycı", kitchenRoleName: "Ocakçı",
            floorHex: 0x8B5E3C, wallHex: 0x3E2A1E, accentHex: 0xC0392B,
            menu: [
                MenuItem(id: "cay", name: "Çay", price: 15, cost: 3, station: .bar, prepTime: 2.5),
                MenuItem(id: "oralet", name: "Oralet", price: 15, cost: 3, station: .bar, prepTime: 2.5),
                MenuItem(id: "turkkahvesi", name: "Türk Kahvesi", price: 45, cost: 10, station: .bar, prepTime: 5),
                MenuItem(id: "tost", name: "Kaşarlı Tost", price: 70, cost: 22, station: .kitchen, prepTime: 6),
                MenuItem(id: "soda", name: "Soda", price: 20, cost: 7, station: .bar, prepTime: 1.5)
            ]),
        ShopType(
            id: "donerci", name: "Dönerci",
            tagline: "Öğlen kuyruğu kapıya dayanır. Usta hızlı olmalı.",
            startMoney: 6000, rent: 300, baseTables: 4,
            customersPerMinute: 8, patience: 50,
            barRoleName: "İçecekçi", kitchenRoleName: "Döner Ustası",
            floorHex: 0xB0805A, wallHex: 0x5A2E1A, accentHex: 0xE67E22,
            menu: [
                MenuItem(id: "tavukdurum", name: "Tavuk Dürüm", price: 130, cost: 45, station: .kitchen, prepTime: 5),
                MenuItem(id: "etdurum", name: "Et Dürüm", price: 230, cost: 95, station: .kitchen, prepTime: 6),
                MenuItem(id: "iskender", name: "İskender", price: 290, cost: 115, station: .kitchen, prepTime: 9),
                MenuItem(id: "ayran", name: "Ayran", price: 30, cost: 8, station: .bar, prepTime: 1.5),
                MenuItem(id: "salgam", name: "Şalgam", price: 35, cost: 9, station: .bar, prepTime: 1.5)
            ]),
        ShopType(
            id: "lokanta", name: "Esnaf Lokantası",
            tagline: "Tencere yemekleri, tabldot ve doyurucu porsiyonlar.",
            startMoney: 7000, rent: 350, baseTables: 5,
            customersPerMinute: 7, patience: 60,
            barRoleName: "İçecekçi", kitchenRoleName: "Aşçı",
            floorHex: 0xCFC3A8, wallHex: 0x5C6B4E, accentHex: 0x2E7D32,
            menu: [
                MenuItem(id: "kurufasulye", name: "Kuru Fasulye", price: 120, cost: 35, station: .kitchen, prepTime: 4),
                MenuItem(id: "pilav", name: "Pilav", price: 60, cost: 15, station: .kitchen, prepTime: 3),
                MenuItem(id: "mercimek", name: "Mercimek Çorbası", price: 75, cost: 18, station: .kitchen, prepTime: 3),
                MenuItem(id: "karniyarik", name: "Karnıyarık", price: 150, cost: 50, station: .kitchen, prepTime: 6),
                MenuItem(id: "ayran", name: "Ayran", price: 30, cost: 8, station: .bar, prepTime: 1.5),
                MenuItem(id: "komposto", name: "Komposto", price: 45, cost: 12, station: .bar, prepTime: 2)
            ]),
        ShopType(
            id: "kahveci", name: "Kahve Dükkanı",
            tagline: "Üçüncü dalga kahve. İyi barista her şeydir.",
            startMoney: 8000, rent: 400, baseTables: 4,
            customersPerMinute: 7, patience: 55,
            barRoleName: "Barista", kitchenRoleName: "Pastacı",
            floorHex: 0xD9C7B0, wallHex: 0x2F3B3F, accentHex: 0x16A085,
            menu: [
                MenuItem(id: "espresso", name: "Espresso", price: 75, cost: 15, station: .bar, prepTime: 3),
                MenuItem(id: "latte", name: "Latte", price: 115, cost: 25, station: .bar, prepTime: 5),
                MenuItem(id: "filtre", name: "Filtre Kahve", price: 95, cost: 18, station: .bar, prepTime: 4),
                MenuItem(id: "cheesecake", name: "Cheesecake", price: 140, cost: 45, station: .kitchen, prepTime: 3),
                MenuItem(id: "kurabiye", name: "Kurabiye", price: 55, cost: 12, station: .kitchen, prepTime: 2)
            ]),
        ShopType(
            id: "pastane", name: "Pastane",
            tagline: "Profiterol, ekler, yaş pasta. Mahallenin tatlı köşesi.",
            startMoney: 6500, rent: 300, baseTables: 4,
            customersPerMinute: 7, patience: 60,
            barRoleName: "Çaycı", kitchenRoleName: "Pastacı",
            floorHex: 0xF2D7D9, wallHex: 0x7B3F61, accentHex: 0xD81B60,
            menu: [
                MenuItem(id: "profiterol", name: "Profiterol", price: 130, cost: 40, station: .kitchen, prepTime: 3),
                MenuItem(id: "ekler", name: "Ekler", price: 65, cost: 18, station: .kitchen, prepTime: 2),
                MenuItem(id: "yaspasta", name: "Yaş Pasta", price: 140, cost: 45, station: .kitchen, prepTime: 3),
                MenuItem(id: "cay", name: "Çay", price: 20, cost: 3, station: .bar, prepTime: 2),
                MenuItem(id: "sutlukahve", name: "Sütlü Kahve", price: 85, cost: 18, station: .bar, prepTime: 4)
            ]),
        ShopType(
            id: "caybahcesi", name: "Çay Bahçesi",
            tagline: "Geniş bahçe, semaver çayı, gözleme. Masa çok, eleman az.",
            startMoney: 5000, rent: 225, baseTables: 6,
            customersPerMinute: 9, patience: 75,
            barRoleName: "Semaverci", kitchenRoleName: "Gözlemeci",
            floorHex: 0x7FA65A, wallHex: 0x3B5323, accentHex: 0xF1C40F,
            menu: [
                MenuItem(id: "semaver", name: "Semaver Çay", price: 90, cost: 15, station: .bar, prepTime: 4),
                MenuItem(id: "cay", name: "Çay", price: 20, cost: 3, station: .bar, prepTime: 2),
                MenuItem(id: "gozleme", name: "Gözleme", price: 120, cost: 35, station: .kitchen, prepTime: 7),
                MenuItem(id: "tost", name: "Tost", price: 75, cost: 22, station: .kitchen, prepTime: 5),
                MenuItem(id: "sicakcikolata", name: "Sıcak Çikolata", price: 80, cost: 20, station: .bar, prepTime: 3)
            ]),
        ShopType(
            id: "pideci", name: "Pide & Lahmacun",
            tagline: "Taş fırının başında usta bekler, lahmacun durmaz.",
            startMoney: 6500, rent: 325, baseTables: 5,
            customersPerMinute: 7, patience: 60,
            barRoleName: "İçecekçi", kitchenRoleName: "Fırıncı Usta",
            floorHex: 0xC9A27E, wallHex: 0x6D3B20, accentHex: 0xD35400,
            menu: [
                MenuItem(id: "lahmacun", name: "Lahmacun", price: 85, cost: 25, station: .kitchen, prepTime: 5),
                MenuItem(id: "kiymalipide", name: "Kıymalı Pide", price: 190, cost: 70, station: .kitchen, prepTime: 8),
                MenuItem(id: "kasarlipide", name: "Kaşarlı Pide", price: 170, cost: 60, station: .kitchen, prepTime: 7),
                MenuItem(id: "ayran", name: "Ayran", price: 30, cost: 8, station: .bar, prepTime: 1.5),
                MenuItem(id: "salgam", name: "Şalgam", price: 35, cost: 9, station: .bar, prepTime: 1.5)
            ]),
        ShopType(
            id: "borekci", name: "Börekçi",
            tagline: "Sabah erkenden su böreği ve çay. Hızlı servis.",
            startMoney: 5000, rent: 225, baseTables: 4,
            customersPerMinute: 9, patience: 45,
            barRoleName: "Çaycı", kitchenRoleName: "Börek Ustası",
            floorHex: 0xE8D8B5, wallHex: 0x6B4E2E, accentHex: 0xF39C12,
            menu: [
                MenuItem(id: "suboregi", name: "Su Böreği", price: 95, cost: 30, station: .kitchen, prepTime: 3),
                MenuItem(id: "kolboregi", name: "Kol Böreği", price: 85, cost: 25, station: .kitchen, prepTime: 3),
                MenuItem(id: "pogaca", name: "Poğaça", price: 25, cost: 7, station: .kitchen, prepTime: 1.5),
                MenuItem(id: "cay", name: "Çay", price: 20, cost: 3, station: .bar, prepTime: 2),
                MenuItem(id: "ayran", name: "Ayran", price: 30, cost: 8, station: .bar, prepTime: 1.5)
            ]),
        ShopType(
            id: "balikekmek", name: "Balık Ekmek",
            tagline: "Sahil kenarı, ızgara dumanı, turşu suyu.",
            startMoney: 6000, rent: 275, baseTables: 5,
            customersPerMinute: 8, patience: 55,
            barRoleName: "Turşucu", kitchenRoleName: "Izgaracı",
            floorHex: 0x9EB7C4, wallHex: 0x1F4E6B, accentHex: 0x2980B9,
            menu: [
                MenuItem(id: "balikekmek", name: "Balık Ekmek", price: 160, cost: 60, station: .kitchen, prepTime: 6),
                MenuItem(id: "midyetava", name: "Midye Tava", price: 130, cost: 45, station: .kitchen, prepTime: 5),
                MenuItem(id: "hamsitava", name: "Hamsi Tava", price: 190, cost: 70, station: .kitchen, prepTime: 7),
                MenuItem(id: "tursusuyu", name: "Turşu Suyu", price: 40, cost: 10, station: .bar, prepTime: 1.5),
                MenuItem(id: "salgam", name: "Şalgam", price: 35, cost: 9, station: .bar, prepTime: 1.5)
            ]),
        ShopType(
            id: "tatlici", name: "Baklava & Dondurma",
            tagline: "Fıstıklı baklava, künefe, maraş dondurması. Pahalı ama değerli.",
            startMoney: 9000, rent: 450, baseTables: 4,
            customersPerMinute: 6, patience: 65,
            barRoleName: "Kahveci", kitchenRoleName: "Tatlı Ustası",
            floorHex: 0xE5D3A1, wallHex: 0x3D5A2A, accentHex: 0x27AE60,
            menu: [
                MenuItem(id: "baklava", name: "Fıstıklı Baklava", price: 190, cost: 80, station: .kitchen, prepTime: 2.5),
                MenuItem(id: "kunefe", name: "Künefe", price: 180, cost: 60, station: .kitchen, prepTime: 8),
                MenuItem(id: "dondurma", name: "Maraş Dondurması", price: 95, cost: 25, station: .kitchen, prepTime: 2.5),
                MenuItem(id: "turkkahvesi", name: "Türk Kahvesi", price: 60, cost: 12, station: .bar, prepTime: 5),
                MenuItem(id: "cay", name: "Çay", price: 20, cost: 3, station: .bar, prepTime: 2)
            ])
    ]
}
