// Biner (biner.space) — Real Screenshot Showcase + Direct GitHub Releases Download

const RELEASES_API = 'https://api.github.com/repos/Akar1881/Biner-Releases/releases';
const WAITING_TEXT = 'وەشانی نوێ لە ڕێگایە، تکایە چاوەڕێ بکە...';

// 1. Screenshot Showcase (click + touch swipe + auto-rotate)
(function initShowcase() {
  const imgs = Array.from(document.querySelectorAll('.showcase-img'));
  const tabs = Array.from(document.querySelectorAll('.showcase-tab'));
  const stage = document.getElementById('showcase-stage');
  if (!imgs.length || !tabs.length) return;

  let current = 0;
  let timer = null;

  function show(index) {
    current = (index + imgs.length) % imgs.length;
    imgs.forEach((img, i) => img.classList.toggle('active', i === current));
    tabs.forEach((tab, i) => {
      tab.classList.toggle('active', i === current);
      tab.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  }

  function resetTimer() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => show(current + 1), 4500);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      show(Number(tab.dataset.index || 0));
      resetTimer();
    });
  });

  // Touch swipe support for mobile & tablet
  if (stage) {
    let startX = 0;
    stage.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) {
        show(dx > 0 ? current - 1 : current + 1);
        resetTimer();
      }
    }, { passive: true });
  }

  resetTimer();
})();

// 2. Dynamic year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// 3. Direct Download from Akar1881/Biner-Releases (or "New version is on its way" if missing)
function setDirectDownload(el, url) {
  if (!el) return;
  el.href = url;
  el.removeAttribute('target');
  el.removeAttribute('download');
  el.classList.remove('btn-waiting');
}

function setWaitingState(el) {
  if (!el) return;
  el.removeAttribute('href');
  el.removeAttribute('download');
  el.classList.add('btn-waiting');
  el.textContent = WAITING_TEXT;
}

async function loadLatestRelease() {
  const androidBtn = document.getElementById('dl-android');
  const windowsBtn = document.getElementById('dl-windows');
  const heroBtn = document.getElementById('hero-primary-dl');
  const heroLabel = document.getElementById('hero-dl-label');
  const badge = document.getElementById('live-version-badge');

  try {
    const res = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) {
      setWaitingState(androidBtn);
      setWaitingState(windowsBtn);
      if (badge) badge.textContent = WAITING_TEXT;
      return;
    }

    const releases = await res.json();
    if (!Array.isArray(releases) || releases.length === 0) {
      setWaitingState(androidBtn);
      setWaitingState(windowsBtn);
      if (badge) badge.textContent = WAITING_TEXT;
      return;
    }

    // Sum total downloads per platform across all releases
    let androidDownloads = 0;
    let windowsDownloads = 0;
    for (const rel of releases) {
      const relAssets = Array.isArray(rel.assets) ? rel.assets : [];
      for (const a of relAssets) {
        const name = (a.name || '').toLowerCase();
        const count = Number(a.download_count || 0);
        if (name.endsWith('.apk')) androidDownloads += count;
        if (name.endsWith('.exe') || name.endsWith('.zip')) windowsDownloads += count;
      }
    }

    const androidCountEl = document.getElementById('dl-count-android');
    const windowsCountEl = document.getElementById('dl-count-windows');
    if (androidCountEl) {
      androidCountEl.textContent = `📥 ${androidDownloads.toLocaleString()} داگرتن`;
    }
    if (windowsCountEl) {
      windowsCountEl.textContent = `📥 ${windowsDownloads.toLocaleString()} داگرتن`;
    }

    const latest = releases.find((r) => r.tag_name === 'beta-test') || releases[0];
    const assets = Array.isArray(latest.assets) ? latest.assets : [];

    const apk = assets.find((a) => /\.apk$/i.test(a.name || ''));
    const exe = assets.find((a) => /setup\.exe$/i.test(a.name || '')) ||
                assets.find((a) => /\.exe$/i.test(a.name || ''));

    if (apk) {
      setDirectDownload(androidBtn, apk.browser_download_url, apk.name);
    } else {
      setWaitingState(androidBtn);
    }

    if (exe) {
      setDirectDownload(windowsBtn, exe.browser_download_url, exe.name);
    } else {
      setWaitingState(windowsBtn);
    }

    if (badge) {
      if (apk || exe) {
        badge.textContent = `نوێترین وەشان: ${latest.tag_name || 'beta'} • داگرتنی ڕاستەوخۆ`;
      } else {
        badge.textContent = WAITING_TEXT;
      }
    }

    // Auto-detect OS for Hero primary CTA
    const ua = navigator.userAgent || '';
    if (/Android/i.test(ua) && heroBtn && heroLabel) {
      if (apk) {
        setDirectDownload(heroBtn, apk.browser_download_url, apk.name);
        heroLabel.textContent = 'داگرتنی ڕاستەوخۆ بۆ ئەندرۆید (APK)';
      } else {
        heroBtn.classList.add('btn-waiting');
        heroBtn.removeAttribute('href');
        heroLabel.textContent = WAITING_TEXT;
      }
    } else if (/Windows/i.test(ua) && heroBtn && heroLabel) {
      if (exe) {
        setDirectDownload(heroBtn, exe.browser_download_url, exe.name);
        heroLabel.textContent = 'داگرتنی ڕاستەوخۆ بۆ ویندۆز (Setup.exe)';
      } else {
        heroBtn.classList.add('btn-waiting');
        heroBtn.removeAttribute('href');
        heroLabel.textContent = WAITING_TEXT;
      }
    }
  } catch (_) {
    setWaitingState(androidBtn);
    setWaitingState(windowsBtn);
  }
}

loadLatestRelease();
