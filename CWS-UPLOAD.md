# Chrome Web Store yükleme — kopyala-yapıştır rehberi

**Edit sayfası:** https://chrome.google.com/webstore/devconsole/eff859ba-8e50-4781-ab29-f09de1c57eb2/kkaechchdclgdhgfklhpbjlebkgealap/edit

Aşağıdaki bölümleri sırasıyla doldur. Sol menüde Türkçe başlıklar parantez içinde verildi.

---

## 1. Paket (Package)

Soldaki **"Paket"** sekmesinde:

📦 Yükle: `dist/reels-cycler-1.7.7.zip`

> Eğer önceden bir versiyon yüklediysen "**Paketi yükle**" → yeni zip'i sürükle bırak. Versiyon 1.7.7 zip'in içinde.

---

## 2. Mağaza Listesi (Store listing)

### Dil seçimi
Sağ üstte dil dropdown var. **English (United States)** seçili tut — bizim varsayılan dilimiz İngilizce.
(Türkçe sürümü daha sonra "Dil ekle" ile eklersin.)

### Ürün Ayrıntıları (Product details)

**Ad (Name)** — max 75 karakter
```
Reels Cycler — Auto-next for Shorts, Reels & TikTok
```

**Özet (Summary)** — max 132 karakter
```
Auto-advance reels & shorts on TikTok, YouTube, Instagram, Facebook & X. Draggable floating mini-window. Zero tracking.
```

**Açıklama (Description)** — max 16,000 karakter
```
Reels Cycler turns endless scroll into endless auto-scroll. When the current reel ends, the next one opens by itself — without you reaching for the keyboard, mouse or trackpad.

Works across five major reels platforms:
• YouTube Shorts
• TikTok
• Instagram Reels
• Facebook Watch
• X (Twitter)

Every video also gets a small, draggable Picture-in-Picture button. Click once and the video pops out into a floating mini-window — drag it to any monitor, keep watching while you work in other apps.

▸ FEATURES

✓ Real auto-next — triggers only when a video truly ends. Seeking forward never causes accidental advancement.
✓ Draggable PiP button on every video — hover to reveal, drag to reposition, position is remembered.
✓ MediaSession prev/next — the ⏮ ⏭ buttons inside the Picture-in-Picture title bar actually navigate reels via each site's own privileged handler.
✓ PiP transfer — pressing ⏭ in PiP moves the floating window to the new reel.
✓ Manual cross-site cycle — popup's "Switch now →" button rotates through whichever of the five tabs you have open. Closed sites are skipped automatically — no extra settings to configure.
✓ 10 languages — Turkish, English, Spanish, French, German, Italian, Portuguese, Russian, Arabic, Japanese — automatically chosen from your Chrome language.
✓ Never steals focus — auto-next only acts in the tab you're already watching. Won't interrupt other apps or tabs.
✓ Zero tracking, zero accounts, zero remote calls — everything runs locally on your device.
✓ MV3 architecture — modern, fast service worker.

▸ WHY IT EXISTS

There are good auto-scrollers for individual sites — but nothing unifies all five reels platforms with proper Picture-in-Picture support. This is the unified package.

▸ HOW TO USE

1. Pin the extension icon to your toolbar.
2. Open any reel on YouTube / TikTok / Instagram / Facebook / X.
3. Watch — when the video ends, the next reel opens automatically.
4. Hover over a video to see the floating PiP button. Click to open. Drag to reposition.
5. Inside the PiP mini-window, use the ⏮ ⏭ buttons to navigate without leaving your current app.

▸ PRIVACY

This extension does not collect, store, transmit, or sell any personal data. It only reads page content on the five whitelisted sites (in your manifest permissions) and only to detect the current video element. There is no analytics SDK, no remote server, no telemetry.

▸ OPEN SOURCE

Full source code: https://github.com/turkbil/reels-cycler
Issues, pull requests and translations are welcome.
```

**Kategori (Category)**
```
Productivity
```

**Dil (Language)**
```
English
```

---

## 3. Grafik Öğeleri (Graphic assets)

