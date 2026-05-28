(() => {
  if (window.__reelsCyclerContent) return;
  window.__reelsCyclerContent = true;

  const HOST = location.hostname.replace(/^www\./, '');

  // ============ Site bazlı prev/next gezinme ============
  // YouTube vb. modern reels SPA'leri programmatic .click()'i reject ediyor.
  // Bunun yerine ÖNCE içerik kapsayıcısını scrollBy ile kaydırıyoruz (en güvenilir).
  // Sonra fallback olarak butona tıkla ve klavye tuşu dispatch et.

  const SCROLL_CONTAINERS = {
    'youtube.com': ['#shorts-inner-container', 'ytd-shorts', '[id*=shorts-inner]'],
    'tiktok.com': ['[data-e2e="recommend-list-item-container"]', '#main-content-homepage_hot', 'div[class*="DivVideoFeed"]', 'div[class*="DivBaseContainer"]'],
    'instagram.com': ['main section', 'main', 'div[role="main"]'],
    'facebook.com': ['div[role="main"]', 'div[role="feed"]'],
    'x.com': [],
    'twitter.com': []
  };

  const CLICK_SELECTORS = {
    'youtube.com': {
      next: ['#navigation-button-down button', 'button[aria-label*="Sonraki" i]', 'button[aria-label*="Next" i]'],
      prev: ['#navigation-button-up button', 'button[aria-label*="Önceki" i]', 'button[aria-label*="Previous" i]']
    },
    'tiktok.com': {
      next: ['button[data-e2e="arrow-right"]', 'button[data-e2e="arrow-down"]'],
      prev: ['button[data-e2e="arrow-left"]', 'button[data-e2e="arrow-up"]']
    },
    'instagram.com': { next: [], prev: [] },
    'facebook.com': { next: [], prev: [] },
    'x.com': { next: [], prev: [] },
    'twitter.com': { next: [], prev: [] }
  };

  const KEY_BINDINGS = {
    'youtube.com': { next: 'ArrowDown', prev: 'ArrowUp' },
    'tiktok.com': { next: 'ArrowDown', prev: 'ArrowUp' },
    'instagram.com': { next: 'ArrowDown', prev: 'ArrowUp' },
    'facebook.com': { next: 'ArrowDown', prev: 'ArrowUp' },
    'x.com': { next: 'j', prev: 'k' },
    'twitter.com': { next: 'j', prev: 'k' }
  };

  function getHostKey() {
    for (const host of Object.keys(SCROLL_CONTAINERS)) {
      if (HOST === host || HOST.endsWith('.' + host)) return host;
    }
    return null;
  }

  function scrollContainer(direction) {
    const host = getHostKey();
    if (!host) return false;
    const selectors = SCROLL_CONTAINERS[host];
    const delta = direction === 'next' ? 1 : -1;
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.scrollHeight > el.clientHeight + 50) {
        el.scrollBy({ top: delta * window.innerHeight, behavior: 'smooth' });
        return true;
      }
    }
    // Fallback: window scroll
    if (host !== 'x.com' && host !== 'twitter.com') {
      window.scrollBy({ top: delta * window.innerHeight, behavior: 'smooth' });
      return true;
    }
    return false;
  }

  function clickFirstMatch(selectors) {
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        try {
          el.click();
          return true;
        } catch (e) {}
      }
    }
    return false;
  }

  const KEY_MAP = {
    'ArrowDown': { code: 'ArrowDown', keyCode: 40 },
    'ArrowUp':   { code: 'ArrowUp',   keyCode: 38 },
    'j':         { code: 'KeyJ',      keyCode: 74 },
    'k':         { code: 'KeyK',      keyCode: 75 }
  };

  function dispatchKey(key) {
    const meta = KEY_MAP[key];
    if (!meta) return;
    const opts = {
      key, code: meta.code, keyCode: meta.keyCode, which: meta.keyCode,
      bubbles: true, cancelable: true, composed: true
    };
    try {
      const target = document.activeElement || document.body;
      target.dispatchEvent(new KeyboardEvent('keydown', opts));
      target.dispatchEvent(new KeyboardEvent('keyup', opts));
    } catch (e) {}
  }

  function nav(direction) {
    const host = getHostKey();
    if (!host) return;

    // 1) Scroll yaklaşımı (en güvenilir, programmatic kabul ediliyor)
    if (scrollContainer(direction)) return;

    // 2) Sitenin kendi prev/next butonu varsa
    const sels = CLICK_SELECTORS[host]?.[direction] || [];
    if (clickFirstMatch(sels)) return;

    // 3) Son çare: klavye tuşu (X için tek seçenek)
    const keyName = KEY_BINDINGS[host]?.[direction];
    if (keyName) dispatchKey(keyName);
  }

  function navNext() { nav('next'); }
  function navPrev() { nav('prev'); }

  // ============ MediaSession PiP butonları ============
  // MAIN world'deki inject.js navigator.mediaSession'a kurulum yapıyor.
  // Aksiyonları window.postMessage ile bize iletiyor.
  window.addEventListener('message', (e) => {
    if (e.source !== window) return;
    const data = e.data;
    if (!data || data.__reelsCycler !== true) return;
    if (data.action === 'next') navNext();
    else if (data.action === 'prev') navPrev();
  });

  function setupMediaSession() {}

  // ============ Video sonu / loop algılama ============
  const attached = new WeakSet();
  let cooldownUntil = 0;

  function notifyEnded(reason) {
    const now = Date.now();
    if (now < cooldownUntil) return;
    cooldownUntil = now + 3000;
    try {
      chrome.runtime.sendMessage({ type: 'videoEnded', reason, host: HOST });
    } catch (e) {}
  }

  function attachEndDetection(v) {
    if (attached.has(v)) return;
    attached.add(v);
    let lastTime = 0;

    v.addEventListener('ended', () => notifyEnded('ended'));
    v.addEventListener('play', () => setupMediaSession());

    v.addEventListener('timeupdate', () => {
      if (v.duration > 0.5) {
        if (lastTime > v.duration - 0.6 && v.currentTime < 0.4) {
          notifyEnded('loop');
        }
      }
      lastTime = v.currentTime;
    });
  }

  // ============ Sürüklenebilir hover PiP butonu ============
  const BTN_ID = '__reels_cycler_pip_btn__';
  let currentVideo = null;
  let hideTimer = null;
  let storedPos = null;
  let drag = null;

  const PIP_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="12" width="8" height="6" rx="1" fill="currentColor"/></svg>`;

  try {
    chrome.storage?.local?.get(['btnPos'], (res) => {
      if (res && res.btnPos) storedPos = res.btnPos;
    });
  } catch (e) {}

  function savePos(pos) {
    storedPos = pos;
    try { chrome.storage?.local?.set({ btnPos: pos }); } catch (e) {}
  }

  function triggerPip() {
    if (!currentVideo) return;
    setupMediaSession();
    try {
      currentVideo.play().catch(() => {});
      if (document.pictureInPictureEnabled) {
        if (document.pictureInPictureElement === currentVideo) {
          document.exitPictureInPicture().catch(() => {});
        } else {
          currentVideo.requestPictureInPicture().catch(err => {
            console.warn('[ReelsCycler] PiP hatası:', err?.message || err);
          });
        }
      }
    } catch (e) {}
  }

  function ensureBtn() {
    let btn = document.getElementById(BTN_ID);
    if (btn) return btn;
    btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.setAttribute('aria-label', 'Picture-in-Picture');
    btn.title = 'Tıkla: PiP / Basılı tut + sürükle: taşı';
    btn.innerHTML = PIP_ICON;
    btn.style.cssText = `
      position: fixed;
      width: 40px;
      height: 40px;
      background: rgba(0,0,0,0.65);
      border: 1px solid rgba(255,255,255,0.18);
      border-radius: 10px;
      color: white;
      cursor: grab;
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 2147483647;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      transition: background 0.15s ease, transform 0.1s ease;
      padding: 0;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    `;

    btn.addEventListener('mouseenter', () => {
      if (drag) return;
      clearTimeout(hideTimer);
      btn.style.background = 'rgba(10,132,255,0.85)';
    });
    btn.addEventListener('mouseleave', () => {
      if (drag) return;
      btn.style.background = 'rgba(0,0,0,0.65)';
      scheduleHide(500);
    });

    btn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const r = btn.getBoundingClientRect();
      drag = {
        offsetX: e.clientX - r.left,
        offsetY: e.clientY - r.top,
        startX: e.clientX,
        startY: e.clientY,
        moved: false
      };
      btn.style.cursor = 'grabbing';
      btn.style.transform = 'scale(1.05)';
      clearTimeout(hideTimer);
    });

    document.addEventListener('mousemove', (e) => {
      if (!drag) return;
      const dx = Math.abs(e.clientX - drag.startX);
      const dy = Math.abs(e.clientY - drag.startY);
      if (!drag.moved && (dx > 4 || dy > 4)) drag.moved = true;
      if (drag.moved) {
        const b = document.getElementById(BTN_ID);
        if (!b) return;
        const newLeft = Math.max(4, Math.min(window.innerWidth - 44, e.clientX - drag.offsetX));
        const newTop = Math.max(4, Math.min(window.innerHeight - 44, e.clientY - drag.offsetY));
        b.style.left = newLeft + 'px';
        b.style.top = newTop + 'px';
      }
    }, true);

    document.addEventListener('mouseup', (e) => {
      if (!drag) return;
      const wasDrag = drag.moved;
      drag = null;
      const b = document.getElementById(BTN_ID);
      if (b) {
        b.style.cursor = 'grab';
        b.style.transform = 'scale(1)';
      }
      if (wasDrag && b) {
        const r = b.getBoundingClientRect();
        savePos({ left: r.left, top: r.top });
      } else if (b) {
        triggerPip();
      }
    }, true);

    document.body.appendChild(btn);
    return btn;
  }

  function showOver(v) {
    if (!v || !v.isConnected || drag) return;
    const r = v.getBoundingClientRect();
    if (r.width < 120 || r.height < 100) return;
    if (r.bottom < 0 || r.top > window.innerHeight) return;

    currentVideo = v;
    const btn = ensureBtn();

    if (storedPos) {
      const left = Math.max(4, Math.min(window.innerWidth - 44, storedPos.left));
      const top = Math.max(4, Math.min(window.innerHeight - 44, storedPos.top));
      btn.style.left = left + 'px';
      btn.style.top = top + 'px';
    } else {
      const top = Math.max(10, r.top + 10);
      const left = Math.max(10, r.right - 50);
      btn.style.left = left + 'px';
      btn.style.top = top + 'px';
    }
    btn.style.display = 'flex';
    clearTimeout(hideTimer);
  }

  function scheduleHide(delay = 800) {
    if (drag) return;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (drag) return;
      const btn = document.getElementById(BTN_ID);
      if (btn) btn.style.display = 'none';
    }, delay);
  }

  const hoverAttached = new WeakSet();

  function attachHover(v) {
    if (hoverAttached.has(v)) return;
    hoverAttached.add(v);

    v.addEventListener('mouseenter', () => showOver(v));
    v.addEventListener('mousemove', () => showOver(v));
    v.addEventListener('mouseleave', () => scheduleHide());

    const parent = v.parentElement;
    if (parent) {
      parent.addEventListener('mouseenter', () => showOver(v));
      parent.addEventListener('mouseleave', () => scheduleHide());
    }
  }

  // ============ Tarama ============
  function scanVideos() {
    document.querySelectorAll('video').forEach(v => {
      attachEndDetection(v);
      attachHover(v);
    });
  }

  scanVideos();
  setupMediaSession();
  setInterval(scanVideos, 1500);

  try {
    new MutationObserver(() => scanVideos()).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  } catch (e) {}

  let repositionTimer = null;
  function scheduleReposition() {
    clearTimeout(repositionTimer);
    repositionTimer = setTimeout(() => {
      const btn = document.getElementById(BTN_ID);
      if (btn && btn.style.display !== 'none' && currentVideo && !drag) {
        showOver(currentVideo);
      }
    }, 60);
  }
  window.addEventListener('scroll', scheduleReposition, true);
  window.addEventListener('resize', scheduleReposition);

  try {
    chrome.storage?.onChanged?.addListener?.((changes, area) => {
      if (area === 'local' && changes.btnPos) {
        storedPos = changes.btnPos.newValue;
      }
    });
  } catch (e) {}
})();
