// Checks Report a bug in a real browser, against a stand-in for MSP's bug inbox that answers through a redirect, as Google does.
//   npm run test:e2e
'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('child_process');
const fs = require('fs');
const https = require('https');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');
const { serve } = require('../tools/serve');
require('../tools/build-site');

const ok = (t) => console.log(`ok  ${t}`);
(async () => {
  // Both of Google's addresses lead here, so the page's real security policy is tested, not switched off.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stagem-'));
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=stand-in', '-keyout', path.join(tmp, 'k'), '-out', path.join(tmp, 'c')], { stdio: 'ignore' });
  const got = []; let answer = { ok: true, message: 'ok' }, wait = 0;
  const inbox = https.createServer({ key: fs.readFileSync(path.join(tmp, 'k')), cert: fs.readFileSync(path.join(tmp, 'c')) }, (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.headers.host.startsWith('script.googleusercontent.com')) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(answer)); return; }
    let b = ''; req.on('data', (d) => { b += d; });
    req.on('end', async () => { got.push({ url: req.url, method: req.method, headers: req.headers, body: JSON.parse(b) }); if (wait) await new Promise((r) => setTimeout(r, wait)); if (answer === 'broken') { res.writeHead(500).end('<h1>Error</h1>'); return; } res.writeHead(302, { Location: 'https://script.googleusercontent.com/macros/echo?x=1' }).end(); });
  });
  await new Promise((r) => inbox.listen(0, '127.0.0.1', r));
  fs.rmSync(tmp, { recursive: true });
  const port = inbox.address().port;
  const server = await serve(path.join(__dirname, '../dist-site'));
  const url = `http://localhost:${server.address().port}/app/`;
  // Straight to the stand-in: a proxy would take test reports to the real inbox.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/_proxy$/i.test(k)));
  const browser = await chromium.launch({ env, executablePath: process.env.CHROMIUM || undefined, args: [`--host-resolver-rules=MAP script.google.com:443 127.0.0.1:${port}, MAP script.googleusercontent.com:443 127.0.0.1:${port}, MAP elsewhere.test:443 127.0.0.1:${port}, MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1`, '--ignore-certificate-errors', '--no-proxy-server'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 850 }, ignoreHTTPSErrors: true });
    ctx.setDefaultTimeout(12000);
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => { if (!/for the test/.test(e.message)) errors.push(e.message); });
    await page.addInitScript(() => localStorage.setItem('msp.stagem.prefs.v1', JSON.stringify({ splash: false, checkUpdates: false, seenHelp: true })));
    const start = async (hash = '') => { await page.goto(url + hash); await page.waitForFunction(() => document.querySelector('#svg').childElementCount > 3); };
    const preview = () => page.locator('#bugPreview').textContent();
    const waiting = () => page.evaluate(() => JSON.parse(localStorage.getItem('msp.stagem.reports.v1') || '[]'));
    const open = async () => { await page.click('#tabAbout'); await page.click('#inspector [data-ab="bug"]'); };
    const toast = (t) => page.locator('#toast', { hasText: t }).waitFor();
    await start();

    await page.fill('#plotName', 'Secret plot'); await page.locator('#plotName').blur();
    await page.evaluate(() => { setTimeout(() => { throw new Error('for the test, "Secret plot" was here'); }); });
    await open();
    await page.click('#bugSend');
    assert.match(await page.locator('#bugMsg').textContent(), /say what happened/);
    await page.fill('#bugWhat', '=1+1 it <b>jumped</b>');
    await page.fill('#bugContact', 'me@example.com');
    assert.match(await preview(), /^What happened:\n=1\+1 it <b>jumped<\/b>\n[\s\S]*MSP StageM \d+\.\d+\.\d+[\s\S]*Browser and device: Chrome \d+, Linux[\s\S]*Reply to: me@example\.com\n[\s\S]*Recent errors:\n.*for the test, "…"/);
    await page.uncheck('#bugDetails');
    assert.doesNotMatch(await preview(), /Recent errors|Window:|View:/);
    await page.check('#bugDetails');
    assert.equal(got.length, 0);
    assert.equal(await page.evaluate(() => localStorage.getItem('msp.stagem.report-id.v1')), null);
    ok('shows what will be sent, with quoted text left out of errors, and sends nothing before Send');

    const shown = await preview();
    await page.click('#bugSend'); await toast('Bug report sent');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(got.length, 1);
    const { body, headers, url: to, method } = got[0];
    assert.equal(method, 'POST'); assert.match(to, /^\/macros\/s\/[\w-]+\/exec$/);
    assert.deepEqual(Object.keys(body).sort(), ['contact', 'device', 'id', 'install', 'kind', 'report', 'token', 'version', 'what']);
    assert.equal(body.kind, 'stagem'); assert.equal(body.report, shown); assert.equal(body.contact, 'me@example.com');
    assert.match(body.id, /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
    assert.ok(!JSON.stringify(body).includes('Secret'));
    assert.ok(!headers.cookie && !headers.referer);
    ok('sends exactly what was shown, once, without cookies, and never the plot');

    await open(); await page.fill('#bugWhat', 'again'); await page.click('#bugSend');
    assert.match(await page.locator('#bugMsg').textContent(), /Just sent one/);
    await start(); answer = { ok: false, message: 'too many reports, try again later' };
    await open(); await page.fill('#bugWhat', 'refused'); await page.click('#bugSend');
    await page.locator('#bugMsg', { hasText: 'Not sent. The bug inbox said: too many reports' }).waitFor();
    assert.equal(await page.inputValue('#bugWhat'), 'refused'); assert.equal((await waiting()).length, 0);
    answer = { ok: true };
    ok('says why when the inbox refuses, and keeps what was typed');

    await page.evaluate(() => navigator.serviceWorker.ready);
    await ctx.setOffline(true);
    await page.click('#bugSend'); await page.locator('#notice', { hasText: 'There is no internet connection' }).waitFor();
    const kept = await waiting(); assert.equal(kept.length, 1);
    await start(); // opens with no internet, and the report is still there
    await open(); assert.match(await page.locator('#bugWait').textContent(), /A report is waiting/); await page.click('#mClose');
    const before = got.length;
    await ctx.setOffline(false); await toast('Your bug report has been sent');
    assert.equal(got.length, before + 1); assert.equal(got.at(-1).body.id, kept[0].id); assert.equal((await waiting()).length, 0);
    ok('keeps a report written with no internet and sends it when there is some');

    await ctx.setOffline(true);
    await open(); await page.fill('#bugWhat', 'delete me'); await page.click('#bugSend'); await page.locator('#notice', { hasText: 'There is no internet connection' }).waitFor();
    await open(); await page.click('[data-w="drop"]'); assert.equal((await waiting()).length, 0); assert.ok(await page.locator('#bugWait').isHidden());
    await page.click('#mClose'); await ctx.setOffline(false);
    ok('a waiting report can be deleted instead');

    // The tab is closed while the report is on its way: the next start sends it again, with the same ID.
    await start(); wait = 3000; let n = got.length;
    await open(); await page.fill('#bugWhat', 'closed too soon'); await page.click('#bugSend');
    while (got.length === n) await page.waitForTimeout(50);
    await start(); wait = 0;
    assert.equal((await waiting()).length, 1); await toast('Your bug report has been sent');
    assert.equal(got.length, n + 2); assert.equal(got[n].body.id, got[n + 1].body.id); assert.equal((await waiting()).length, 0);
    ok('closing the tab while a report is sending does not lose it');

    // The form is closed, then opened again, before the inbox refuses the report.
    await start(); wait = 1200; answer = { ok: false, message: 'too <b>many</b> reports' }; n = got.length;
    await open(); await page.fill('#bugWhat', 'refused after closing'); await page.click('#bugSend'); await page.click('#mClose');
    await open(); assert.ok(await page.locator('#bugSend').isDisabled()); assert.equal(await page.locator('#bugMsg').textContent(), 'Sending…'); await page.click('#mClose');
    await page.locator('#notice', { hasText: 'too <b>many</b> reports. StageM has kept it' }).waitFor(); await page.click('#notice button');
    assert.equal(got.length, n + 1); wait = 0;
    await open(); assert.equal(await page.inputValue('#bugWhat'), ''); assert.match(await page.locator('#bugWait').textContent(), /too <b>many<\/b> reports/);
    ok('says so when a report is refused after the form was closed, and it can’t be sent twice');

    // A second waiting report isn't held up by one that is refused.
    await page.evaluate(() => { const k = 'msp.stagem.reports.v1', L = JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify([...L, { ...L[0], id: crypto.randomUUID(), what: 'second', said: undefined }])); });
    n = got.length; await page.click('[data-w="send"]'); await page.locator('#bugMsg', { hasText: 'Still not sent. The bug inbox said: too' }).waitFor();
    assert.equal(got.length, n + 2); assert.ok(!('said' in got.at(-1).body));
    await page.click('[data-w="drop"]'); answer = 'broken';
    await page.fill('#bugWhat', 'error page'); await page.click('#bugSend'); await page.locator('#notice', { hasText: 'The bug inbox didn’t answer' }).waitFor();
    assert.equal((await waiting()).length, 1); answer = { ok: true };
    await open(); await page.click('[data-w="send"]'); await toast('Your bug report has been sent'); await page.click('#mClose');
    ok('a refused report doesn’t hold up the next, and an error page isn’t called no connection');

    // Deleting while the first of several is on its way stops the rest.
    await page.evaluate((r) => localStorage.setItem('msp.stagem.reports.v1', JSON.stringify([1, 2, 3].map((i) => ({ ...r, id: crypto.randomUUID(), what: `deleted ${i}` })))), kept[0]);
    await open(); wait = 400; n = got.length; await page.click('[data-w="send"]');
    while (got.length === n) await page.waitForTimeout(50);
    await page.click('[data-w="drop"]'); await page.waitForTimeout(1600); // long enough for all three
    assert.equal(got.length, n + 1); assert.equal((await waiting()).length, 0); wait = 0; await page.click('#mClose');
    ok('deleting waiting reports while one is being sent stops the others');

    await start(); await open(); await page.fill('#bugWhat', 'preview');
    await page.evaluate(() => { setTimeout(() => { throw new Error('late, for the test'); }); });
    await page.locator('#bugPreview', { hasText: 'late, for the test' }).waitFor();
    await page.setViewportSize({ width: 1300, height: 850 }); await page.locator('#bugPreview', { hasText: 'Window: 1300 × 850' }).waitFor();
    const seen = await preview(); await page.click('#bugSend'); await toast('Bug report sent'); assert.equal(got.at(-1).body.report, seen);
    ok('the preview follows new errors and the window, and is what gets sent');

    await page.keyboard.press('F1'); await page.click('#guideToc [data-g="bugs"]'); await page.click('[data-act="report"]');
    assert.ok(await page.locator('#bugWhat').isVisible());
    await start('?x#report'); assert.ok(await page.locator('#bugWhat').isVisible());
    ok('opens from the guide and from the front page link');

    const blocked = await page.evaluate(() => fetch('https://elsewhere.test/').then(() => false, () => true));
    assert.ok(blocked);
    ok('the page can’t send anything anywhere else');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); inbox.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
