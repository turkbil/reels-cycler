const SITE_URLS = {
  YouTube: 'https://www.youtube.com/shorts/',
  TikTok: 'https://www.tiktok.com/foryou',
  Instagram: 'https://www.instagram.com/reels/',
  Facebook: 'https://www.facebook.com/watch',
  X: 'https://x.com/i/topics/899191118923849728'
};

const SITE_HOSTS = {
  YouTube: ['youtube.com'],
  TikTok: ['tiktok.com'],
  Instagram: ['instagram.com'],
  Facebook: ['facebook.com'],
  X: ['x.com', 'twitter.com']
};

const ALL_SITES = ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'X'].map(n => ({
  name: n,
  url: SITE_URLS[n]
}));

const DEFAULTS = {
  enabled: true,
  autoPip: true,
  // autoOpenTabs kaldırıldı (kafa karıştırıcıydı).
  // Davranış sabit: "Şimdi geç" basıldığında, açık olmayan siteler atlanır.
  safetyTimeoutSec: 180,
  sites: ALL_SITES,
  currentIndex: 0
};

let activeTabId = null;
let lastCycleAt = 0;
const CYCLE_DEBOUNCE_MS = 4000;

async function getSettings() {
  return await chrome.storage.sync.get(DEFAULTS);
}

function hostMatchesSite(host, siteName) {
  const hosts = SITE_HOSTS[siteName] || [];
  const cleanHost = host.replace(/^www\./, '');
  return hosts.some(h => cleanHost === h || cleanHost.endsWith('.' + h));
}

async function findTabForSite(siteName) {
  const hosts = SITE_HOSTS[siteName] || [];
  for (const h of hosts) {
    const tabs = await chrome.tabs.query({ url: [`*://*.${h}/*`, `*://${h}/*`] });
    if (tabs.length) return tabs[0];
  }
  return null;
}

async function ensureTabForSite(site, autoOpen) {
  const tab = await findTabForSite(site.name);
  if (tab) return tab;
  if (!autoOpen) return null;
  return await chrome.tabs.create({ url: site.url, active: false });
}

async function getCurrentSiteIndex(sites) {
  const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!activeTab || !activeTab.url) return -1;
  try {
    const host = new URL(activeTab.url).hostname;
    for (let i = 0; i < sites.length; i++) {
      if (hostMatchesSite(host, sites[i].name)) return i;
    }
  } catch {}
  return -1;
}

function playAndPip() {
  const findVideo = () => {
    const vids = Array.from(document.querySelectorAll('video'));
    if (!vids.length) return null;
    const playing = vids.filter(v => !v.paused && v.readyState >= 2);
    if (playing.length) {
      playing.sort((a, b) => (b.offsetWidth * b.offsetHeight) - (a.offsetWidth * a.offsetHeight));
      return playing[0];
    }
    const visible = vids.filter(v => v.offsetWidth > 50 && v.offsetHeight > 50);
    const pool = visible.length ? visible : vids;
    pool.sort((a, b) => (b.offsetWidth * b.offsetHeight) - (a.offsetWidth * a.offsetHeight));
    return pool[0];
  };

  const tryPip = async (v) => {
    try {
      await v.play().catch(async () => {
        v.muted = true;
        await v.play().catch(() => {});
      });
    } catch (e) {}
    if (document.pictureInPictureEnabled && document.pictureInPictureElement !== v) {
      try {
        await v.requestPictureInPicture();
        return true;
      } catch (e) {
        return false;
      }
    }
    return true;
  };

  const v = findVideo();
  if (v) {
    tryPip(v);
    return;
  }
  let attempts = 0;
  const iv = setInterval(() => {
    attempts++;
    const found = findVideo();
    if (found) { clearInterval(iv); tryPip(found); }
    else if (attempts > 40) { clearInterval(iv); }
  }, 500);
}

async function executePip(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      world: 'MAIN',
      func: playAndPip
    });
    return true;
  } catch (e) {
    return false;
  }
}

