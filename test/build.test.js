'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { build, isBeta } = require('../tools/build-renderer');
require('../tools/build-site');

const pkg = require('../package.json');
const notes = require('../site/notes.json');
const root = path.join(__dirname, '..');
const site = path.join(root, 'dist-site');
const html = build();

test('the page has everything inside it', () => {
  assert.doesNotMatch(html, /\{\{[A-Z]+\}\}|__STAGEM_(VERSION|BETA)__|\/\*@include/);
  // The page's own tags (inside the scripts there is text that only looks like tags).
  const tags = html.replace(/<script>[\s\S]*?<\/script>/g, '');
  assert.doesNotMatch(tags, /<(script|img|link)[^>]*\s(src|href)=["'](?!data:)/i);
  assert.ok(html.includes(`const VERSION='${pkg.version}'`));
});

test('storage names people already have plots under stay the same', () => {
  const app = fs.readFileSync(path.join(root, 'renderer/app.js'), 'utf8');
  for (const k of ['stageplotter.draft.v1', 'stageplotter.lib.v1', 'msp.stagep.gear.v1']) assert.ok(app.includes(`'${k}'`), k);
});

test('the offline copy lists only files that exist', () => {
  const sw = fs.readFileSync(path.join(site, 'app/sw.js'), 'utf8');
  const files = JSON.parse(sw.match(/const FILES = (\[.*\]);/)[1]);
  for (const f of files) assert.ok(fs.existsSync(path.join(site, 'app', f)), f);
  assert.ok(!files.includes('version.json'));
  assert.equal(JSON.parse(fs.readFileSync(path.join(site, 'app/version.json'), 'utf8')).version, pkg.version);
});

test('it never clears the offline copy of other apps on the same address', () => {
  assert.match(fs.readFileSync(path.join(site, 'app/sw.js'), 'utf8'), /k\.startsWith\('stagem-'\) && k !== CACHE/);
});

test('this version has notes, newest first', () => {
  assert.equal(Object.keys(notes)[0], `v${pkg.version}`);
  assert.ok(notes[`v${pkg.version}`].notes.length);
});

test('a version is a beta until channels.json names it stable', () => {
  assert.equal(isBeta('1.0.0', ''), true);
  assert.equal(isBeta('1.0.0', '1.0.0'), false);
  assert.equal(isBeta('1.10.0', '1.9.0'), true);
  assert.equal(isBeta('1.0.0', '1.1.0'), false);
});

test('files the front page links are there', () => {
  const page = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
  for (const [, u] of page.matchAll(/(?:src|href)="(?!https?:|#)([^"#]+)/g)) assert.ok(fs.existsSync(path.join(site, u)), u);
});

test('a shared link has a picture, a title and a description', () => {
  for (const [page, url] of [['index.html', ''], ['app/index.html', 'app/']]) {
    const head = fs.readFileSync(path.join(site, page), 'utf8').slice(0, 5000); // some apps only read the start of a page
    const meta = (k) => (head.match(new RegExp(`<meta (?:property|name)="${k}" content="([^"]+)"`)) || [])[1];
    const base = 'https://mastersymp.github.io/msp-stage-m/';
    assert.equal(meta('og:url'), base + url);
    assert.ok(meta('og:title') && meta('og:description'));
    for (const k of ['og:image', 'twitter:image']) assert.ok(meta(k).startsWith(base) && fs.existsSync(path.join(site, meta(k).slice(base.length))), `${page} ${k}`);
  }
  assert.ok(fs.statSync(path.join(site, 'assets/share.jpg')).size < 300 * 1024, 'WhatsApp skips large pictures');
});

test('the app can be installed: icons and pictures are there, in the sizes it says', () => {
  const m = JSON.parse(fs.readFileSync(path.join(site, 'app/manifest.webmanifest'), 'utf8'));
  assert.equal(m.id, '/msp-stage-m/app/'); // changing it would make installed copies a different app
  assert.equal(m.display, 'standalone');
  for (const s of ['192x192', '512x512']) assert.ok(m.icons.some((i) => i.sizes === s && i.purpose === 'any'), s);
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) {
    const png = fs.readFileSync(path.join(site, 'app', i.src));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.sizes, i.src);
  }
  for (const s of m.screenshots) assert.ok(fs.existsSync(path.join(site, 'app', s.src)), s.src);
});

test('the front page offers installing, not a file to download', () => {
  const page = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
  assert.match(page, /href="app\/#install"/);
  assert.doesNotMatch(page, /MSP-StageM\.html/);
  assert.ok(!fs.existsSync(path.join(site, 'MSP-StageM.html')));
});

test('the guide has every section once, and the front page links a real manual', () => {
  const help = fs.readFileSync(path.join(root, 'renderer/help.js'), 'utf8');
  const { S, K } = new Function(`${help};return{S:HELP_SECTIONS,K:helpKeysHTML()};`)();
  assert.equal(new Set(S.map((s) => s[0])).size, S.length);
  for (const [, title, h] of [...S, ['keys', 'Keyboard shortcuts', K]]) for (const t of ['p', 'ul', 'ol', 'li', 'b', 'i', 'kbd', 'code', 'table']) assert.equal(h.split(`<${t}>`).length, h.split(`</${t}>`).length, `${title}: <${t}>`);
  const pdf = fs.readFileSync(path.join(site, 'manual/MSP-StageM-User-Manual.pdf'));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.match(fs.readFileSync(path.join(site, 'index.html'), 'utf8'), /data-manual="\d+\.\d+\.\d+"[\s\S]*PDF · [1-9]\d* pages/);
});
