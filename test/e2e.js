// Runs the published site in a real browser: splash, every view, saving, exports, offline and updating.
//   npm run test:e2e
'use strict';
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { serve } = require('../tools/serve');
require('../tools/build-site');

const site = path.join(__dirname, '../dist-site');
const { version } = require('../package.json');
const ok = (t) => console.log(`ok  ${t}`);

(async () => {
  const server = await serve(site);
  const url = `http://127.0.0.1:${server.address().port}/app/`;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 850 }, acceptDownloads: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(url);
    assert.ok(await page.locator('#splash').isVisible());
    assert.match(await page.locator('#spVer').textContent(), new RegExp(version.replace(/\./g, '\\.')));
    const { beta } = require('../tools/build-renderer');
    assert.equal(/beta/i.test(await page.locator('#spVer').textContent()), beta);
    assert.equal(await page.locator('#hdrVer .betatag').count(), beta ? 1 : 0);
    await page.locator('#splash').click();
    await page.locator('#splash').waitFor({ state: 'detached' });
    ok('splash shows the version, and a click skips it');

    for (const v of ['front', 'a3', 'm3', 'rider', 'plan']) { await page.click(`#viewSeg [data-v="${v}"]`); await page.waitForTimeout(250); }
    assert.ok(await page.locator('#v3msg').isHidden());
    ok('every view opens');

    await page.fill('#plotName', 'E2E plot');
    await page.locator('#plotName').blur();
    await page.click('#saveBtn');
    await page.click('#libBtn');
    assert.equal(await page.locator('#libList .name').first().textContent(), 'E2E plot');
    await page.click('#mClose');
    ok('a plot saves to the library');

    for (const [k, ext] of [['plan-png', 'png'], ['pack', 'pdf'], ['r-docx', 'docx'], ['json', 'json']]) {
      await page.click('#exportBtn');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click(`[data-x="${k}"]`)]);
      assert.ok(dl.suggestedFilename().endsWith(`.${ext}`));
      assert.ok(fs.statSync(await dl.path()).size > 1000);
      if (await page.locator('#mClose').count()) await page.click('#mClose');
    }
    ok('PNG, PDF, Word and plot file exports download');

    await page.evaluate(() => navigator.serviceWorker.ready);
    await ctx.setOffline(true);
    await page.reload();
    assert.equal(await page.inputValue('#plotName'), 'E2E plot');
    await ctx.setOffline(false);
    ok('opens with no internet, with the plot still there');

    await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); });
    await page.reload();
    await page.waitForFunction(async () => { for (const k of await caches.keys()) if ((await (await caches.open(k)).keys()).length >= 5) return true; return false; });
    ok('puts the offline copy back if another app cleared it');

    // Pretend a newer version was published: same page, higher number.
    for (const f of ['index.html', 'sw.js', 'version.json']) {
      const p = path.join(site, 'app', f);
      fs.writeFileSync(p, fs.readFileSync(p, 'utf8').split(f === 'index.html' ? `const VERSION='${version}'` : version).join(f === 'index.html' ? "const VERSION='99.0.0'" : '99.0.0'));
    }
    await page.reload();
    await page.locator('#notice', { hasText: '99.0.0' }).waitFor({ timeout: 15000 });
    await Promise.all([page.waitForEvent('load'), page.locator('#notice .primary').click()]);
    await page.waitForFunction(() => document.querySelector('#spVer')?.textContent.includes('99.0.0'));
    assert.equal(await page.inputValue('#plotName'), 'E2E plot');
    ok('offers a new version, updates to it and keeps the plot');

    assert.deepEqual(errors, []);
    ok('no errors in the page');
  } finally { await browser.close(); server.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