async function focusTab(tab) {
  try {
    // Chrome penceresini öne çıkarmıyoruz — sadece sekmeyi kendi penceresinde aktif yap
    // Böylece arka planda kalır, kullanıcının uygulamasından çıkmaz
    await chrome.tabs.update(tab.id, { active: true });
    return true;
  } catch (e) {
    console.warn('[ReelsCycler] sekme aktivasyon hatası:', e?.message);
    return false;
  }
}

async function cycleNext(reason = 'manual') {
  const now = Date.now();
  if (now - lastCycleAt < CYCLE_DEBOUNCE_MS) return;
  lastCycleAt = now;

  const s = await getSettings();
  if (!s.enabled || !s.sites.length) return;

  const currentIdx = await getCurrentSiteIndex(s.sites);
  const baseIdx = currentIdx >= 0 ? currentIdx : -1;

  let foundTab = null;
  let foundIdx = -1;
  for (let i = 1; i <= s.sites.length; i++) {
    const idx = (baseIdx + i) % s.sites.length;
    const tab = await ensureTabForSite(s.sites[idx], false);
    if (tab) { foundTab = tab; foundIdx = idx; break; }
  }

  if (!foundTab) {
    console.log('[ReelsCycler] açık olan başka cycle sekmesi yok — bekleniyor');
    return;
  }

  await focusTab(foundTab);
  activeTabId = foundTab.id;
  await chrome.storage.sync.set({ currentIndex: (foundIdx + 1) % s.sites.length });
  await scheduleSafety();
  console.log(`[ReelsCycler] geçildi → ${s.sites[foundIdx].name} (${reason})`);
}

async function manualPip() {
  const s = await getSettings();
  let tab = null;
  const currentIdx = await getCurrentSiteIndex(s.sites);
  if (currentIdx >= 0) {
    const [active] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    tab = active;
  } else if (activeTabId) {
    try { tab = await chrome.tabs.get(activeTabId); } catch {}
  }
  if (!tab) return { ok: false };
  const ok = await executePip(tab.id);
  return { ok };
}

async function scheduleSafety() {
  await chrome.alarms.clear('safety');
  const s = await getSettings();
  if (!s.enabled) return;
  const sec = Math.max(60, Number(s.safetyTimeoutSec) || 180);
  chrome.alarms.create('safety', { delayInMinutes: sec / 60 });
}

chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name === 'safety') {
    console.log('[ReelsCycler] güvenlik zaman aşımı — zorla geçiyorum');
    await cycleNext('safety-timeout');
  }
});

chrome.runtime.onInstalled.addListener(async () => {
  const cur = await chrome.storage.sync.get(DEFAULTS);
  await chrome.storage.sync.set(cur);
  await chrome.alarms.clearAll();
  console.log('[ReelsCycler] kuruldu/yenilendi — sekme açılmadı, bekleniyor');
});

chrome.runtime.onStartup.addListener(async () => {
  await chrome.alarms.clearAll();
});

chrome.storage.onChanged.addListener(async (changes, area) => {
  if (area !== 'sync') return;
  if (changes.enabled && changes.enabled.newValue === false) {
    await chrome.alarms.clearAll();
  }
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    const s = await getSettings();
    if (!s.enabled || !s.autoPip) return;
    const [active] = await chrome.tabs.query({ active: true });
    if (active && active.url) {
      const host = (() => { try { return new URL(active.url).hostname; } catch { return ''; } })();
      const isSite = (s.sites || []).some(site => hostMatchesSite(host, site.name));
      if (isSite) {
        executePip(active.id);
      }
    }
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // videoEnded artık siteler-arası cycle TETİKLEMİYOR.
  // Sebep: kullanıcı başka tab/pencerede çalışırken cycle çalışırsa
  // tab focus'unu çalıyordu (çok rahatsız edici).
  // Siteler arası cycle artık SADECE manuel "Şimdi geç" butonuyla.
  if (msg?.type === 'videoEnded') {
    sendResponse({ ok: true, ignored: true });
    return;
  }
  if (msg?.type === 'cycleNow') {
    cycleNext('manual').then(() => sendResponse({ ok: true }));
    return true;
  }
  if (msg?.type === 'manualPip') {
    manualPip().then(res => sendResponse(res));
    return true;
  }
  if (msg?.type === 'restart') {
    sendResponse({ ok: true });
    return true;
  }
});
