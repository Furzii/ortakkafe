# Lale Kahvesi Online

Lale Kahvesi'nin 2-4 kişilik online sürümü. Arkadaşlar aynı dükkânda, her biri kendi fesli karakteriyle çalışır. Kasa ortaktır, İK odasından birlikte eleman alınır.

- **Oyna:** https://ortakkafe.vercel.app
- **Yerel test (aynı tarayıcıda iki sekme):** https://ortakkafe.vercel.app/?yerel=1

## Nasıl oynanır
1. Adını yaz, **Oda kur**'a bas, 10 dükkândan birini seç.
2. Sağ alttaki oda kodunu (ör. `K7MR`) ya da davet linkini arkadaşına gönder.
3. Arkadaşın kodu girip **Katıl**'a basar ve senin dükkânına girer (en fazla 4 kişi).

## 10 dükkân
| Dükkân | Kaynak |
|---|---|
| Kahvehane (İstanbul), Kıraathane (Trabzon), Boyozcu (İzmir), Pavyon (Ankara), Baklavacı (Gaziantep), Sahil Kafesi (Antalya), Balon Kafe (Kapadokya) | Lale Kahvesi'nin şubeleri |
| Dönerci, Esnaf Lokantası, Pastane | Online'a özel; İstanbul yerleşimi, kendi ürünleri ve makineleri |

## Nasıl çalışıyor
- Odayı kuran kişinin cihazı oyunu yönetir: müşteriler, elemanlar, kasa, görevler. Durumu saniyede 5 kez odaya yayınlar.
- Diğer oyuncular kendi karakterlerini kendi telefonlarında yürütür, bu yüzden yürürken gecikme hissedilmez. Konumları kurucuya gider; ürün alma, servis ve para toplama kurucunun cihazında hesaplanır.
- Para harcanan her şey (eleman alma, geliştirme, sipariş, yeni güne başlama) komut olarak kurucuya gider.
- Bağlantı: Supabase Realtime (proje: `oyunlar`). Veritabanı tablosu kullanılmaz, mesajlar saklanmaz.
- Kafenin kaydı kurucunun cihazında, dükkân başına ayrı tutulur. Aynı kişi aynı dükkânla tekrar oda kurarsa kaldığı yerden devam eder.
- Kumarhane, maç kuponu ve reklamlı ödüller yalnızca kurucuda çalışır.

## Dosyalar
- `src/lale-kahvesi-base.html`: Lale Kahvesi'nin değiştirilmemiş oyun dosyası
- `tools/build.py`: orijinal oyunu online sürüme çeviren derleme betiği
- `tools/online.js`: senkron katmanı · `tools/lobby.html`: oda kur/katıl ekranı · `tools/newshops.js`: 3 yeni dükkân · `tools/top.js`: oturum değişkenleri
- `www/`: yayınlanan oyun (betiğin çıktısı, elle düzenlenmez)
- `capacitor.config.json`, `codemagic.yaml`, `resources/`: iOS uygulaması (Lale Kahvesi ile aynı yöntem)

## Lale Kahvesi'deki bir güncellemeyi buraya almak
```bash
cp ../lale-kahvesi/www/index.html src/lale-kahvesi-base.html
python3 tools/build.py
```
Betik her değişikliği metin olarak arar. Lale Kahvesi'de ilgili satır değiştiyse hangi yamanın tutmadığını söyleyip durur.

## App Store
Lale Kahvesi ile aynı: `capacitor.config.json` ve `codemagic.yaml` içinde `com.SENINADIN.lalekahvesionline` ve `DEĞİŞTİR` yazan yerleri doldur, Codemagic'te bu depoyu bağla. Ayrı bir uygulama olarak App Store Connect'te yeni kayıt açılmalı.

## Supabase kotası
Ücretsiz planda aylık 2 milyon canlı mesaj var. İki kişilik bir saatlik oyun yaklaşık 30-60 bin mesaj harcar. Çok oynanırsa ücretli plana geçmek ya da yayın sıklığını (`tools/online.js` içindeki `snapAcc>=.2`) düşürmek gerekir.
