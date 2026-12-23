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
    await page.locator('#notice .newhere').waitFor(); // a first visit offers the guide
    await page.click('#notice .primary'); assert.ok(await page.locator('#guide').isVisible() && await page.locator('#notice').isHidden()); await page.click('#mClose');

    // Installing: Chrome finds nothing missing, and the button works with and without the browser's own question.
    const cdp = await ctx.newCDPSession(page);
    const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
    assert.deepEqual(installabilityErrors.filter((e) => e.errorId !== 'in-incognito'), []);
    await page.goto(`${url}#install`); await page.reload();
    assert.ok(await page.locator('#insSteps').isVisible() && await page.locator('#insNow').isHidden());
    const offer = () => page.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.asked = true; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); });
    await offer();
    assert.ok(await page.locator('#insNow').isVisible() && await page.locator('#insSteps').isHidden());
    await page.locator('#splash').click(); await page.locator('#splash').waitFor({ state: 'detached' });
    await page.click('#insNow button');
    assert.ok(await page.evaluate(() => window.asked));
    await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
    assert.ok(await page.locator('#installBtn').isHidden());
    await offer();
    assert.ok(await page.locator('#installBtn').isVisible());
    ok('can be installed, from the button or the front page');

    await page.keyboard.press('F1');
    assert.ok(await page.locator('#guide').isVisible() && await page.locator('#notice').isHidden());
    await page.click('[data-g="rider"]');
    assert.equal(await page.locator('#guideToc [aria-current=true]').textContent(), 'Tech rider');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#guide').count(), 0);
    await page.click('#helpBtn'); await page.click('#mClose');
    ok('the guide opens from Help and F1');

    const width = (sel) => page.locator(sel).evaluate((e) => e.getBoundingClientRect().width);
    const height = (sel) => page.locator(sel).evaluate((e) => e.getBoundingClientRect().height);
    const drag = async (sel, dx, dy) => { const b = await page.locator(sel).boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up(); };
    const near = (a, b) => assert.ok(Math.abs(a - b) <= 2, `${a} is not ${b}`);
    // The whole plot is on screen: its room fits inside the stage view, touching it one way.
    const filled = () => page.waitForFunction(() => { const s = document.querySelector('#svg'), v = s.viewBox.baseVal; return s.clientWidth === document.querySelector('#sheetwrap').clientWidth && Math.abs(v.width / v.height - s.clientWidth / s.clientHeight) < 0.01; });
    const [pal, insp, lists, stage] = [await width('#palette'), await width('#inspector'), await height('#lists'), await width('#sheetwrap')];
    await drag('#splitPal', 60, 0); near(await width('#palette'), pal + 60);
    await drag('#splitInsp', -50, 0); near(await width('#inspector'), insp + 50);
    await drag('#splitLists', 0, -40); near(await height('#lists'), lists + 40);
    near(await width('#sheetwrap'), stage - 110);
    await filled();
    await drag('#splitPal', 3000, 0);
    assert.ok(await width('#sheetwrap') >= 300);
    await page.locator('#splitPal').dblclick(); near(await width('#palette'), pal);
    await page.click('[data-pane="insp"]');
    assert.ok(await page.locator('#inspector').isHidden());
    await page.reload(); await page.locator('#splash').click(); await page.locator('#splash').waitFor({ state: 'detached' });
    assert.ok(await page.locator('#inspector').isHidden());
    near(await height('#lists'), lists + 40);
    await page.keyboard.press('f');
    near(await width('#sheetwrap'), 1400);
    await filled();
    await page.keyboard.press('f');
    assert.ok(await page.locator('#palette').isVisible() && await page.locator('#inspector').isHidden());
    await page.click('[data-pane="insp"]');
    for (const [w, h] of [[390, 844], [844, 390], [820, 1180]]) {
      await page.setViewportSize({ width: w, height: h });
      await filled();
      for (const k of ['lists', 'insp', 'pal']) { await page.click(`[data-pane="${k}"]`); assert.equal(await page.locator('.palette:visible, .lists:visible, .inspector:visible').count(), 1); }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight));
      assert.ok(await height('#sheetwrap') >= 130);
    }
    await page.setViewportSize({ width: 1400, height: 850 });
    await page.locator('#splitLists').dblclick();
    ok('panels resize, hide and come back, and the stage fills the rest at every size');

    for (const v of ['front', 'a3', 'm3', 'photo', 'rider', 'plan']) { await page.click(`#viewSeg [data-v="${v}"]`); await page.waitForTimeout(250); }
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

    // A rider becomes a palette: the blank PDF comes back blank, the wizard's own PDF comes back whole, and text works too.
    const upload = async (file) => { await page.click('#rpOpen'); await page.setInputFiles('#rpFile', file); await page.waitForFunction(() => document.querySelector('#rvSave, #rpMsg.bad')); };
    const download = async (sel) => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(sel)]); const to = path.join(fs.mkdtempSync(path.join(require('os').tmpdir(), 'stagem-')), d.suggestedFilename()); await d.saveAs(to); return to; };
    for (const k of ['pdf', 'docx']) {
      await page.click('#rpOpen'); const blank = await download(`[data-blank="${k}"]`); await page.click('#mClose');
      await upload(blank); assert.match(await page.textContent('#rpMsg'), /still blank/); await page.click('#mClose');
    }
    await page.click('#rpOpen'); await page.click('#rpWiz'); await page.fill('#wz_show_act', 'E2E Band'); await page.click('#wzNext');
    await page.click('[data-q="kit"]'); await page.click('[data-q="gtramp"]'); await page.click('[data-q="gtramp"]'); await page.click('#wzNext');
    await page.click('[data-qin] >> text=Drum kit'); await page.click('.wsteps button:last-child');
    const found = () => page.$$eval('.frow', (r) => r.map((e) => `${e.querySelector('[data-f=qty]').value} ${e.querySelector('[data-f=name]').value} ${e.querySelector('select').value}`));
    const made = {}; for (const k of ['pdf', 'docx']) made[k] = await download(`[data-wout="${k}"]`);
    await page.click('#wzNext'); const direct = await found(); assert.equal(direct.length, 10); assert.ok(direct.includes('2 Guitar amp gtramp')); await page.click('#mClose');
    for (const k of ['docx', 'pdf']) { await upload(made[k]); assert.equal(await page.inputValue('#rvName'), 'E2E Band'); assert.deepEqual(await found(), direct); if (k === 'docx') await page.click('#mClose'); }
    await page.click('#rvSave');
    assert.equal(await page.inputValue('#palPick'), 'E2E Band');
    await page.click('#palCats .pal >> text=Kick');
    assert.equal(await page.locator('#palCats .pal', { hasText: 'Kick' }).locator('.need').textContent(), '1/1');
    assert.ok(await page.locator('#listBody tr.sel', { hasText: 'Beta 52' }).count());
    await page.reload(); await page.locator('#splash').click(); await page.locator('#splash').waitFor({ state: 'detached' });
    assert.equal(await page.inputValue('#palPick'), 'E2E Band');
    await page.click('#rpOpen'); await page.click('[data-rdel]'); await page.click('[data-rdel]'); await page.click('#mClose');
    assert.ok(await page.locator('#listBody tr', { hasText: 'Beta 52' }).count()); // gear already placed stays
    await page.selectOption('#palPick', '');
    ok('a rider, from the wizard or a file, becomes a palette');

    // A StageQ rig comes in, one light is placed on a stage photo, and the positions go back.
    const backdrop = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 64; c.height = 32; c.getContext('2d').fillRect(0, 0, 64, 32); return c.toDataURL('image/jpeg'); });
    const rig = { format: 'stageq-lighting', version: 1, name: 'E2E rig', scenes: [{ id: 'sc-1', name: 'Look' }], fixtures: [
      { id: 'fx-a', name: 'Par A', profile: 'rgbw', universe: 1, address: 1, stage: { x: 0.3, y: 0.2, z: 0.3, shape: 'par', mount: 'hang', truss: 'tr-a' } },
      { id: 'fx-b', name: 'Par B', profile: 'rgbw', universe: 2, address: 9, notes: 'keep me', stage: { x: 0.7, y: 0.2, z: 0.3, shape: 'par', mount: 'hang', truss: 'tr-a' } },
    ], stage: { size: { w: 10, d: 6, h: 5 }, floor: 0.86, backdrop, trusses: [{ id: 'tr-a', type: 'box', x: 0.5, y: 0.15, z: 0.3, len: 8, rot: 0, size: 0.3 }] } };
    const choose = async (click, file) => { const [fc] = await Promise.all([page.waitForEvent('filechooser'), click()]); await fc.setFiles(file); };
    const sendToStageQ = async () => {
      await page.click('#exportBtn'); await page.click('[data-x="sq-out"]');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#sqGo')]);
      assert.ok(dl.suggestedFilename().endsWith('.stageqlights'));
      return JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
    };
    await page.click('#exportBtn');
    await choose(() => page.click('[data-x="sq-in"]'), { name: 'rig.stageqlights', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(rig)) });
    await page.click('[data-sq="new"]');
    const back = await sendToStageQ();
    assert.deepEqual(back.fixtures.map((f) => [f.id, f.universe, f.address, f.notes]), [['fx-a', 1, 1, undefined], ['fx-b', 2, 9, 'keep me']]);
    back.fixtures.forEach((f, i) => { assert.ok(Math.abs(f.stage.x - rig.fixtures[i].stage.x) < 0.002); assert.equal(f.stage.truss, 'tr-a'); });
    assert.equal(back.stage.backdrop, backdrop);
    assert.ok(!(await page.evaluate(() => localStorage.getItem('stageplotter.draft.v1'))).includes('data:image'), 'pictures stay out of the small browser storage');
    ok('StageQ lights and backdrop come in and go back unchanged');

    await page.click('#exportBtn');
    const [seat] = await Promise.all([page.waitForEvent('download'), page.click('[data-x="seat-jpg"]')]);
    if (await page.locator('#mClose').count()) await page.click('#mClose');
    await page.click('#viewSeg [data-v="photo"]');
    await choose(() => page.click('.phempty [data-ph="pick"]'), { name: 'stage.jpg', mimeType: 'image/jpeg', buffer: fs.readFileSync(await seat.path()) });
    await page.locator('.phbox').waitFor();
    // The markers start on a believable stage, which is enough to place against.
    await page.click('[data-ph="place"]');
    await page.click('[data-ph="walk"]');
    assert.match(await page.locator('.phwalk b').textContent(), /Par A/);
    const box = await page.locator('.phbox').boundingBox();
    await page.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.4);
    await page.locator('.phwalk b', { hasText: 'Par B' }).waitFor();
    await page.click('[data-ph="stop"]');
    assert.equal(await page.locator('#tabPlot').textContent(), 'Plot settings');
    const moved = (await sendToStageQ()).fixtures;
    assert.notEqual(moved[0].stage.x, back.fixtures[0].stage.x);
    assert.ok(Math.abs(moved[1].stage.x - back.fixtures[1].stage.x) < 0.002);
    ok('a light tapped into place on a photo moves in the StageQ file');

    await page.fill('#plotName', 'E2E plot');
    await page.locator('#plotName').blur();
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
