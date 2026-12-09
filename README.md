# Lale Kahvesi Online · Trabzon Kıraathanesi

Lale Kahvesi'nin 2-4 kişilik online sürümü. Arkadaşlar aynı dükkânda, her biri kendi fesli karakteriyle çalışır. Kasa ortaktır, İK odasından birlikte eleman alınır.

- **Oyna:** https://ortakkafe.vercel.app
- **Yerel test (aynı tarayıcıda iki sekme):** https://ortakkafe.vercel.app/?yerel=1

## Nasıl oynanır
1. Adını yaz, **Kıraathaneni kur**'a bas.
2. Sağ alttaki oda kodunu (ör. `K7MR`) ya da davet linkini arkadaşına gönder.
3. Arkadaşın kodu girip **Katıl**'a basar ve senin kıraathanene girer (en fazla 4 kişi).

## Trabzon kıraathanesi: katlar
| Kat | Nasıl açılır | İçinde |
|---|---|---|
| Zemin | baştan | çay/oralet/kahve ocağı, tost, iç salon, bahçe, bilardo ve tavla salonları |
| Arka Salon | bahçedeki kapıdan | 6 masa ve diğer katlara giden merdivenler |
| ⬆ Maç Katı | arka salondaki merdiven | dev ekran, 9 maç masası, kupon, maç sonu kutlama ya da kavga |
| ⬇ Karadeniz Mutfağı | arka salondaki merdiven | muhlama, hamsi tava, Akçaabat köfte, kara lahana çorbası, 8 yemek masası |
| ⬆ Üst Kat | arka salondaki merdiven | teras (semaver, fındıklı kek, simit), okey salonu, düğün salonu |
| 🌊 Sahil | bahçedeki merdiven | balık ekmek, mısır, sahil semaveri, iskele masaları |

- Her katın kendi ocakları, bulaşık makinesi ve elemanları var. İK odasından açtığın her kata ayrı çaycı/garson ve komi alınır.
- Merdivene basınca o kata geçersin; elindeki tepsi seninle gelir.
- **Kıraathane seviyesi** (1-10) açtığın alan sayısıyla yükselir; seviye arttıkça daha çok müşteri gelir.
- Toplam 91 açılacak alan var.

## Nasıl çalışıyor
- Odayı kuran kişinin cihazı oyunu yönetir: müşteriler, elemanlar, kasa, görevler. Durumu saniyede 4 kez odaya yayınlar; yalnızca oyuncuların bulunduğu katların müşterilerini gönderir.
- Diğer oyuncular kendi karakterlerini kendi telefonlarında yürütür, bu yüzden yürürken gecikme hissedilmez. Konumları kurucuya gider; ürün alma, servis ve para toplama kurucunun cihazında hesaplanır.
- Para harcanan her şey (eleman alma, geliştirme, sipariş, yeni güne başlama) komut olarak kurucuya gider.
- Bağlantı: Supabase Realtime (proje: `oyunlar`). Veritabanı tablosu kullanılmaz, mesajlar saklanmaz.
- Kafenin kaydı kurucunun cihazında, dükkân başına ayrı tutulur. Aynı kişi aynı dükkânla tekrar oda kurarsa kaldığı yerden devam eder.
- Maç kuponu ve reklamlı ödüller yalnızca kurucuda çalışır.

## Dosyalar
- `src/game.js`: oyun (Lale Kahvesi'nden türedi; katlar, online katmanı burada)
- `src/lobby.html`: oda kur/katıl ekranı · `src/shell.html`: arayüz ve stiller · `src/floors.js`: katların ilk taslağı (game.js'e taşındı, başvuru için)
- `tools/build.py`: `src/` dosyalarını `www/index.html`'de birleştirir
- `www/`: yayınlanan oyun (betiğin çıktısı, elle düzenlenmez)
- `capacitor.config.json`, `codemagic.yaml`, `resources/`: iOS uygulaması (Lale Kahvesi ile aynı yöntem)

## App Store
Lale Kahvesi ile aynı: `capacitor.config.json` ve `codemagic.yaml` içinde `com.SENINADIN.lalekahvesionline` ve `DEĞİŞTİR` yazan yerleri doldur, Codemagic'te bu depoyu bağla. Ayrı bir uygulama olarak App Store Connect'te yeni kayıt açılmalı.

## Supabase kotası
Ücretsiz planda aylık 2 milyon canlı mesaj var. İki kişilik bir saatlik oyun yaklaşık 30-60 bin mesaj harcar; büyümüş bir kıraathanede her mesaj 10-20 KB'tır. Çok oynanırsa ücretli plana geçmek ya da yayın sıklığını (`src/game.js` içindeki `snapAcc>=.25`) düşürmek gerekir.
