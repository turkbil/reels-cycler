const SITE_URLS = {
  YouTube: 'https://www.youtube.com/shorts/',
  TikTok: 'https://www.tiktok.com/foryou',
  Instagram: 'https://www.instagram.com/reels/',
  Facebook: 'https://www.facebook.com/watch',
  X: 'https://x.com/i/topics/899191118923849728'
};

const ALL_SITES = ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'X'];

const DEFAULTS = {
  enabled: true,
  autoPip: true,
  autoOpenTabs: true,
  safetyTimeoutSec: 180,
  sites: ALL_SITES.map(n => ({ name: n, url: SITE_URLS[n] }))
};

const $ = (id) => document.getElementById(id);

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const msg = chrome.i18n.getMessage(key);
    if (msg) {
      if (el.children.length && el.firstElementChild) {
        el.firstElementChild.textContent = msg;
      } else {
        el.textContent = msg;
      }
    }
  });
  document.title = chrome.i18n.getMessage('title') || document.title;
}

async function load() {
  const s = await chrome.storage.sync.get(DEFAULTS);
  $('enabled').checked = !!s.enabled;
  $('autoPip').checked = !!s.autoPip;
  $('autoOpenTabs').checked = !!s.autoOpenTabs;
  $('safetyTimeoutSec').value = s.safetyTimeoutSec;
  const active = new Set((s.sites || []).map(x => x.name));
  document.querySelectorAll('[data-site]').forEach(cb => {
    cb.checked = active.has(cb.dataset.site);
  });
}

async function save() {
  const enabled = $('enabled').checked;
  const autoPip = $('autoPip').checked;
  const autoOpenTabs = $('autoOpenTabs').checked;
  const safetyTimeoutSec = Math.max(60, Number($('safetyTimeoutSec').value) || 180);
  const sites = [];
  document.querySelectorAll('[data-site]').forEach(cb => {
    if (cb.checked) sites.push({ name: cb.dataset.site, url: SITE_URLS[cb.dataset.site] });
  });
  await chrome.storage.sync.set({ enabled, autoPip, autoOpenTabs, safetyTimeoutSec, sites });
  chrome.runtime.sendMessage({ type: 'restart' }, () => flash(chrome.i18n.getMessage('saved')));
}

function flash(msg) {
  $('status').textContent = msg;
  setTimeout(() => { $('status').textContent = ''; }, 1800);
}

applyI18n();
load();

document.addEventListener('change', save);

$('cycleNow').addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'cycleNow' }, () => flash(chrome.i18n.getMessage('jumped')));
});

$('manualPip').addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'manualPip' }, (res) => {
    if (res && res.ok) flash(chrome.i18n.getMessage('pipOpened'));
    else flash(chrome.i18n.getMessage('pipFailed'));
  });
});
