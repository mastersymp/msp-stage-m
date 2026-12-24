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
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${m.text()} ${m.location().url || ''}`); });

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
    for (const [w, h] of [[390, 844], [844, 390], [700, 1000], [768, 1024], [820, 1180]]) {
      await page.setViewportSize({ width: w, height: h });
      await filled();
      for (const k of ['lists', 'insp', 'pal']) { await page.click(`[data-pane="${k}"]`); assert.equal(await page.locator('.palette:visible, .lists:visible, .inspector:visible').count(), 1); }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight));
      assert.ok(await height('#sheetwrap') >= 130);
      if (h > w) { const b = await page.locator('#exportBtn').boundingBox(); assert.ok(b.x >= 0 && b.x + b.width <= w, `Import/Export is in view at ${w}`); }
    }
    await page.setViewportSize({ width: 1400, height: 850 });
    await page.locator('#splitLists').dblclick();
    ok('panels resize, hide and come back, and the stage fills the rest at every size');

    for (const v of ['front', 'a3', 'm3', 'photo', 'rider', 'plan']) { await page.click(`#viewSeg [data-v="${v}"]`); await page.waitForTimeout(250); }
    assert.ok(await page.locator('#v3msg').isHidden());
    ok('every view opens');

    // Dragging keeps every other name still. Letting go finds the best places again.
    await page.click('#newBtn'); await page.click('[data-tpl="lit"]');
    const frames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const names = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#svg g.it > text[paint-order]')].map((t) => [`${t.parentNode.dataset.id} ${t.textContent}`, `${t.getAttribute('x')} ${t.getAttribute('y')}`])));
    await frames();
    const spot = await page.evaluate(() => { const t = [...document.querySelectorAll('#svg g.it > text[paint-order]')].find((e) => e.textContent === 'Pulpit'), r = document.querySelector(`#svg [data-id="${t.parentNode.dataset.id}"]`).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await page.mouse.move(spot.x, spot.y); await page.mouse.down();
    const before = await names();
    await page.mouse.move(spot.x - 130, spot.y - 40, { steps: 6 }); await frames();
    const during = await names();
    assert.deepEqual(Object.keys(before).filter((k) => before[k] !== during[k]).map((k) => k.replace(/^\S+ /, '')), ['Pulpit']);
    await page.mouse.up(); await frames();
    const after = await names();
    await page.click('[data-vk="lx"]'); await frames(); await page.click('[data-vk="lx"]'); await frames();
    assert.deepEqual(await names(), after);
    ok('names stay put during a drag, and find their places after it');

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

    // The full pack prints every word of the lists, on list pages of their own, at a readable size.
    const long = 'Tape on the head is dampening, keep it on for the whole service and bring a spare';
    await page.click('#newBtn'); await page.click('[data-tpl="lit"]');
    await page.evaluate(() => { window.drawn = []; const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { window.drawn.push(String(t)); return f.call(this, t, ...a); }; });
    {
      await page.click('#exportBtn');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-x="json"]')]);
      const plot = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
      plot.items.find((i) => i.label === 'Snare' && i.stand).notes = long;
      Object.assign(plot.items.find((i) => i.fixture || i.gel || i.beam), { notes: long.toUpperCase() });
      if (await page.locator('#mClose').count()) await page.click('#mClose');
      await page.setInputFiles('#importFile', { name: 'long.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(plot)) });
      await page.waitForTimeout(500);
      await page.click('#exportBtn');
      await Promise.all([page.waitForEvent('download'), page.click('[data-x="pack"]')]);
      if (await page.locator('#mClose').count()) await page.click('#mClose');
      const text = (await page.evaluate(() => window.drawn)).join(' ');
      assert.ok(text.includes(long), 'input notes'); assert.ok(text.includes(long.toUpperCase()), 'lighting notes');
      assert.ok(text.includes('Warm white')); assert.doesNotMatch(text, /…/);
    }
    ok('the full pack prints long notes and colours in full');

    // Very long lists: the pack stays sound, and a picture they can't fit in says so.
    {
      await page.click('#exportBtn');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-x="json"]')]);
      const plot = JSON.parse(fs.readFileSync(await dl.path(), 'utf8')), mic = plot.items.find((i) => i.label === 'Snare' && i.stand);
      await page.click('#mClose');
      const load = async (n) => { await page.setInputFiles('#importFile', { name: 'many.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...plot, items: [...plot.items, ...Array.from({ length: n }, (_, i) => ({ ...mic, id: `many${i}`, ch: String(i + 1), label: `Input ${i + 1}`, notes: `${long} ${long}` }))] })) }); await page.waitForTimeout(500); };
      const png = async () => {
        await page.click('#exportBtn');
        const [d] = await Promise.all([page.waitForEvent('download'), page.click('[data-x="plan-png"]')]);
        await page.click('#mClose');
        const b = fs.readFileSync(await d.path()); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), size: b.length };
      };
      await load(60);
      const wide = await png();
      assert.ok(wide.w > 2400 + 1180 && wide.w <= 16000 && wide.h <= 16000, JSON.stringify(wide));
      assert.ok(await page.locator('#notice', { hasText: 'too long' }).isHidden());
      await load(700);
      assert.equal((await png()).w, 2400);
      await page.locator('#notice', { hasText: 'too long' }).waitFor();
      await page.locator('#notice button').click();
      await page.evaluate(() => { window.drawn.length = 0; });
      await page.click('#exportBtn');
      await Promise.all([page.waitForEvent('download'), page.click('[data-x="pack"]')]);
      await page.click('#mClose');
      const text = (await page.evaluate(() => window.drawn)).join(' ');
      assert.ok(text.includes('Input 700 ') && text.includes('INPUT LIST (CONTINUED)'));
      // A very wide, shallow stage with no audience: the picture is only a strip, and the lists still get room.
      await page.setInputFiles('#importFile', { name: 'strip.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...plot, stage: { ...plot.stage, w: 60, d: 4, steps: 0 }, env: { ...plot.env, audience: 0, behind: 0, surround: 0 } })) });
      await page.waitForTimeout(500);
      await page.click('#exportBtn'); await page.selectOption('#xPx', '1600'); await page.click('#mClose');
      const strip = await png();
      assert.ok(strip.w > 1600 && strip.h >= 900, JSON.stringify(strip));
      await page.setInputFiles('#importFile', { name: 'back.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(plot)) });
    }
    ok('very long lists get more pages or columns, and too long for a picture is said');

    // A rider becomes a palette: the blank PDF comes back blank, the wizard's own PDF comes back whole, and text works too.
    const upload = async (file) => { await page.click('#rpOpen'); await page.setInputFiles('#rpFile', file); await page.waitForFunction(() => document.querySelector('#rvSave, #rpMsg.bad')); };
    const download = async (sel) => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(sel)]); const to = path.join(fs.mkdtempSync(path.join(require('os').tmpdir(), 'stagem-')), d.suggestedFilename()); await d.saveAs(to); return to; };
    for (const k of ['pdf', 'docx']) {
      await page.click('#rpOpen'); await page.click('#rpBlank'); const blank = await download(`[data-blank="${k}"]`); await page.click('#mClose');
      await upload(blank); assert.match(await page.textContent('#rpMsg'), /still blank/); await page.click('#mClose');
    }
    await page.click('#rpOpen'); await page.click('#rpWiz'); await page.click('[data-show="talk"]'); assert.equal(await page.locator('[data-need="lighting"]').isChecked(), false);
    await page.click('[data-show="band"]'); await page.uncheck('[data-need="monitors"]'); await page.click('#askGo');
    assert.deepEqual(await page.$$eval('.wsteps button', (b) => b.length), 5); // the show, backline, inputs, lighting, notes
    await page.fill('#wz_show_act', 'E2E Band'); await page.click('#wzNext');
    await page.click('[data-q="kit"]'); await page.click('[data-q="gtramp"]'); await page.click('[data-q="gtramp"]'); await page.click('#wzNext');
    await page.click('[data-qin] >> text=Drum kit'); await page.click('.wsteps button:last-child');
    await page.click('[data-addpart="monitors"]'); assert.equal(await page.textContent('.modal h3, .modal h2'), 'Monitors'); await page.click('.wsteps button:last-child');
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
    // Its gear goes when another plot opens, and comes back with the plot that has it.
    const old = await page.evaluate(() => localStorage.getItem('stageplotter.draft.v1')), bare = JSON.stringify({ ...JSON.parse(old), id: 'bare', items: [], gear: {} });
    const show = async (json) => { await page.setInputFiles('#importFile', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(json) }); await page.waitForTimeout(300); };
    await show(bare); assert.equal(await page.locator('#palPick').count(), 0);
    await show('{"items":[{"t":"person","x":{}}],"stage":7,"gear":7}');
    await show(old); assert.ok(await page.locator('#listBody tr', { hasText: 'Beta 52' }).count()); assert.equal(await page.locator('#palPick').count(), 1);
    await page.selectOption('#palPick', '');
    ok('a rider, from the wizard or a file, becomes a palette');

    // A scan and a photo are read on this device: nothing is fetched until then, only from StageM itself, and it works offline after.
    const asked = []; ctx.on('request', (r) => asked.push(r.url())); const os = require('os'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stagem-'));
    const paper = await browser.newPage({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 });
    await paper.setContent('<body style="font:22px Arial;margin:50px;transform:rotate(1.5deg)"><h2>Input list</h2><style>td{border:1px solid #555;padding:6px 14px}</style><table style="border-collapse:collapse"><tr><td>Ch<td>Source<td>Mic<td>Stand<tr><td>1<td>Kick<td>Beta 52<td>Short boom<tr><td>2<td>Snare<td>SM57<td>Short boom<tr><td>3<td>Lead Vocal<td>SM58<td>Tall boom</table>');
    fs.writeFileSync(path.join(dir, 'photo.jpg'), await paper.screenshot({ type: 'jpeg', quality: 80 }));
    await paper.setContent(`<body style="margin:0"><img style="width:100%" src="data:image/jpeg;base64,${fs.readFileSync(path.join(dir, 'photo.jpg')).toString('base64')}">`);
    await paper.pdf({ path: path.join(dir, 'scan.pdf') }); 
    await paper.setContent(`<body style="margin:0;height:700px;background:repeating-conic-gradient(#a11 0 25%,#eee 0 50%) 0 0/16px 16px"><img style="width:760px;margin:80px 120px" src="data:image/jpeg;base64,${fs.readFileSync(path.join(dir, 'photo.jpg')).toString('base64')}">`);
    fs.writeFileSync(path.join(dir, 'cloth.jpg'), await paper.screenshot({ type: 'jpeg', quality: 80 }));
    const sheet = (at, bg, ...L) => `<div style="position:absolute;${at};width:420px;background:${bg};padding:30px 40px;font:26px/54px Arial">${L.join('<br>')}</div>`;
    await paper.setContent(`<body style="margin:0;height:700px;background:repeating-conic-gradient(#a11 0 25%,#eee 0 50%) 0 0/16px 16px">${sheet('left:60px;top:40px', 'linear-gradient(#fafafa 0 50%,#8ab4e8 50% 100%)', '4 x Wedge', '8 x LED par', '2 x Blinder', '1 x Hazer')}${sheet('left:420px;top:400px', '#999', '1 x Drum kit', '2 x Guitar amp', '6 x Strobe')}`);
    fs.writeFileSync(path.join(dir, 'sheets.jpg'), await paper.screenshot({ type: 'jpeg', quality: 80 }));
    // On grey carpet: an input list with its headings in white on dark, next to a second sheet.
    const chans = [['Ch', 'Source', 'Mic'], ['1', 'Kick', 'Beta 52'], ['2', 'Snare', 'SM57'], ['3', 'Lead vocal', 'SM58'], ['4', 'Bass', 'DI']].map((r, n) => `<tr style="${n ? '' : 'background:#223;color:#fff'}">${r.map((c) => `<td style="border:1px solid #777;padding:0 14px">${c}</td>`).join('')}</tr>`).join('');
    await paper.setContent(`<body style="margin:0"><canvas width="1000" height="700"></canvas>${sheet('left:30px;top:80px;height:480px', '#fafafa', `<b>Input list</b><table style="border-collapse:collapse;font:inherit">${chans}</table>`)}${sheet('left:560px;top:100px;width:320px;height:460px', '#eee', '<b>Monitors</b>', '4 x Wedge', '1 x Drum fill', '<b>Lighting</b>', '8 x LED par')}`);
    await paper.evaluate(() => { const c = document.querySelector('canvas'), x = c.getContext('2d'), im = x.createImageData(c.width, c.height); let s = 7; for (let i = 0; i < im.data.length; i += 4) { s = (s * 16807) % 2147483647; im.data[i] = im.data[i + 1] = im.data[i + 2] = 60 + s % 110; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); });
    fs.writeFileSync(path.join(dir, 'carpet.jpg'), await paper.screenshot({ type: 'jpeg', quality: 80 }));
    // Plain paper with short dark headings: nothing around it to skip, and nothing under a heading may go.
    const dark = (t) => `<div style="margin:10px 0"><b style="background:#1e2530;color:#fff;padding:8px 14px">${t}</b></div>`, plain = (L) => L.map((t) => `<div>${t}</div>`).join('');
    await paper.setContent(`<body style="margin:50px 60px;font:26px/46px Arial"><div style="display:flex;gap:120px"><div>${dark('Input list')}${plain(['1 Kick in Beta 91', '2 Rack tom e904', '3 Keys L DI', '4 Lead vocal SM58'])}</div><div>${dark('Monitors')}${plain(['6 x Wedge', '1 x Drum fill'])}${dark('Backline')}${plain(['1 x Drum kit', '2 x Guitar amp'])}${dark('Lighting')}${plain(['12 x LED par', '3 x Strobe'])}</div></div>`);
    fs.writeFileSync(path.join(dir, 'headings.jpg'), await paper.screenshot({ type: 'jpeg', quality: 80 })); await paper.close();
    const readsIt = async (f) => { await upload(path.join(dir, f)); assert.deepEqual((await found()).map((t) => t.toLowerCase()).sort(), ['1 kick inst', '1 lead vocal vox', '1 snare inst'], f); assert.match(await page.textContent('.rvwarn'), /from a picture/); await page.click('#mClose'); };
    // Without internet before that, it says that only pictures need it.
    await page.click('#rpOpen'); await page.locator('#rpNet').waitFor(); await page.click('#mClose'); await ctx.setOffline(true);
    await upload(path.join(dir, 'photo.jpg')); assert.match(await page.textContent('#rpMsg'), /needs the internet the first time/); await page.click('#mClose'); await ctx.setOffline(false);
    { const k = errors.findIndex((t) => t.includes('/ocr/ocr-read.js')); assert.ok(k >= 0); errors.splice(k, 1); } // the browser reports the file it couldn't fetch
    await readsIt('scan.pdf'); await page.click('#rpOpen'); await page.waitForTimeout(300); assert.equal(await page.locator('#rpNet').isVisible(), false); await page.click('#mClose'); assert.ok(asked.some((u) => u.includes('/ocr/eng.traineddata.gz')));
    await ctx.setOffline(true); await readsIt('photo.jpg'); await readsIt('cloth.jpg');
    await upload(path.join(dir, 'sheets.jpg')); assert.deepEqual((await found()).map((t) => t.split(' ').slice(0, 2).join(' ')).sort(), ['1 Drum', '1 Hazer', '2 Blinder', '2 Guitar', '4 Wedge', '6 Strobe', '8 LED']); // two sheets, a coloured part and a darker one
    assert.match(await page.textContent('#mBody'), /skipped the pattern around the paper/); await page.click('#mClose');
    const got = async (f) => { await upload(path.join(dir, f)); await found(); return (await page.$$eval('.frow', (L) => L.map((r) => `${(r.querySelector('.meta').textContent.match(/^Ch (\d+)/) || [])[1] || ''}|${r.querySelector('[data-f=qty]').value}|${r.querySelector('[data-f=name]').value}`))).sort(); };
    assert.deepEqual(await got('carpet.jpg'), ['1|1|Kick', '2|1|Snare', '3|1|Lead vocal', '4|1|Bass', '|1|Drum fill', '|4|Wedge', '|8|LED par']); await page.click('#mClose');
    assert.deepEqual(await got('headings.jpg'), ['1|1|Kick in', '2|1|Rack tom', '3|1|Keys L', '4|1|Lead vocal', '|12|LED par', '|1|Drum fill', '|1|Drum kit', '|2|Guitar amp', '|3|Strobe', '|6|Wedge']);
    assert.doesNotMatch(await page.textContent('#mBody'), /skipped the pattern/); await page.click('#mClose'); await ctx.setOffline(false);
    assert.deepEqual(asked.filter((u) => !/^(data|blob):/.test(u) && !u.startsWith(url)), []);
    ok('a scan and a photo are read on the device, and offline after the first time');

    // Small files that unpack into huge ones are turned away, and the page stays quick.
    const zip = (name, text) => { const zlib = require('zlib'), raw = zlib.deflateRawSync(text), n = Buffer.from(name), h = (sig, extra, at) => { const b = Buffer.alloc(sig === 0x04034b50 ? 30 : 46); b.writeUInt32LE(sig, 0); const o = sig === 0x04034b50 ? 0 : 2; b.writeUInt16LE(8, 8 + o); b.writeUInt32LE(raw.length, 18 + o); b.writeUInt32LE(text.length, 22 + o); b.writeUInt16LE(n.length, 26 + o); return Buffer.concat([b, n]); };
      const local = Buffer.concat([h(0x04034b50), raw]), dirEntry = h(0x02014b50), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(dirEntry.length, 12); end.writeUInt32LE(local.length, 16); return Buffer.concat([local, dirEntry, end]); };
    const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', doc = (inner) => Buffer.from(`<w:document ${W}><w:body>${inner}</w:body></w:document>`);
    fs.writeFileSync(path.join(dir, 'ok.docx'), zip('word/document.xml', doc('<w:p><w:r><w:t>2 x Fender Twin guitar amps</w:t></w:r></w:p>')));
    fs.writeFileSync(path.join(dir, 'huge.docx'), zip('word/document.xml', Buffer.alloc(3e8, 32)));
    fs.writeFileSync(path.join(dir, 'tags.xlsx'), zip('xl/worksheets/sheet1.xml', Buffer.from(`<worksheet><sheetData>${'<row><c><v>1</v></c></row>'.repeat(4e5)}</sheetData></worksheet>`)));
    fs.writeFileSync(path.join(dir, 'long.txt'), '1 x wedge monitor for the singer, and '.repeat(8e5));
    await upload(path.join(dir, 'ok.docx')); assert.equal((await found()).length, 1); await page.click('#mClose');
    fs.writeFileSync(path.join(dir, 'odd.csv'), 'Qty,Item,Make\n3,Thingummy,Acme\n'); await upload(path.join(dir, 'odd.csv')); // nothing it knows: the lines are offered
    await page.click('[data-left="0"]'); assert.deepEqual(await found(), ['3 Thingummy Acme block']); await page.click('#mClose');
    for (const f of ['huge.docx', 'tags.xlsx', 'long.txt']) { const t = Date.now(); await upload(path.join(dir, f)); if (f !== 'long.txt') assert.match(await page.textContent('#rpMsg'), /too large/); assert.ok(Date.now() - t < 6000, `${f} took ${Date.now() - t} ms`); await page.click('#mClose'); }
    // Someone else's PDF can use the names of our boxes, with anything in them.
    const { jsPDF } = require('jspdf'), form = new jsPDF();
    Object.entries({ show_act: 'Odd', contacts_1_role: 'x', inputs_1_source: 'Kick', inputs_1_base: 'nope', inputs_2_source: 'Snare', inputs_2_base: 'constructor', inputs_999_source: 'Far' }).forEach(([n, v], i) => { const t = new form.AcroForm.TextField(); t.fieldName = n; t.value = v; t.Rect = [20, 20 + i * 15, 60, 8]; form.addField(t); });
    fs.writeFileSync(path.join(dir, 'odd.pdf'), Buffer.from(form.output('arraybuffer')));
    await upload(path.join(dir, 'odd.pdf')); assert.deepEqual(await found(), ['1 Kick inst', '1 Snare inst']); await page.click('#mClose');
    // Whatever goes wrong while showing what was found, it says so.
    await page.evaluate(() => { window.hasOwn = Object.hasOwn; Object.hasOwn = () => { throw Error('test'); }; });
    await upload(path.join(dir, 'ok.docx')); assert.match(await page.textContent('#rpMsg.bad'), /could not be read/); await page.click('#mClose');
    await page.evaluate(() => { Object.hasOwn = window.hasOwn; });
    const noise = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 1200; c.height = 1600; const x = c.getContext('2d'), d = x.createImageData(1200, 1600); let n = 1; for (let i = 0; i < d.data.length; i += 4) { n = n * 16807 % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = n & 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c.toDataURL('image/png').split(',')[1]; });
    fs.writeFileSync(path.join(dir, 'noise.png'), Buffer.from(noise, 'base64'));
    { const t = Date.now(); await upload(path.join(dir, 'noise.png')); assert.match(await page.textContent('#rpMsg'), /couldn’t read the gear/); assert.ok(Date.now() - t < 15000, `noise took ${Date.now() - t} ms`); await page.click('#mClose'); }
    ok('harmful files are turned away quickly, and it always says what happened');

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
    await choose(() => page.click('[data-x="sq-in"]'), { name: 'rig.stageqlx', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(rig)) });
    await page.click('[data-sq="new"]');
    const back = await sendToStageQ();
    assert.deepEqual(back.fixtures.map((f) => [f.id, f.universe, f.address, f.notes]), [['fx-a', 1, 1, undefined], ['fx-b', 2, 9, 'keep me']]);
    back.fixtures.forEach((f, i) => { assert.ok(Math.abs(f.stage.x - rig.fixtures[i].stage.x) < 0.002); assert.equal(f.stage.truss, 'tr-a'); });
    assert.equal(back.stage.backdrop, backdrop);
    assert.ok(!(await page.evaluate(() => localStorage.getItem('stageplotter.draft.v1'))).includes('data:image'), 'pictures stay out of the small browser storage');
    ok('StageQ lights and backdrop come in and go back unchanged');

    // Damaged StageQ files: the good lights come in and it says how many were left out, or nothing changes and it says so.
    const bringIn = async (fixtures) => { await page.click('#exportBtn'); await choose(() => page.click('[data-x="sq-in"]'), { name: 'damaged.stageqlx', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...rig, fixtures })) }); };
    const said = (t) => page.locator('#toast', { hasText: t }).waitFor(), shot = () => page.evaluate(() => [{ ...JSON.parse(localStorage.getItem('stageplotter.draft.v1')), rider: 0 }, document.querySelector('#undoBtn').disabled, document.querySelector('#redoBtn').disabled]);
    const at = { x: 0.5, y: 0.2, z: 0.3 }, odd = { id: 'fx-c', name: 'Odd', profile: 'constructor', address: 30, stage: { ...at, shape: 'constructor' } }, bad = [{ id: 'fx-d', name: 'D', channels: 'Dimmer', address: 40, stage: at }, { id: 'fx-e', name: 'E', channels: ['Dimmer'], address: 50, stage: { x: 'left' } }];
    await bringIn(bad); await said('damaged, so it can’t be read'); if (await page.locator('#mClose').count()) await page.click('#mClose');
    const plotWas = await shot();
    await bringIn([...rig.fixtures, odd]); await page.locator('[data-sq="new"]').waitFor();
    await page.evaluate(() => { const real = Math.floor, log = console.error; console.error = () => { console.error = log; }; Math.floor = () => { Math.floor = real; throw Error('test'); }; document.querySelector('[data-sq="new"]').click(); Math.floor = real; });
    await said('Your plot hasn’t changed'); assert.deepEqual(await shot(), plotWas);
    await bringIn([...rig.fixtures, odd, ...bad]); await page.locator('[data-sq="add"]').waitFor(); assert.match(await page.textContent('#mBody'), /has 3 lights.*2 more lights are damaged in the file and will be left out/s);
    await page.click('[data-sq="add"]'); await said('1 light added, 2 lights updated, 2 damaged lights left out');
    assert.deepEqual((await sendToStageQ()).fixtures.map((f) => f.id), ['fx-a', 'fx-b', 'fx-c']);
    await page.click('#undoBtn'); assert.equal((await sendToStageQ()).fixtures.length, 2);
    ok('damaged lights in a StageQ file are left out and counted, and a failure leaves the plot as it was');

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

    // The whole stage goes across, even from a plot with no lights.
    await page.click('#newBtn'); await page.click('[data-tpl="church"]');
    const whole = await sendToStageQ(), set = whole.stage.set, kinds = set.items.map((i) => i.kind);
    assert.equal(whole.fixtures.length, 0);
    for (const k of ['riser', 'kick', 'flown', 'sub', 'pulpit', 'ramp', 'tv']) assert.ok(kinds.includes(k), `no ${k} in the StageQ file`);
    assert.deepEqual(set.deck.pts, [[-6.15, 0], [6.15, 0], [6.15, 4.3], [-6.15, 4.3]]);
    assert.equal(set.deck.steps.length, 3);
    assert.ok(set.room.walls && set.room.pts.length === 4);
    assert.ok(set.items.every((i) => [i.x, i.y, i.z, i.w, i.d, i.h, i.rot].every(Number.isFinite)));
    assert.equal(whole.plot.name, 'Church Sunday');
    ok('the whole stage goes to StageQ in one file');

    // Gear from the library (copies, your own, a rider's) goes across as what it is made from.
    const mine = ['wash', 'lbeam', 'blinder', 'strobe', 'tower', 'pipe', 'truss', 'kick', 'riser', 'flown', 'ledwall', 'kit'];
    const libPlot = (t) => ({ v: 1, name: 'Library gear', venue: 'indoor', stage: { w: 10, d: 6 }, gear: t ? Object.fromEntries(mine.map((k) => [`my_${k}`, { base: k, name: `My ${k}`, cat: 'My gear' }])) : {}, items: mine.map((k, i) => ({ id: `i${i}`, t: t ? `my_${k}` : k, x: 1 + i * 0.7, y: 2, label: k })) });
    const sent = [];
    for (const lib of [false, true]) {
      await page.setInputFiles('#importFile', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(libPlot(lib))) });
      await page.waitForTimeout(300);
      const f = await sendToStageQ();
      sent.push({ lights: f.fixtures.map((x) => [x.name, x.stage.shape]), trusses: f.stage.trusses.map((x) => x.type), gear: f.stage.set.items.map((x) => [x.name, x.kind, x.group]) });
    }
    assert.deepEqual(sent[1], sent[0]);
    assert.equal(sent[1].lights[0][1], 'moverwash');
    assert.deepEqual([...sent[1].trusses].sort(), ['box', 'pipe', 'tower']);
    ok('library and rider gear reaches StageQ as the right kind');

    // A light's make and model, typed for the light or for its gear, goes along for StageQ to look up.
    const lit = { v: 1, name: 'Models', venue: 'indoor', stage: { w: 10, d: 6 }, gear: { my_house: { base: 'wash', name: 'House wash', cat: 'Lighting', make: 'Robe LEDWash' } }, items: [['p1', 'par', 1], ['p2', 'par', 20], ['w1', 'my_house', 40]].map(([id, t, addr], i) => ({ id, t, x: 2 + i * 2, y: 2, label: id, addr, uni: 1 })) };
    await page.setInputFiles('#importFile', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lit)) });
    await page.waitForTimeout(300);
    await page.click('#tabLx');
    await page.click('#tabItem');
    await page.locator('#listBody [data-row="p1"] [data-f="label"]').click();
    await page.fill('#iModel', 'american dj mega hex par');
    await page.locator('#iModel').blur();
    await page.waitForFunction(() => document.querySelector('#iModel').value === 'American DJ Mega Hex Par');
    assert.match(await page.locator('#iModelNote').textContent(), /6, 7, 8, 11 or 12 channels/);
    await page.click('#iModelAll');
    const models = (await sendToStageQ()).plot.models;
    assert.deepEqual(models, { 'fx-sm-p1': { make: 'American DJ Mega Hex Par', name: '' }, 'fx-sm-p2': { make: 'American DJ Mega Hex Par', name: '' }, 'fx-sm-w1': { make: 'Robe LEDWash', name: 'House wash' } });
    ok('a light\'s make and model goes to StageQ');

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

    await page.click('#tabAbout');
    await page.click('#inspector [data-ab="check"]');
    await page.locator('#inspector .updmsg', { hasText: `You have the newest version (${version}` }).waitFor();
    await page.locator('.brand').click();
    await page.click('.modal [data-ab="check"]');
    await page.locator('.modal .updmsg', { hasText: `You have the newest version (${version}` }).waitFor();
    await page.click('#mClose');
    ok('checks for updates from Settings > About and from the logo');

    // Pretend a newer version was published: same page, higher number.
    for (const f of ['index.html', 'sw.js', 'version.json']) {
      const p = path.join(site, 'app', f);
      fs.writeFileSync(p, fs.readFileSync(p, 'utf8').split(f === 'index.html' ? `const VERSION='${version}'` : version).join(f === 'index.html' ? "const VERSION='99.0.0'" : '99.0.0'));
    }
    await page.reload();
    await page.locator('#notice', { hasText: '99.0.0' }).waitFor({ timeout: 15000 });
    await page.locator('#notice button', { hasText: 'Not now' }).click();
    await page.click('#tabAbout');
    await page.click('#inspector [data-ab="check"]');
    await page.locator('#notice', { hasText: '99.0.0' }).waitFor({ timeout: 15000 });
    await Promise.all([page.waitForEvent('load'), page.locator('#notice .primary').click()]);
    await page.waitForFunction(() => document.querySelector('#spVer')?.textContent.includes('99.0.0'));
    assert.equal(await page.inputValue('#plotName'), 'E2E plot');
    ok('offers a new version, updates to it and keeps the plot');

    assert.deepEqual(errors.filter((e) => !/ERR_INTERNET_DISCONNECTED .*version\.json/.test(e)), []); // the update check, while it was offline on purpose
    ok('no errors in the page');
  } finally { await browser.close(); server.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
