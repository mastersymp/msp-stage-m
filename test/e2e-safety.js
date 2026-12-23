// Checks in a real browser that plots are not lost: full storage, a damaged library, damaged files and several tabs.
//   npm run test:e2e
'use strict';
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { serve } = require('../tools/serve');
require('../tools/build-site');

const ok = (t) => console.log(`ok  ${t}`);
const LIB = 'stageplotter.lib.v1', DRAFT = 'stageplotter.draft.v1';

(async () => {
  const server = await serve(path.join(__dirname, '../dist-site'));
  const url = `http://127.0.0.1:${server.address().port}/app/`;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // Each check gets a browser with nothing stored.
  const fresh = async (fn) => {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 850 }, acceptDownloads: true, serviceWorkers: 'block' });
    const errors = [];
    const open = async () => {
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(url);
      await page.waitForFunction(() => document.querySelector('#svg').childElementCount > 3);
      if (await page.locator('#splash').count()) await page.locator('#splash').click({ timeout: 1000 }).catch(() => {});
      await page.locator('#splash').waitFor({ state: 'detached' });
      return page;
    };
    try { await fn(await open(), open); assert.deepEqual(errors, []); } finally { await ctx.close(); }
  };
  const rename = async (page, name) => { await page.fill('#plotName', name); await page.locator('#plotName').blur(); };
  const names = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '[]').map((p) => p.name), LIB);
  const load = async (page, data) => page.setInputFiles('#importFile', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)) });
  const current = async (page) => { await rename(page, `Base ${Date.now()}`); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), DRAFT); };
  const drawn = (page) => page.evaluate(() => document.querySelector('#svg').childElementCount > 3);

  try {
    await fresh(async (page) => {
      await rename(page, 'First');
      await page.click('#saveBtn');
      await page.evaluate((k) => localStorage.removeItem(k), DRAFT); // StageM would make room with this copy
      await page.evaluate(() => { for (const n of [100000, 1000, 50]) { const s = 'x'.repeat(n); let i = 0; try { for (;;) localStorage.setItem(`fill${n}-${i++}`, s); } catch { /* full */ } } });
      await rename(page, 'Second, with quite a long name so that it needs more room than the first one did '.repeat(3));
      await page.click('#saveBtn');
      assert.equal(await page.locator('#mTitle').textContent(), 'Not saved');
      assert.deepEqual(await names(page), ['First']);
      assert.match(await page.locator('#status').textContent(), /storage is full/);
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#nsFile')]);
      assert.match(JSON.parse(fs.readFileSync(await dl.path(), 'utf8')).name, /^Second/);
      await page.click('#mClose');
      await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('fill')) localStorage.removeItem(k); });
      await page.click('#saveBtn');
      assert.equal((await names(page)).length, 1); // the same plot, renamed
      assert.match((await names(page))[0], /^Second/);
    });
    ok('Save says when storage is full, keeps what was saved, and works once there is room');

    await fresh(async (page) => {
      const fill = () => page.evaluate(() => { for (const n of [100000, 1000, 50, 1]) { const s = 'x'.repeat(n); let i = 0; try { for (;;) localStorage.setItem(`fill${n}-${i++}`, s); } catch { /* full */ } } });
      const asked = []; let answer = 'dismiss';
      page.on('dialog', (d) => { asked.push(d.type()); d[answer](); });
      const plotName = () => page.inputValue('#plotName');
      const long = 'A name that needs more room than there is '.repeat(20).trim();
      // Nothing to lose: an update goes straight through.
      await page.route('**/version.json*', (r) => r.fulfill({ json: { version: '99.0.0', beta: true } }));
      const check = async () => { await page.click('#tabAbout'); await page.click('#inspector [data-ab="check"]'); await page.locator('#notice', { hasText: '99.0.0' }).waitFor(); };
      await rename(page, 'Kept');
      await check();
      assert.match(await page.locator('#notice').textContent(), /Your plots are kept/);
      await Promise.all([page.waitForEvent('load'), page.locator('#notice .primary').click()]);
      assert.equal(await plotName(), 'Kept');
      assert.deepEqual(asked, []);
      if (await page.locator('#splash').count()) await page.locator('#splash').click({ timeout: 1000 }).catch(() => {});
      // Room for only one copy: the one a reload opens is the one that's kept.
      await fill();
      await rename(page, `Kept ${'z'.repeat(300)}`);
      await page.reload();
      assert.match(await plotName(), /^Kept z+$/);
      assert.deepEqual(asked, []);
      if (await page.locator('#splash').count()) await page.locator('#splash').click({ timeout: 1000 }).catch(() => {});
      // No room at all: it asks first, and saving a file is offered.
      await page.evaluate((k) => localStorage.removeItem(k), DRAFT);
      await fill();
      await rename(page, long);
      assert.match(await page.locator('#status').textContent(), /storage is full/);
      await check();
      assert.match(await page.locator('#notice').textContent(), /Storage is full/);
      await page.locator('#notice .primary').click();
      assert.equal(await page.locator('#mTitle').textContent(), 'Save this plot before updating');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#upFile')]);
      assert.equal(JSON.parse(fs.readFileSync(await dl.path(), 'utf8')).name, long);
      await page.click('#mClose');
      assert.equal(await plotName(), long);
      await page.evaluate(() => { location.reload(); });
      await page.waitForTimeout(500);
      assert.deepEqual(asked, ['beforeunload']);
      assert.equal(await plotName(), long);
      // Chosen on purpose: no second question.
      await check();
      await page.locator('#notice .primary').click();
      await Promise.all([page.waitForEvent('load'), page.click('#upGo')]);
      assert.deepEqual(asked, ['beforeunload']);
      answer = 'accept';
    });
    ok('an update or a reload asks before losing work when storage is full');

    await fresh(async (page) => {
      await rename(page, 'Newest');
      await page.click('#saveBtn');
      await page.evaluate((k) => { const [p] = JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(Array.from({ length: 120 }, (_, i) => ({ ...p, id: `old${i}`, name: `Old ${i}` })))); }, LIB);
      await page.click('#saveBtn');
      const all = await names(page);
      assert.equal(all.length, 121);
      assert.ok(all.includes('Old 119'));
    });
    ok('the library keeps more than 100 plots');

    await fresh(async (page) => {
      await page.evaluate((k) => localStorage.setItem(k, '[{"id":"a","name":"Precious"'), LIB);
      await rename(page, 'After');
      await page.click('#saveBtn');
      assert.deepEqual(await names(page), ['After']);
      await page.click('#libBtn');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-bad]')]);
      assert.match(fs.readFileSync(await dl.path(), 'utf8'), /Precious/);
    });
    ok('a damaged library is set aside, not written over');

    await fresh(async (page) => {
      const base = await current(page);
      const bad = [
        { notes: 7 }, { name: { a: 1 } }, { env: { ...base.env, audienceLabel: 7, wind: 7, sun: [] } }, { stage: 'x', env: 3, view: [], look: null, cam: 7, grid: 7 },
        { rider: 7 }, { rider: { contacts: [null], sched: [null], text: { pa: 7 }, views: 3, paper: 'constructor' } }, { gear: 7 }, { gear: { constructor: {} } },
        { items: [null, 7, { t: 'constructor' }, { t: 'toString', id: 'a' }, { t: 'vox', id: 'same' }, { t: 'vox', id: 'same' }] }, { venue: 'constructor' },
      ];
      for (const b of bad) {
        await load(page, { ...base, ...b });
        for (const v of ['front', 'rider', 'plan']) { await page.click(`#viewSeg [data-v="${v}"]`); await page.waitForTimeout(80); }
        assert.ok(await drawn(page), JSON.stringify(b));
      }
      await page.reload();
      await page.waitForFunction(() => document.querySelector('#svg').childElementCount > 3);
      await rename(page, 'Still here');
      for (const junk of ['{"items":', '7', '{"items":3}']) { await load(page, junk); await page.waitForTimeout(60); }
      assert.equal(await page.inputValue('#plotName'), 'Still here');
    });
    ok('damaged plot files open safely or are refused, and never blank the drawing');

    await fresh(async (page, open) => {
      await page.evaluate((k) => { localStorage.clear(); localStorage.setItem(k, '{"items":'); }, DRAFT);
      const two = await open();
      const button = two.locator('#notice button', { hasText: 'Save it as a file' });
      await button.waitFor();
      const [dl] = await Promise.all([two.waitForEvent('download'), button.click()]);
      assert.equal(fs.readFileSync(await dl.path(), 'utf8'), '{"items":');
    });
    ok('a damaged draft can be saved as a file');

    await fresh(async (a, open) => {
      const b = await open();
      await a.click('#newBtn'); await a.click('[data-tpl="indoor"]'); await rename(a, 'Tab A work');
      await b.click('#newBtn'); await b.click('[data-tpl="outdoor"]'); await rename(b, 'Tab B work');
      await a.reload();
      assert.equal(await a.inputValue('#plotName'), 'Tab A work');
      await a.waitForTimeout(1200);
      assert.ok(await a.locator('#notice').isHidden()); // tab B is still open, so its work is not offered
      await a.close({ runBeforeUnload: true });
      await b.waitForTimeout(400);
      await rename(b, 'Tab B again');
      const c = await open();
      assert.equal(await c.inputValue('#plotName'), 'Tab B again');
      await c.locator('#notice', { hasText: 'Tab A work' }).waitFor();
      await c.locator('#notice .primary').click();
      assert.equal(await c.inputValue('#plotName'), 'Tab A work');
      await c.click('#saveBtn');
      assert.deepEqual(await names(c), ['Tab A work']);
      await c.reload();
      await c.waitForTimeout(1200);
      assert.ok(await c.locator('#notice').isHidden());
      assert.equal(await c.locator('#status').textContent(), 'Saved');
    });
    ok('each tab keeps its own work, and a closed tab’s work is offered back once');

    await fresh(async (page) => {
      await rename(page, 'Left behind'); await page.waitForTimeout(700);
      await page.evaluate(([pre, draft]) => {
        localStorage.setItem(`${pre}gone`, localStorage.getItem(draft));
        for (const n of [100000, 1000, 50, 1]) { const s = 'x'.repeat(n); let i = 0; try { for (;;) localStorage.setItem(`fill${n}-${i++}`, s); } catch { /* full */ } }
      }, ['msp.stagem.draft.v1.', DRAFT]);
      await rename(page, 'Something else'); await page.waitForTimeout(700); await page.click('#libBtn');
      // Straight after the click, before anything else can run, the work is still stored.
      const kept = await page.evaluate((pre) => { document.querySelector('[data-left]').click(); return Object.keys(localStorage).filter((k) => k.startsWith(pre) && localStorage.getItem(k).includes('Left behind')).length; }, 'msp.stagem.draft.v1.');
      assert.ok(kept >= 1); assert.equal(await page.inputValue('#plotName'), 'Left behind');
    });
    ok('unsaved work stays stored while it is opened, even with storage full');

    await fresh(async (page) => {
      const base = await current(page);
      const at = base.items.findIndex((i) => i.t === 'vox' || i.t === 'clip');
      base.items[at] = { ...base.items[at], label: '=HYPERLINK("http://x","y")', notes: '-3 dB' };
      await load(page, base);
      await page.click('#exportBtn');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-x="csv"]')]);
      const csv = fs.readFileSync(await dl.path(), 'utf8');
      assert.ok(csv.includes('"\'=HYPERLINK('));
      assert.ok(csv.includes('"-3 dB"'));
    });
    ok('text in a plot can’t become a formula in the input list spreadsheet');
  } finally { await browser.close(); server.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