| Alan | Dosya |
|---|---|
| **Mağaza simgesi (Store icon)** — 128×128 | `icons/icon-128.png` (zip'in içinden otomatik gelir) |
| **Küçük tanıtım kartı (Small promo tile)** — 440×280 | `store/promo-440x280.png` |
| **Marka tanıtımı (Marquee promo tile)** — 1400×560 | `store/marquee-1400x560.png` |
| **Ekran görüntüsü 1** — 1280×800 | `store/screenshots/01-overview.png` |
| **Ekran görüntüsü 2** — 1280×800 | `store/screenshots/02-pip-floating.png` |
| **Ekran görüntüsü 3** — 1280×800 | `store/screenshots/03-popup.png` |
| **Ekran görüntüsü 4** — 1280×800 | `store/screenshots/04-features.png` |
| **Ekran görüntüsü 5** — 1280×800 | `store/screenshots/05-sites.png` |

> Hepsini sürükleyip ilgili alana bırak.

---

## 4. Gizlilik Uygulamaları (Privacy practices)

### Tek Amaç (Single purpose)
```
Auto-advance short-form video on TikTok, YouTube Shorts, Instagram Reels, Facebook Watch and X. Provides a draggable Picture-in-Picture button so users can keep watching in a floating mini-window while working in other apps.
```

### İzin Gerekçeleri (Permission justifications)

**`tabs` izni**
```
Required to switch to the next reels-site tab when the user clicks "Switch now" in the popup, and to detect which of the five supported sites are currently open.
```

**`scripting` izni**
```
Required to inject the content script that detects video elements and to trigger Picture-in-Picture programmatically when the user clicks our extension's PiP button.
```

**`storage` izni**
```
Required to persist user settings (which sites are in the manual rotation, position of the draggable PiP button, safety timeout duration). All data stays locally on the device.
```

**`alarms` izni**
```
Required to schedule a safety timeout: if the user clicks "Switch now" but the destination tab stalls or has no playable video within the configured time, the extension moves on instead of hanging.
```

**`windows` izni**
```
Required to read which tab is currently active in the focused window, so that "Switch now" can rotate to the correct next site without stealing focus from the user's other windows.
```

### Host İzinleri (Host permissions)
Tek tek değil, hepsi için aynı gerekçe:
```
The five host permissions (youtube.com, tiktok.com, instagram.com, facebook.com, x.com / twitter.com) are required to detect the active video element on those sites and inject the draggable floating Picture-in-Picture button — and only on those sites. The extension performs no action on any other domain.
```

### Veri Kullanım Açıklaması (Data usage disclosure)
- ✅ **Bu uzantı kullanıcı verisi toplamıyor / This extension does not collect or use any user data.** kutucuğunu işaretle.
- Aşağıdaki çoktan-seçmeli kutuların **hepsini boş bırak**:
  - Personally identifiable information → boş
  - Health information → boş
  - Financial / payment information → boş
  - Authentication information → boş
  - Personal communications → boş
  - Location → boş
  - Web history → boş
  - User activity → boş
  - Website content → boş

### Gizlilik Politikası URL (Privacy policy URL)
Gerekli değil (veri toplamıyoruz), boş bırak.
Yine de istersen şu URL'i koyabilirsin:
```
https://github.com/turkbil/reels-cycler/blob/main/README.md#privacy
```

### Sertifikalar (Certifications)
- ☑ "Bu uzantı bildirilen tek amaca uyar / The extension's only purpose is described above."
- ☑ "Veri kullanım açıklamasının doğru olduğunu onaylarım / I certify the data usage disclosure is accurate."
- ☑ "Açıklamada anahtar kelime spamı yok / The description doesn't contain keyword spam."

---

## 5. Dağıtım (Distribution)

### Görünürlük (Visibility)
```
Public — Listed in the Chrome Web Store
```

### Bölgeler (Regions)
```
All regions
```

### Fiyatlandırma (Pricing)
```
Free
```

---

## 6. Türkçe sürümünü ekle (opsiyonel)

Yukarıdaki tüm alanlar İngilizce kaydedildikten sonra:

1. Sayfanın üst kısmında dil dropdown'una tıkla
2. **"Dil ekle"** → **Türkçe**
3. Aşağıdaki Türkçe metinleri kopyala-yapıştır:

**Ad**
```
Reels Cycler — Reels, Shorts ve TikTok için Otomatik Geçiş
```

**Özet**
```
TikTok, YouTube, Instagram, Facebook ve X reels'lerinde otomatik geçiş. Sürüklenebilir mini pencere. Sıfır takip.
```

**Açıklama**
```
Reels Cycler, "sonsuz scroll"u sonsuz otomatik scroll'a çevirir. Bir reels bittiğinde sıradakini kendiliğinden açar — klavyeye, fareye veya trackpad'e dokunmadan.

Beş büyük reels platformunda çalışır:
• YouTube Shorts
• TikTok
• Instagram Reels
• Facebook Watch
• X (Twitter)

Ayrıca her videoya küçük, sürüklenebilir bir Picture-in-Picture (Mini Pencere) butonu ekler. Bir tıkla video küçük bir pencerede pop-up gibi koparılır — istediğin ekrana sürükle, başka uygulamada çalışırken izlemeye devam et.

▸ ÖZELLİKLER

✓ Gerçek otomatik geçiş — sadece video gerçekten bittiğinde tetiklenir. İleri sarsan yanlışlıkla geçiş olmaz.
✓ Sürüklenebilir PiP butonu — hover ile görünür, sürükleyip taşı, konum hatırlanır.
✓ PiP önceki / sonraki — Picture-in-Picture başlık çubuğundaki ⏮ ⏭ butonları, sitenin kendi ayrıcalıklı handler'ı üzerinden gerçek reel geçişi yapar.
✓ PiP transferi — PiP'te ⏭'e bastığında mini pencere yeni reel'e geçer.
✓ Elle siteler arası geçiş — popup'taki "Şimdi geç →" butonuyla açık olan beş tab arasında dolaş. Kapalı siteler otomatik atlanır — hiç ekstra ayar yok.
✓ 10 dil — Türkçe, İngilizce, İspanyolca, Fransızca, Almanca, İtalyanca, Portekizce, Rusça, Arapça, Japonca — Chrome diline göre otomatik.
✓ Fokus çalmaz — otomatik geçiş sadece izlediğin tab'da çalışır. Başka tab/pencereden seni koparmaz.
✓ Sıfır takip, sıfır hesap, sıfır harici çağrı — her şey yerel.
✓ MV3 mimarisi — modern, hızlı service worker.

▸ NEDEN VAR

Tek tek siteler için iyi auto-scroll uzantıları var — ama beş reels platformunu birden + Picture-in-Picture desteğiyle birleştiren yok. Bu birleşik paket.

▸ NASIL KULLANILIR

1. Uzantı simgesini araç çubuğuna sabitle.
2. YouTube / TikTok / Instagram / Facebook / X'te bir reels aç.
3. İzle — video bittiğinde sıradaki reels kendiliğinden açılır.
4. Bir video üzerinde hover et — sürüklenebilir PiP butonu görünür. Tıkla, sürükle.
5. PiP mini penceresinde ⏮ ⏭ butonlarıyla mevcut uygulamandan çıkmadan reels gezin.

▸ GİZLİLİK

Bu uzantı hiçbir kişisel veriyi toplamaz, saklamaz, iletmez veya satmaz. Sadece manifest izinlerindeki beş sitede sayfa içeriğini okur, o da sadece o anki video elementini bulmak için. Analytics SDK yok, harici sunucu yok, telemetri yok.

▸ AÇIK KAYNAK

Tam kaynak kodu: https://github.com/turkbil/reels-cycler
Hata raporları, pull request'ler ve çeviriler bekleniyor.
```

**Kategori**
```
Verimlilik
```

---

## 7. Son adım

- Sağ üstte **"İncelemeye gönder" (Submit for review)** butonuna tıkla.
- 1-5 iş günü içinde Google email gönderir.
- Reddedilirse email'de sebep var, düzeltip tekrar gönderirsin.

---

## Kontrol listesi (göndermeden önce)

- [ ] Paket yüklendi (1.7.7)
- [ ] Ad, özet, açıklama doldu (İngilizce)
- [ ] 1 store icon + 1 promo tile + 1 marquee + en az 1 screenshot yüklendi
- [ ] Single purpose justification doldu
- [ ] 5 permission justification + host permission justification doldu
- [ ] Data usage: "no data collected" kutusu işaretli
- [ ] 3 sertifika onay kutusu işaretli
- [ ] Visibility: Public, Pricing: Free, Regions: All

Hepsi doluysa → Submit.
