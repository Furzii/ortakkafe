# Ortak Kafe (iOS)

2-4 arkadaşın Game Center üzerinden **aynı kafeyi birlikte işlettiği** gerçek zamanlı bir işletme oyunu.
SwiftUI + SpriteKit + GameKit ile yazıldı, dışarıdan kütüphane yok.

## Tarayıcı önizlemesi (`web/`)

`web/` klasörü oyunun tarayıcıda oynanabilen önizlemesidir; kurallar iOS sürümüyle aynıdır
(`web/engine.js` ↔ `OrtakKafe/Engine/GameEngine.swift`). Vercel'de **Root Directory = `web`** olarak yayınlanır.
Ortak oyunu denemek için sayfayı aynı tarayıcıda iki sekmede açın; her sekme bir oyuncudur (en fazla 4).
Gerçek uygulamada çok oyunculu kısım Game Center ile iPhone'lar arasında çalışır.

## Oyunda neler var

- **10 dükkan:** Kıraathane, Dönerci, Esnaf Lokantası, Kahve Dükkanı, Pastane, Çay Bahçesi,
  Pide & Lahmacun, Börekçi, Balık Ekmek, Baklava & Dondurma. Her birinin menüsü, sermayesi,
  kirası, müşteri yoğunluğu ve eleman unvanları farklı (Çaycı, Barista, Döner Ustası, Izgaracı...).
- **Eleman alımı:** Garson, tezgâh elemanı (barista/çaycı...), mutfak ustası ve komi.
  Adayların yıldızı (1-5), maaşı ve notu var. Çalıştıkça ustalaşıp yıldız kazanırlar (maaşları da artar).
- **Gerçek zamanlı servis:** Müşteri gelir, masaya oturur, sipariş verir. Oyuncular da personel gibi
  her işi yapabilir: sipariş al, tezgâhta hazırla, tabağı götür, masayı topla.
- **Ortak kasa ve kararlar:** Fiyat seviyesi (ucuz/normal/pahalı), masa, dekor ve ekipman yükseltmeleri.
- **Gün sonu raporu:** Satış, bahşiş, malzeme, maaş, kira, net kâr, kaçan müşteri. Kasa -₺3.000'in
  altına düşerse dükkan batar.
- **Kayıt:** Kafe her gün sonunda kurucunun cihazına kaydedilir, sonra "Devam" ile sürdürülür.
- **Tek başına antrenman** modu (internet gerekmez; App Store incelemesi için de işe yarar).

## Online nasıl çalışıyor

- Bir oyuncu "Arkadaşlarla oyna"ya basar, Game Center ekranından 1-3 arkadaşını davet eder.
- Maç başlayınca oyuncu kimliği en küçük olan cihaz **kurucu** olur: oyunu o hesaplar ve
  durumu saniyede 5 kez diğerlerine gönderir. Diğerleri dokunuşlarını kurucuya yollar.
- Kurucu oyundan çıkarsa kalanlardan biri otomatik devralır, oyun kaldığı yerden sürer.
- Sunucu kurmana gerek yok, Game Center ücretsizdir.

## Dosyalar

```
OrtakKafe/
  App/OrtakKafeApp.swift        Uygulama girişi, kök ekran
  Model/Shops.swift             10 dükkan ve menüleri  ← fiyat/menü dengesi buradan
  Model/GameState.swift         Oyun durumu, müşteri, personel, komutlar
  Model/Names.swift             Aday üretimi
  Engine/GameEngine.swift       Tüm oyun kuralları (gün süresi, sabır, maaş...)
  Engine/Layout.swift           Masa, tezgâh, kapı yerleşimi
  Net/                          Game Center eşleşme ve mesajlar
  Session/                      Oturum (kurucu/oyuncu), kayıt
  Scene/                        SpriteKit çizimi ve dokunma
  Views/                        Menü, dükkan seçimi, HUD, eleman alımı, yükseltme, gün sonu
Support/Info.plist, OrtakKafe.entitlements
project.yml                     XcodeGen proje tanımı
codemagic.yaml                  Mac'siz bulut derleme (isteğe bağlı)
```

## 1. Apple tarafında hazırlık (bir kez)

