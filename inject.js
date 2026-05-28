(() => {
  if (window.__reelsCyclerMain) return;
  window.__reelsCyclerMain = true;

  const HOST = location.hostname.replace(/^www\./, '');

  // ============ Site-bazlı reel listesi ve navigation ============
  // YouTube ve TikTok için açık kaynaklı çalışan extension'lardan alındı:
  //   - Tyson3101/Auto-Youtube-Shorts-Scroller (YouTube)
  //   - Tyson3101/Auto-TikTok-Scroller (TikTok)
  // Kritik: `container.scrollBy` çalışmıyor (YouTube snap reddediyor).
  // Çalışan yöntem: kardeş short/reel elementini `scrollIntoView` etmek.

  const SITE_CONFIG = {
    'youtube.com': {
      listSelectors: ['.reel-video-in-sequence-new', '.reel-video-in-sequence'],
      findCurrent: (list) => {
        // YouTube 2026 DOM: `is-active` artık yok. Oynayan video içeren item current.
        const arr = Array.from(list);
        return arr.find(s => {
          const v = s.querySelector('video');
          return v && !v.paused && v.readyState >= 2;
        }) ||
        // Fallback: görünür alandaki ilk gerçek video'lu item
        arr.find(s => {
          const v = s.querySelector('video');
          if (!v) return false;
          const r = s.getBoundingClientRect();
          return r.top >= -200 && r.top < window.innerHeight - 200 && r.height > 200;
        }) ||
        // Eski API uyumluluğu
        arr.find(s => s.hasAttribute('is-active') || s.querySelector('[is-active]'));
      }
    },
    'tiktok.com': {
      listSelectors: ['[data-e2e="recommend-list-item-container"]'],
      findCurrent: (list) => Array.from(list).find(s => {
        const v = s.querySelector('video');
        return v && !v.paused && v.readyState >= 2;
      })
    },
    'instagram.com': {
      listSelectors: ['main div[role="presentation"]', 'main section > div > div'],
      findCurrent: (list) => Array.from(list).find(s => {
        const v = s.querySelector('video');
        if (!v) return false;
        const r = v.getBoundingClientRect();
        return r.top >= -50 && r.top < window.innerHeight - 100 && r.width > 100;
      })
    },
    'facebook.com': {
      listSelectors: ['div[role="main"] [data-pagelet*="Reel"]', 'div[role="feed"] > div'],
      findCurrent: (list) => Array.from(list).find(s => {
        const v = s.querySelector('video');
        if (!v) return false;
        const r = v.getBoundingClientRect();
        return r.top >= -50 && r.top < window.innerHeight - 100;
      })
    }
  };

  function hostKey() {
    for (const h of Object.keys(SITE_CONFIG)) {
      if (HOST === h || HOST.endsWith('.' + h)) return h;
    }
    return null;
  }

  function scrollToSibling(direction) {
    const h = hostKey();
    if (!h) return false;
    const cfg = SITE_CONFIG[h];
    let list = [];
    for (const sel of cfg.listSelectors) {
      const found = document.querySelectorAll(sel);
      if (found.length > 0) { list = Array.from(found); break; }
    }
    if (!list.length) return false;
    const current = cfg.findCurrent(list);
    if (!current) return false;
    const idx = list.indexOf(current);
    const target = list[idx + direction];
    if (!target) return false;
    target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    return true;
  }

  // X (Twitter) için klavye fallback
  function dispatchKeyForX(key) {
    const map = { j: 74, k: 75 };
    const code = key === 'j' ? 'KeyJ' : 'KeyK';
    const opts = { key, code, keyCode: map[key], which: map[key], bubbles: true, cancelable: true, composed: true };
    const t = document.activeElement || document.body;
    t.dispatchEvent(new KeyboardEvent('keydown', opts));
    t.dispatchEvent(new KeyboardEvent('keyup', opts));
  }

  function nav(direction) {
    const delta = direction === 'next' ? 1 : -1;
    const h = hostKey();
    if (h === 'x.com' || h === 'twitter.com') {
      dispatchKeyForX(direction === 'next' ? 'j' : 'k');
      return;
    }
    scrollToSibling(delta);
  }

  // Dışarıya açık API
  window.__reelsCyclerNav = nav;

  // ============ Auto-Next: video bittiğinde otomatik sonraki reel ============
  // İki yöntemi paralel kullanıyoruz (panthebig + Tyson3101 pattern'lerinin birleşimi):
  //  1. `ended` event listener (video tamamen bittiğinde)
  //  2. Polling: her 150ms'de duration - currentTime < 0.25 kontrolü (ended'den önce trigger)
  // İkisi de aynı triggered set ile, video başına bir kez çalışır.
  const __triggered = new WeakSet();

  async function autoAdvance(v) {
    // Sitenin kendi autoplay-next'i devreye girecek (loop attr kaldırıldı).
    // Bizim tek işimiz: bu video PiP'teyse onu temiz kapatmak.
    // requestPictureInPicture'ı yeniden çağırmıyoruz — user activation
    // olmadan zaten reddediliyor, ekstra PiP transferi başarısız oluyor.
    if (document.pictureInPictureElement === v) {
      try { await document.exitPictureInPicture(); } catch (e) {}
    }
  }

  const __endedAttached = new WeakSet();
  function attachEndedListener(v) {
    if (__endedAttached.has(v)) return;
    __endedAttached.add(v);
    // YouTube'un autoplay-next mantığını engellemiyoruz (sadece loop'u kaldırmıştık).
    // YouTube zaten loop attr yokken otomatik next short açar.
    // Bizim listener PiP transferi ve diğer siteler (Insta/FB) için yedek scroll yapar.
    v.addEventListener('ended', () => autoAdvance(v));
  }

  // KRITIK: YouTube Shorts videolarda `loop` attribute var, bu yüzden
  // `ended` event'i hiç fire etmiyor. CPT-Dawn pattern'ine göre kaldırıyoruz.
  function disableLoop(v) {
    try {
      if (v.loop || v.hasAttribute('loop')) {
        v.loop = false;
        v.removeAttribute('loop');
      }
    } catch (e) {}
  }

  function scanAndAttach() {
    document.querySelectorAll('video').forEach(v => {
      disableLoop(v);
      attachEndedListener(v);
    });
  }

  scanAndAttach();
  setInterval(scanAndAttach, 1500);
  try {
    new MutationObserver(scanAndAttach).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  // KULLANICI GERİBİLDİRİMİ: Polling-based "duration yaklaşıyor" tetiklemesi
  // YANLIŞ — kullanıcı video'yu ileri sarsa otomatik geçiş yapıyordu.
  // Şimdi SADECE 'ended' event'i kullanıyoruz (gerçek video sonu).
  // Polling sadece loop attribute'u kaldırmak için (YouTube tekrar ekliyor).
  setInterval(() => {
    document.querySelectorAll('video').forEach(disableLoop);
  }, 250);

  // ============ MediaSession (PiP butonları) ============
  if (!('mediaSession' in navigator)) return;

  const _origSet = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
  const siteHandlers = { nexttrack: null, previoustrack: null };

  function wrap(action) {
    return async () => {
      // PiP butonu kullanıcı tıklaması — user activation VAR.
      // Bu sayede PiP'i yeni videoya transfer edebiliriz.
      const oldPipVideo = document.pictureInPictureElement;

      const site = siteHandlers[action];
      if (site) {
        try { site(); } catch (e) { nav(action === 'nexttrack' ? 'next' : 'prev'); }
      } else {
        nav(action === 'nexttrack' ? 'next' : 'prev');
      }

      // PiP transferi: eski videodan yeni oynayan videoya
      if (oldPipVideo) {
        await new Promise(r => setTimeout(r, 900));
        const newV = Array.from(document.querySelectorAll('video'))
          .find(x => x !== oldPipVideo && !x.paused && x.readyState >= 2);
        if (newV && document.pictureInPictureElement !== newV) {
          try {
            if (document.pictureInPictureElement) await document.exitPictureInPicture();
            await newV.requestPictureInPicture();
          } catch (e) {
            console.warn('[ReelsCycler] PiP transfer failed:', e?.message);
          }
        }
      }
    };
  }

  function installWrappers() {
    try {
      _origSet('nexttrack', wrap('nexttrack'));
      _origSet('previoustrack', wrap('previoustrack'));
    } catch (e) {}
  }

  try {
    Object.defineProperty(navigator.mediaSession, 'setActionHandler', {
      configurable: true,
      writable: true,
      value: function (action, handler) {
        if (action === 'nexttrack' || action === 'previoustrack') {
          siteHandlers[action] = handler;
          installWrappers();
          return;
        }
        return _origSet(action, handler);
      }
    });
  } catch (e) {}

  function ensureMetadata() {
    try {
      const m = navigator.mediaSession.metadata;
      if (!m || !m.title) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: (document.title || 'Reels').slice(0, 80),
          artist: HOST
        });
      }
    } catch (e) {}
  }

  installWrappers();
  ensureMetadata();
  setInterval(() => {
    installWrappers();
    ensureMetadata();
  }, 2000);
  document.addEventListener('play', () => {
    installWrappers();
    ensureMetadata();
  }, true);
})();
