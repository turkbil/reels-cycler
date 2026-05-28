# Chrome Web Store'a yüklemek için her şey hazır

## Ne nerede?

```
chrome-social-cycler/
├── dist/
│   └── reels-cycler-1.7.7.zip      ← BUNU YÜKLE (38 KB)
├── icons/
│   └── icon-128.png                ← Store icon (otomatik zip'in içinde)
└── store/
    ├── promo-440x280.png           ← Küçük tanıtım kartı
    ├── marquee-1400x560.png        ← Büyük tanıtım kartı (marquee)
    ├── hero-1200x600.png           ← README için (GitHub'da görünür)
    ├── screenshots/
    │   ├── 01-overview.png         ← Hangi sitelerde çalışıyor
    │   ├── 02-pip-floating.png     ← PiP mini pencere kullanımı
    │   ├── 03-popup.png            ← Extension popup arayüzü
    │   ├── 04-features.png         ← Özellik özeti
    │   └── 05-sites.png            ← 5 destekli platform
    ├── listing-en.md               ← İngilizce mağaza metni
    ├── listing-tr.md               ← Türkçe mağaza metni
    ├── listings-other-languages.md ← Diğer 8 dil için kısa açıklamalar
    └── SUBMISSION-CHECKLIST.md     ← Adım adım kontrol listesi
```

## Yükleme adımları

### 1. Chrome Web Store Developer Dashboard'a git
https://chrome.google.com/webstore/devconsole

### 2. "Yeni öğe" / "New item" tıkla

### 3. Dosya yükle
- **`dist/reels-cycler-1.7.7.zip`** dosyasını sürükle-bırak

### 4. Bilgileri doldur

| Alan | Değer | Kaynak dosya |
|---|---|---|
| Name | Reels & Shorts Otomatik Geçişi | (zip'in içinden otomatik gelir) |
| Summary (132 char) | `store/listings-other-languages.md`'de her dil için | kopyala-yapıştır |
| Detailed description | `store/listing-tr.md` (Türkçe) veya `listing-en.md` (İngilizce) | kopyala-yapıştır |
| Category | **Productivity** | |
| Language | **Turkish** (varsayılan) — diğer 9 dili "Add language" ile ekle | |

### 5. Görsel yükle
- **Store icon**: `icons/icon-128.png` (zip'in içinden otomatik gelir)
- **Small promo tile**: `store/promo-440x280.png`
- **Marquee promo tile**: `store/marquee-1400x560.png`
- **Screenshots (1–5)**: `store/screenshots/01-overview.png` ... `05-sites.png`

### 6. Privacy & permissions
- **Single purpose**: "Auto-advance short videos on TikTok, YouTube Shorts, Instagram Reels, Facebook Watch and X — with floating Picture-in-Picture."
- **Data usage**: "This extension does not collect or use any user data." (kutucuğu seç)
- **Permission justifications** (her biri için 1 cümle):
  - `tabs` → "to switch between cycle-site tabs when user clicks 'Switch now'"
  - `scripting` → "to inject content script and trigger Picture-in-Picture from the popup button"
  - `storage` → "to persist user settings (selected sites, PiP button position)"
  - `alarms` → "to schedule safety timeout if a cycle tab stalls"
  - `windows` → "to read tab/window state when cycling"
- **Host permissions** (the 5 sites): "to detect the active video element and inject the floating PiP button on those sites only"

### 7. "Submit for review" tıkla

Google 1-5 iş günü içinde inceler. Email gelir.

---

## v1.7.7'de neler oldu

- ❌ **Kafa karıştıran "Site sekmesi yoksa aç" seçeneği KALDIRILDI**
- ✅ Davranış sabit ve basit: "Şimdi geç" basınca, açık sekmelerde sıradakine geçer. Kapalı olanlar atlanır.
- ✅ Popup'ta artık 3 net seçenek var: **Aktif / Mini pencere / En fazla bekleme**
- ✅ Tab focus stealing yok (v1.7.5'ten beri)
- ✅ PiP öksüz kalmıyor (v1.7.5'ten beri)
- ✅ 10 dil locale temizlendi (gereksiz key'ler silindi)

## GitHub repo
https://github.com/turkbil/reels-cycler — public, MIT, Issues+Discussions açık

## Eğer review reddederse
Email ile sebep gelir. Genelde:
- Screenshot eksik → en az 1 tane var bizde, 5 tane bile koyduk
- Geniş permissions → bizim 5 site sıkı, sorun yok
- "Excessive keywords" → açıklamamızda yok

Onaylanınca README'deki "Install" bölümüne mağaza URL'ini ekleriz.
