// Only in the web version (added by tools/build-web.js): offline copy and update check.
(function () {
  'use strict';
  let reg = null;
  window.mspWeb = {
    // The newest version on the site, { version, beta }, or null when offline.
    async check() {
      try {
        const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
        const latest = await r.json();
        if (reg) reg.update().catch(() => {});
        return latest.version ? latest : null;
      } catch { return null; }
    },
    // Reload once the new version has finished downloading (or after 15 s at most).
    async reload() {
      const until = Date.now() + 15000;
      if (reg) await reg.update().catch(() => {});
      while (reg && reg.installing && Date.now() < until) await new Promise((r) => setTimeout(r, 300));
      location.reload();
    },
  };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then((r) => {
      reg = r;
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
    }).catch(() => {});
  }
}());