1. **developer.apple.com > Certificates, Identifiers & Profiles > Identifiers > +**
   App ID oluştur, Bundle ID örn. `com.adin.ortakkafe`. **Capabilities** listesinde **Game Center**'ı işaretle.
2. **appstoreconnect.apple.com > Uygulamalar > +** yeni uygulama: ad "Ortak Kafe" (alınmışsa farklı bir ad),
   dil Türkçe, az önceki Bundle ID.
3. Aynı uygulamada **Services (Hizmetler) > Game Center**'ı aç. (Liderlik tablosu şart değil.)
4. Projede `com.SENIN.ortakkafe` geçen yerleri kendi Bundle ID'nle değiştir:
   `project.yml` ve (kullanacaksan) `codemagic.yaml`. `DEVELOPMENT_TEAM` alanına Team ID'ni yaz
   (developer.apple.com > Membership'te görünür).

## 2a. Mac ile derleme

```bash
brew install xcodegen
cd OrtakKafe
xcodegen generate
open OrtakKafe.xcodeproj
```

- Xcode'da **Signing & Capabilities** sekmesinde takımını seç, Game Center'ın ekli olduğunu gör.
- **Online test için iki gerçek cihaz** gerekir (simülatörde Game Center eşleşmesi sınırlıdır).
  İki cihazda farklı Apple ID'lerle Game Center'a giriş yapın.
  Hızlı deneme için "Tek başına antrenman" simülatörde de çalışır.
- Yayın: **Product > Archive > Distribute App > App Store Connect**. Sonra TestFlight'ta arkadaşınla dene.

## 2b. Mac olmadan derleme (Codemagic)

1. Projeyi bir GitHub deposuna yükle.
2. codemagic.io'da hesap aç, depoyu bağla.
3. App Store Connect > Kullanıcılar ve Erişim > Entegrasyonlar'da bir **API anahtarı** oluştur,
   Codemagic'te Team settings > Integrations > App Store Connect'e `AppStoreKey` adıyla ekle.
4. `codemagic.yaml`'daki Bundle ID'yi düzelt, derlemeyi başlat. Bitince sürüm TestFlight'a düşer.

## 3. App Store'a gönderme kontrol listesi

- [ ] Ekran görüntüleri (iPhone 6.9" ve iPad 13" yatay). Simülatörde "Tek başına antrenman" ile alınabilir.
- [ ] Açıklama, anahtar kelimeler, destek URL'si, **gizlilik politikası URL'si** (oyun veri toplamıyor;
      basit bir sayfa yeterli).
- [ ] Gizlilik etiketi: "Veri toplanmıyor" (Game Center Apple tarafından yönetilir).
- [ ] Yaş derecelendirmesi anketi (şiddet/kumar yok, 4+).
- [ ] İnceleme notu: "Çok oyunculu mod Game Center gerektirir; 'Tek başına antrenman' ile tüm
      oynanış tek cihazda denenebilir."

## Dengeyi değiştirmek

- (Her değişikliği hem Swift dosyasında hem `web/engine.js`'te yapın ki önizleme ile uygulama aynı kalsın.)
- Gün süresi: `GameEngine.dayLength` (saniye)
- Dükkan sermayesi, kira, müşteri yoğunluğu, sabır ve menü fiyatları: `Model/Shops.swift`
- Maaşlar: `StaffRole.baseSalary` (`Model/GameState.swift`)
- Yükseltme fiyatları: `GameState.tableUpgradeCost` ve devamı
- İflas sınırı: `GameEngine.endDay` içindeki `-3000`

## Bilinen sınırlar / sonraki adımlar

- Görseller kod ile çizilmiş basit şekillerdir. Gerçek karakter/mekân çizimleri (SpriteKit doku atlası)
  eklenince oyun çok daha iyi görünür.
- Ses ve müzik yok.
- Kayıt sadece kurucunun cihazında; iCloud ile paylaşılmıyor.
- iOS kodu Linux ortamında yazıldı ve **henüz derlenmedi**; ilk `xcodegen generate` + derlemede küçük
  düzeltmeler gerekebilir. Hata çıkarsa mesajı olduğu gibi gönder, düzeltelim.
