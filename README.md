# Lale Kahvesi Online · Trabzon Kıraathanesi

Lale Kahvesi'nin 2-4 kişilik online sürümü. Arkadaşlar aynı dükkânda, her biri kendi fesli karakteriyle çalışır. Kasa ortaktır, İK odasından birlikte eleman alınır.

- **Oyna:** https://ortakkafe.vercel.app
- **Yerel test (aynı tarayıcıda iki sekme):** https://ortakkafe.vercel.app/?yerel=1

## Nasıl oynanır
1. E-posta ya da telefon numaranla **kayıt ol**; oyun seni hatırlar ve doğrudan kıraathaneni açar.
2. Sağ alttaki oda kodunu (hiç değişmez, ör. `K7MR`) ya da davet linkini arkadaşına gönder.
3. Arkadaşın kodu bir kez girer; kıraathane onun "Sunucuların" listesinde kalır (en fazla 4 kişi aynı anda).
4. 💬 sohbet, 📻 bas-konuş telsiz. Görevler düğmesinde günlük ödül ve günlük görevler var.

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
- **Sunucu modeli:** her hesabın kalıcı bir odası (kıraathanesi) var. Kayıt, üyelik ve kıraathanenin kaydı Supabase veritabanında (`lko` şeması, `public.lko_*` fonksiyonları) tutulur.
- **Oyunu yöneten telefon:** odaya ilk giren telefon oyunu yönetir (müşteriler, elemanlar, kasa) ve durumu saniyede ~3 kez odaya yayınlar. O telefon kapanır, uyur ya da bağlantısı koparsa oyun 5-15 saniyede başka bir üyenin telefonunda devam eder; geri gelen telefon oyuncu olarak bağlanır. Kayıtlar sürüm numaralıdır (`rev`), eski kayıt yenisinin üstüne yazılamaz.
- Diğer oyuncular kendi karakterlerini kendi telefonlarında yürütür; ürün alma, servis ve para toplama oyunu yöneten telefonda hesaplanır. Para harcanan her şey (eleman, geliştirme, sipariş, kupon, günlük ödül) komut olarak ona gider.
- **Bağlantı:** Supabase Realtime (proje: `oyunlar`). Sohbet ve telsiz sesi yalnızca odaya yayınlanır, saklanmaz. Kütüphane ve yazı tipleri `www/vendor`, `www/fonts` içinde gömülüdür; uygulama dış CDN'e bağlı değildir.
- **Test:** `?yerel=1` ile aynı tarayıcıda birkaç sekme; hesaplar ve odalar tarayıcı içinde taklit edilir.

## Dosyalar
- `src/game.js`: oyun (Lale Kahvesi'nden türedi; katlar, online katmanı burada)
- `src/lobby.html`: giriş, sunucu listesi, hesap · `src/chat.html`: sohbet ve telsiz · `src/shell.html`: arayüz ve stiller · `src/floors.js`: katların ilk taslağı (game.js'e taşındı, başvuru için)
- `tools/build.py`: `src/` dosyalarını `www/index.html`'de birleştirir
- `www/`: yayınlanan oyun (betiğin çıktısı, elle düzenlenmez)
- `capacitor.config.json`, `codemagic.yaml`, `resources/`: iOS uygulaması (Lale Kahvesi ile aynı yöntem)

## App Store
`resources/app-store-metni.md`: mağaza metinleri, yaş derecelendirmesi, gizlilik yanıtları, inceleme notu (deneme hesabı dahil) ve **yayından önce yapılacaklar** listesi. Derleme: Codemagic (`codemagic.yaml`).
