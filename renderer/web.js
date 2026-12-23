// Only in the web version (added by tools/build-web.js): offline copy, update check and installing.
(function () {
  'use strict';
  // MSP's bug inbox: the same Google Apps Script web app as StageQ's, which saves reports to MSP's own Google Sheet.
  // The token isn't a secret (this page is public). It only keeps casual junk out; the script limits how many arrive.
  const REPORT_URL = 'https://script.google.com/macros/s/AKfycbzor9-WgOEEjC-7DRojAwTp_MGJIvQKYsGpv6Yoe3gUja5PuNMi6WNUqBrEjmHjRCaxAg/exec';
  const REPORT_TOKEN = 'sm-7be1f0c2d94a4c31a6e85f20';
  let reg = null;
  let ask = null; // the browser's own install question, once it offers one (Chrome, Edge and others)
  let changed = () => {};
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; changed('offered'); });
  window.addEventListener('appinstalled', () => { ask = null; changed('installed'); });
  // An installed app asks the browser not to clear its plots when the disk gets full.
  if (installed && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  window.mspWeb = {
    installed, // running as an installed app, not in a browser tab
    onInstall(fn) { changed = fn; if (ask) fn('offered'); },
    canInstall: () => !!ask,
    // Shows the browser's install question. It can only be used once, then the browser offers a new one.
    async install() {
      const e = ask; ask = null;
      if (!e) return false;
      e.prompt();
      return (await e.userChoice).outcome === 'accepted';
    },
    // The newest version on the site, { version, beta }, or null when offline.
    async check() {
      try {
        const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
        const latest = await r.json();
        if (reg) reg.update().catch(() => {});
        return latest.version ? latest : null;
      } catch { return null; }
    },
    // Sends a bug report. { ok: true }, { ok: false, said } when the inbox turned it down, or { ok: false, offline } when no answer came.
    async sendReport(r) {
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000);
      try {
        const a = await fetch(REPORT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kind: 'stagem', token: REPORT_TOKEN, ...r }), credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal });
        const j = await a.json();
        return j.ok === true ? { ok: true } : { ok: false, said: String(j.message || 'not accepted').slice(0, 100) };
      } catch { return { ok: false, offline: !navigator.onLine }; } finally { clearTimeout(t); }
    },
    // Reload once the new version has finished downloading. False, and no reload, if that takes over a minute.
    async reload() {
      const until = Date.now() + 60000;
      if (reg) await reg.update().catch(() => {});
      while (reg && reg.installing && Date.now() < until) await new Promise((r) => setTimeout(r, 300));
      if (reg && reg.installing) return false;
      location.reload();
      return true;
    },
  };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then((r) => {
      reg = r;
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
    }).catch(() => {});
  }
}());
