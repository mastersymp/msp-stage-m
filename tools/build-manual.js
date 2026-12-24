// Makes the PDF manual, site/manual/MSP-StageM-User-Manual.pdf: the text of the How to Use guide
// (renderer/help.js) with a cover, a tour of the window and fresh screenshots of the app itself.
//   npm run manual      (needs Chromium: npx playwright install chromium, once)
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { serve } = require('./serve');
const { beta } = require('./build-renderer');
require('./build-site');

const root = path.join(__dirname, '..');
const { version } = require('../package.json');
const notes = require('../site/notes.json');
const { sections: HELP, keys } = new Function(`${fs.readFileSync(path.join(root, 'renderer/help.js'), 'utf8')};return{sections:HELP_SECTIONS,keys:helpKeysHTML()};`)();
const SITE = 'mastersymp.github.io/msp-stage-m';
const NAME = `MSP StageM ${version}`;
const month = new Date(`${notes[`v${version}`].date}T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const b64 = (p) => fs.readFileSync(path.join(root, p)).toString('base64');

/* ---------- Screenshots ---------- */
async function shots(browser, url) {
  const S = {};
  const open = async (o = {}) => {
    const ctx = await browser.newContext({ viewport: { width: o.w || 1400, height: o.h || 860 }, deviceScaleFactor: o.dpr || 1.6, colorScheme: 'dark', hasTouch: !!o.touch, acceptDownloads: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { throw e; });
    await p.addInitScript(() => { if (!localStorage.getItem('msp.stagem.prefs.v1')) localStorage.setItem('msp.stagem.prefs.v1', JSON.stringify({ splash: false, checkUpdates: false, seenHelp: true })); });
    await p.goto(url); await p.waitForTimeout(900);
    return p;
  };
  const calm = (p) => p.evaluate(() => { document.querySelector('#toast').hidden = true; document.activeElement.blur(); });
  const snap = async (p, name, sel, clip) => {
    await calm(p); await p.waitForTimeout(350);
    const o = { type: 'jpeg', quality: 84 };
    const buf = sel ? await p.locator(sel).screenshot(o) : await p.screenshot({ ...o, clip });
    S[name] = `data:image/jpeg;base64,${buf.toString('base64')}`;
  };
  const fresh = async (p, tpl) => { await p.click('#newBtn'); await p.click(`[data-tpl="${tpl}"]`); await p.waitForTimeout(400); };
  const view = async (p, v, cam) => { await p.click(`#viewSeg [data-v="${v}"]`); if (cam) await p.click(`[data-cam="${cam}"]`); await p.waitForTimeout(700); };
  const range = (p, k, v) => p.locator(`[data-vr="${k}"]`).evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const plotFile = async (p) => { await p.click('#exportBtn'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-x="json"]')]); const f = await d.path(); await p.click('#mClose'); return JSON.parse(fs.readFileSync(f, 'utf8')); };
  const openFile = async (p, plot) => { await p.setInputFiles('#importFile', { name: 'plot.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(plot)) }); await p.waitForTimeout(900); };

  const p = await open();
  await p.click('#newBtn'); await snap(p, 'new', '.modal'); await p.click('#mClose');
  await fresh(p, 'lit');
  await p.click('#autoNum'); await p.click('#tabLx'); await p.click('#autoLx'); await p.click('#tabInputs');

  // The tour: numbers sit on the parts they name.
  await calm(p); await snap(p, 'tour');
  S.marks = await p.evaluate((sels) => sels.map(([s, dx, dy]) => { const b = document.querySelector(s).getBoundingClientRect(); return [(b.x + b.width * dx) / innerWidth * 100, (b.y + b.height * dy) / innerHeight * 100]; }),
    TOUR.map((t) => t[0]));

  // Views, stage only
  await p.keyboard.press('f');
  await p.evaluate(() => { document.querySelector('.hint').style.display = 'none'; document.querySelector('.zoom').style.display = 'none'; });
  await view(p, 'a3'); await range(p, 'house', 22); await range(p, 'haze', 60); await snap(p, 'seat', '#sheetwrap'); await snap(p, 'cover', '#sheetwrap');
  await p.check('[data-vk="crowd"]'); await view(p, 'a3', 'performer'); await range(p, 'house', 45); await snap(p, 'performer', '#sheetwrap'); await p.uncheck('[data-vk="crowd"]');
  await view(p, 'm3'); await range(p, 'house', 45); await snap(p, 'orbit', '#sheetwrap');
  await view(p, 'front'); await snap(p, 'front', '#sheetwrap');
  await view(p, 'plan'); await p.keyboard.press('f'); await p.waitForTimeout(400);

  const at = (label) => p.locator('#listBody tr').filter({ has: p.locator(`input[value="${label}"]`) }).first().locator('[data-f=label]');
  const rightOf = async () => { const v = p.viewportSize(); const b = await p.locator('.viewbar').boundingBox(); return { x: b.x, y: b.y, width: v.width - b.x, height: v.height - b.y }; };
  // A selected item, from its row in the list
  await p.click('#tabMons'); await at('Wedge B').click(); await p.click('#tabItem'); await snap(p, 'item', null, await rightOf());
  await p.click('#tabInputs'); await snap(p, 'inputs', '#lists');
  await p.click('#tabLx'); await at('Back 2').click(); await p.click('#tabItem'); await snap(p, 'light', null, await rightOf());
  await p.click('#tabPlot');
  await p.selectOption('#sShape', 'curve'); await p.waitForTimeout(300); await p.click('#editStage'); await snap(p, 'shape', null, await rightOf()); await p.click('#doneShape');
  await p.click('#undoBtn');

  await p.click('#gearBtn'); await p.fill('#gQ', 'light'); await snap(p, 'library', '.modal'); await p.fill('#gQ', ''); await p.click('#mClose');
  await p.click('#exportBtn'); await p.locator('.modal').evaluate((m) => { m.style.maxHeight = 'none'; m.parentElement.style.alignItems = 'flex-start'; });
  await p.setViewportSize({ width: 1400, height: 1300 }); await snap(p, 'export', '.modal');
  await p.setViewportSize({ width: 1400, height: 860 }); await p.click('#mClose');
  await p.click('#exportBtn'); await p.click('[data-x="sq-out"]'); await snap(p, 'stageq', '.modal'); await p.click('#mClose');

  // Rider
  await p.click('[data-pane="pal"]'); await p.click('[data-pane="lists"]'); await view(p, 'rider'); await p.waitForTimeout(2500);
  const fill = (n, k, v) => p.locator(`[data-list="${n}"] [data-k="${k[1]}"][data-i="${k[0]}"]`).fill(v);
  await fill('contacts', [0, 'name'], 'Your name'); await fill('contacts', [0, 'phone'], '555 0100');
  await fill('sched', [0, 'time'], '2:00 pm'); await fill('sched', [2, 'time'], '4:00 pm'); await fill('sched', [4, 'time'], '7:00 pm');
  await p.locator('#rVer').click(); await p.waitForTimeout(2500); await snap(p, 'rider');
  await view(p, 'plan'); await p.click('[data-pane="pal"]'); await p.click('[data-pane="lists"]');

  // Photo view. The "photo" is a picture of an empty stage made in StageM, so the corners are known exactly.
  const lit = await plotFile(p);
  const W = 1500, H = 900;
  const q = await open({ w: W, h: H, dpr: 1 });
  await openFile(q, { ...lit, id: 'manualbare', items: lit.items.filter((i) => ['ramp', 'pulpit'].includes(i.t)), view: { ...lit.view, house: 75, haze: 0 } });
  await q.keyboard.press('f'); await view(q, 'a3', 'back');
  const host = await q.locator('#v3host').boundingBox();
  await q.evaluate(() => { for (const s of ['.hint', '.zoom', '.toast']) document.querySelector(s).style.display = 'none'; });
  const pic = await q.locator('#v3host').screenshot({ type: 'jpeg', quality: 90 });
  await q.context().close();
  const pts = await corners(lit, host.width, host.height);
  const withPhoto = { ...lit, id: 'manualphoto', photo: { id: 'manualphoto1', w: Math.round(host.width), h: Math.round(host.height), f35: null, pts, top: null, dark: 35, gear: false, set: true }, photoData: `data:image/jpeg;base64,${pic.toString('base64')}` };
  await openFile(p, withPhoto); await view(p, 'photo'); await p.waitForTimeout(800); await p.click('#tabPlot'); await snap(p, 'photo1', null, await rightOf());
  S.fit = await p.locator('#phFit').textContent();
  await p.click('[data-ph="place"]'); await p.waitForTimeout(1200); await snap(p, 'photo2', '#sheetwrap');

  // Rider Palette: a small band filled in step by step, with some of it placed
  await view(p, 'plan'); await p.click('#rpOpen'); await p.click('#rpWiz'); await snap(p, 'rpask', '.modal'); await p.click('#askGo');
  await p.fill('#wz_show_act', 'The Example Band'); await p.click('#wzNext');
  for (const k of ['kit', 'bassamp', 'gtramp', 'gtramp']) await p.click(`[data-q="${k}"]`);
  await p.click('#wzNext'); for (const t of ['Drum kit', 'Bass', 'Guitar amp']) await p.click(`[data-qin] >> text=${t}`);
  for (let i = 0; i < 2; i++) await p.click('[data-qin] [data-q="0"]');
  await p.locator('#mBody').evaluate((e) => { e.scrollTop = 0; }); await snap(p, 'rpstep', '.modal'); await p.click('#wzNext');
  for (let i = 0; i < 3; i++) await p.click('[data-qmon] [data-q="wedge"]');
  await p.click('#wzNext'); for (const k of ['par', 'par', 'par', 'par', 'wash', 'wash']) await p.click(`[data-q="${k}"]`);
  await p.click('.wsteps button:last-child'); await p.click('#wzNext'); await snap(p, 'rpcheck', '.modal'); await p.click('#rvSave');
  await fresh(p, 'indoor');
  await p.click('[data-pane="insp"]'); await p.click('[data-pane="lists"]'); await p.waitForTimeout(300);
  for (const [t, keys] of [['Drum kit', { ArrowUp: 9 }], ['Bass amp', { ArrowUp: 9, ArrowLeft: 5 }], ['Guitar amp', { ArrowUp: 9, ArrowRight: 5 }], ['Vocal', { ArrowUp: 4 }]]) {
    await p.locator('#palCats .pal', { hasText: t }).first().click(); await p.evaluate(() => document.activeElement.blur());
    for (const [k, n] of Object.entries(keys)) for (let i = 0; i < n; i++) await p.keyboard.press(`Shift+${k}`);
  }
  await p.keyboard.press('Escape'); const mid = await p.locator('#svg').boundingBox(); await p.mouse.move(mid.x + mid.width / 2, mid.y + mid.height * 0.2); for (let i = 0; i < 4; i++) await p.mouse.wheel(0, -120);
  await p.locator('#palCats').evaluate((e) => { for (; e; e = e.parentElement) e.scrollTop = 0; });
  await snap(p, 'palette'); await p.selectOption('#palPick', '');
  await p.click('[data-pane="insp"]'); await p.click('[data-pane="lists"]');

  // Saved plots
  await view(p, 'plan'); await fresh(p, 'lit'); await p.click('#saveBtn'); await fresh(p, 'band'); await p.click('#saveBtn');
  await p.click('#libBtn'); await snap(p, 'plots', '.modal'); await p.click('#mClose');
  await p.click('#tabAbout'); await p.waitForTimeout(300); const ab = await p.locator('#inspector').boundingBox(); await snap(p, 'about', null, { ...ab, height: Math.min(ab.height, 330) }); await p.click('#tabPlot');
  // Outdoors
  await p.click('#tabPlot'); await p.selectOption('#eLight', 'dusk'); await p.keyboard.press('f');
  await view(p, 'm3'); await p.locator('.hint').evaluate((e) => { e.style.display = 'none'; }); await snap(p, 'outdoor', '#sheetwrap');
  await p.context().close();

  // Phone
  const m = await open({ w: 390, h: 760, dpr: 2, touch: true });
  await fresh(m, 'lit'); await m.click('[data-pane="pal"]').catch(() => {}); await m.waitForTimeout(200);
  if (!await m.locator('#palette').isVisible()) await m.click('[data-pane="pal"]');
  await snap(m, 'phone1'); await m.click('[data-pane="lists"]'); await m.click('#tabInputs'); await snap(m, 'phone2');
  await view(m, 'a3'); await m.click('[data-pane="insp"]'); await snap(m, 'phone3');
  await m.context().close();
  return S;
}
// Where the deck's corners are in the "Back, raised" picture: the same camera as base() in renderer/view3d.js.
// main() checks the match, so a change there can't leave the example lined up wrongly.
async function corners({ stage: s, env: e }, w, h) {
  const { PerspectiveCamera, Vector3 } = await import('three');
  const deck = s.height ? parseFloat(s.height) : (s.steps + 1) * 0.17, step = s.d + s.steps * s.stepD, back = step + e.audience, cx = s.w / 2, y = Math.max(back + 1, step + s.w * 0.75);
  const need = 2 * Math.atan((s.w / 2 + 0.6) / Math.max(1.5, y - s.d)) / Math.max(0.6, w / h);
  const cam = new PerspectiveCamera(Math.min(72, Math.max(28, 2 * Math.atan(Math.tan(Math.min(2.6, need * w / h) / 2) / (w / h)) * 180 / Math.PI)), w / h, 0.1, 500);
  cam.position.set(cx, Math.max((e.rake || 0) + 2.4, deck + 1.8), y);
  cam.lookAt(cx, deck + Math.min(1.9, (e.ceil - deck) * 0.42), s.d * 0.6);
  cam.updateMatrixWorld();
  const at = (x, d) => { const v = new Vector3(x, deck, d).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
  return { FL: at(0, s.d), FR: at(s.w, s.d), BR: at(s.w, 0), BL: at(0, 0) };
}

/* ---------- The document ---------- */
const TOUR = [
  [['.brand', 0.5, 0.35], 'Logo', 'Version, updates and start-up settings.'],
  [['#plotName', 0.3, 0.5], 'Plot name', 'Click it and type.'],
  [['#venueIn', 0.1, 0], 'Indoor or outdoor', 'Changes the room settings and the 3D surroundings.'],
  [['#undoBtn', 1.05, 0], 'Undo and redo', 'Goes back through your last changes.'],
  [['#newBtn', 0.5, 0], 'New and Plots', 'Start a plot, or open one you saved.'],
  [['#gearBtn', 0.5, 0], 'Gear library', 'Change what is in the gear list.'],
  [['#saveBtn', 1.05, 0], 'Save and Import/Export', 'Keep the plot in this browser, make files from it, or open one.'],
  [['#helpBtn', 0.5, 0], 'Help', 'The guide inside the app (F1).'],
  [['#installBtn', 0.5, 0], 'Install', 'Put StageM on this device as an app. It goes away once installed.'],
  [['#panelSeg', 0.5, 0], 'Panels', 'Show or hide the gear, lists and settings, or press F for only the stage.'],
  [['#palette', 0.5, 0.05], 'Gear', 'Click an item to add it to the stage.'],
  [['#viewSeg', 0.5, 0], 'Views', 'From above, from the front, from a seat, 3D, on a photo, and the tech rider.'],
  [['#svg', 0.5, 0.5], 'The stage', 'Drag gear here. The audience is at the bottom.'],
  [['#lists', 0.55, 0.07], 'Lists', 'Inputs, monitor mixes and lighting, filled in from the plot.'],
  [['#inspector', 0.93, 0.03], 'Settings', 'The item you selected, the stage and the room, and About, with updates.'],
];
const GROUPS = { welcome: 'Getting started', install: 'Getting started', quick: 'Getting started', window: 'Getting started', views: 'Plotting', gear: 'Plotting', lists: 'Plotting', lights: 'Plotting', stage: 'Plotting', library: 'Plotting', palette: 'Plotting', photo: 'On the real stage', stageq: 'On the real stage', rider: 'Sending it out', export: 'Sending it out', files: 'Sending it out', tips: 'Reference', bugs: 'Reference', keys: 'Reference' };
const BLURB = { welcome: 'What it does, and a tour of the window', install: 'On a phone, tablet or computer, and with no internet', quick: 'Five steps from nothing to a finished rider', window: 'Panels, zoom, undo, and phones and tablets', views: '2D, 3D and the view from any seat', gear: 'Placing, turning, sizing and locking items', lists: 'Channels, stands, phantom power and mixes', lights: 'Trusses, aim, colour, beams and DMX addresses', stage: 'Shapes, steps, heights, walls and outdoors', library: 'Your own gear, and lists from a spreadsheet', palette: 'Turn a tech rider into gear to place', photo: 'Put lights where they really hang', stageq: 'Send the whole stage to your StageQ show', rider: 'Contacts, schedule, lists and drawings in one file', export: 'PDF, Word, pictures, spreadsheets, 3D and plot files', files: 'Where plots are kept, and how to move them', tips: 'Good habits, and what to do when something is off', bugs: 'What a report contains, and where it goes', keys: 'Every shortcut' };

function documentHTML(S) {
  const fig = (k, cap, cls) => `<figure class="${cls || ''}"><img src="${S[k]}" alt=""><figcaption>${cap}</figcaption></figure>`;
  const row = (list, cap, cls) => `<figure class="row ${cls || ''}"><div>${list.map(([k, t]) => `<span><img src="${S[k]}" alt="">${t ? `<b>${t}</b>` : ''}</span>`).join('')}</div>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  // Pictures that go before or after the text of a section
  const PICS = {
    install: ['', fig('about', 'Settings → About: the version, the update check and the start-up settings.', 'w60')],
    quick: ['', fig('new', 'New: blank stages, and filled-in examples to start from.', 'w70')],
    window: ['', row([['phone1', 'Gear'], ['phone2', 'Lists'], ['phone3', 'Settings, in 3D']], 'On a phone, one panel at a time opens below the stage.', 'phones')],
    views: [row([['front', 'Audience 2D'], ['seat', 'Audience 3D, My seat'], ['performer', 'Audience 3D, From the stage'], ['orbit', '3D model']], 'One plot, seen four ways.', 'four'), ''],
    gear: [fig('item', 'Wedge B is selected. The round handle turns it, the square one resizes it, and its details are on the right.'), ''],
    lists: ['', fig('inputs', 'The input list after Number channels.')],
    lights: [fig('light', 'A moving wash on the back truss. Drag the target at the end of the dashed line to aim it.'), ''],
    stage: [fig('shape', 'Dragging the stage corners. The green squares are corners, and the small dots add new ones.'), ''],
    library: ['', fig('library', 'The gear library, searching for “light”.', 'w80')],
    palette: [fig('palette', 'A band’s rider as a palette. The numbers show how many are placed and how many it asks for.'), row([['rpask', 'About the show'], ['rpstep', 'One of the steps'], ['rpcheck', 'Check the gear']], 'From a few questions to a checked list.', 'three')],
    photo: [fig('photo1', 'Step 1: the markers sit on the corners of the deck. The “photo” in these two pictures was made in StageM, to show the steps.'), fig('photo2', 'Step 2: the lights and trusses drawn where they hang.', 'w80')],
    stageq: ['', fig('stageq', 'The summary before you download the StageQ file. Read it, because it tells you what will change.', 'w80')],
    rider: [fig('rider', 'The rider in the middle, and the parts you fill in on the right.'), ''],
    export: ['', fig('export', 'Everything you can export, and the files you can bring in.', 'w60')],
    files: ['', fig('plots', 'Plots: everything saved in this browser.', 'w70')],
    tips: ['', ''],
    bugs: ['', ''],
  };
  const welcome = `<p class="lead">Plot ’em. Light ’em. Stage ’em.</p>
<p>MSP StageM is a stage plotter for bands, churches and events. You lay out the gear and the lights once, and it gives you the drawings, the lists and the tech rider.</p>
<ul><li><b>A stage plot</b> with mics, monitors, PA, band, staging and notes, indoors or outdoors.</li><li><b>Lighting</b> with trusses, aim, colour, beams and DMX addresses.</li><li><b>Views</b> from above, from the front, from any seat in 3D, and laid over a photo of the real stage.</li><li><b>Lists</b> of inputs, monitor mixes and lights that fill themselves in.</li><li><b>A tech rider</b> in PDF or Word, written from the plot.</li><li><b>MSP StageQ</b> can load the whole stage: gear, room and lights.</li></ul>
<p>It is free, runs in a browser on a computer, tablet or phone, and works with no internet after the first visit.</p>
${fig('outdoor', 'The Outdoor band example at dusk, as a 3D model.')}
<div class="tour"><h3>A tour of the window</h3><figure><div class="marked"><img src="${S.tour}" alt="">${S.marks.map(([x, y], i) => `<i style="left:${x}%;top:${y}%">${i + 1}</i>`).join('')}</div><figcaption>The Church Sunday with lights example. The numbers match the list below.</figcaption></figure>
<table class="tourlist">${TOUR.map(([, t, d], i) => `<tr><td><i>${i + 1}</i></td><th>${t}</th><td>${d}</td></tr>`).join('')}</table></div>`;
  const by = new Map(HELP.map(([k, t, h]) => [k, [t, h]]));
  by.set('welcome', ['Welcome to StageM', welcome]); by.set('keys', ['Keyboard shortcuts', `${keys}`]);
  const order = Object.keys(GROUPS);
  for (const k of by.keys()) if (!order.includes(k)) throw new Error(`build-manual: add "${k}" to GROUPS and BLURB`);
  const nn = (i) => String(i + 1).padStart(2, '0');
  const face = (family, weight, file) => `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${b64(`node_modules/${file}`)}) format('woff2')}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${NAME} User Manual</title><style>
[data-act]{display:none}
${face('Figtree', '300 900', '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2')}
${face('Plex', 600, '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2')}
@page{size:A4;margin:17mm 17mm 19mm;@bottom-left{content:"${NAME} User Manual";font:7.5pt Figtree;color:#5d5d52}@bottom-right{content:counter(page);font:7.5pt Figtree;color:#5d5d52}}
@page cover{margin:0;@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font:10pt/1.55 Figtree;color:#151510}
.cover{page:cover;width:210mm;height:297mm;background:radial-gradient(circle at 50% 32%,#2c2d17,#12120d 62%);color:#efefe6;text-align:center;position:relative;overflow:hidden;break-after:page}
.cover .top{position:absolute;top:16mm;left:18mm;right:18mm;display:flex;justify-content:space-between;align-items:center;font:600 8pt Plex;letter-spacing:3px;color:#a3a394}.cover .top img{height:14mm}
.cover .icon{position:absolute;top:42mm;left:50%;width:44mm;transform:translateX(-50%);border-radius:9mm}
.cover .kind{position:absolute;top:110mm;width:100%;font:600 10pt Plex;letter-spacing:5px;color:#d4a800}.cover h1{position:absolute;top:114mm;width:100%;margin:0;font:900 46pt/1.3 Figtree;letter-spacing:-.5px}.cover h1 em{font-style:normal;color:#7fae1e}
.cover .tag{position:absolute;top:139mm;width:100%;font-size:14pt}.cover .ver{position:absolute;top:149mm;width:100%;font-size:10pt;color:#a3a394}
.cover .pic{position:absolute;top:166mm;left:30mm;width:150mm;border-radius:3mm;border:1px solid #3a3a2e}.cover .by{position:absolute;bottom:14mm;width:100%;font:600 8pt Plex;letter-spacing:3px;color:#a3a394}.cover .bar{position:absolute;bottom:0;left:0;right:0;height:5mm;background:linear-gradient(90deg,#d4a800,#7d8f00 55%,#2e5000)}
.eyebrow{font:600 7.5pt Plex;letter-spacing:2.5px;text-transform:uppercase;color:#7d8f00;margin:0}
h2{font:900 21pt/1.2 Figtree;color:#2e5000;margin:0 0 5mm;padding-bottom:3mm;position:relative;break-after:avoid}h2 span{font:600 22pt Plex;color:#d4a800;margin-right:4mm}h2:after{content:"";position:absolute;left:0;bottom:0;width:38mm;height:1.1mm;border-radius:1mm;background:linear-gradient(90deg,#d4a800,#7d8f00 55%,#2e5000)}
h3{font:800 13pt Figtree;color:#2e5000;margin:6mm 0 2mm;break-after:avoid}h4{font:800 10.5pt Figtree;color:#2e5000;margin:5mm 0 1mm;break-after:avoid}
section{break-before:page}p{margin:0 0 2.6mm;orphans:3;widows:3}.lead{font-size:12.5pt;color:#5d5d52}ul,ol{margin:0 0 3mm;padding-left:5.5mm}li{margin:1.1mm 0;break-inside:avoid}li::marker{color:#a07f00;font-weight:700}a{color:#3f7300;text-decoration:none}
kbd,code{font:600 8pt Plex;background:#f4f4ee;border:1px solid #dcdcd0;border-radius:1mm;padding:0 1.2mm;white-space:nowrap}
figure{margin:0 0 4.5mm;break-inside:avoid}figure img{display:block;width:100%;border-radius:2mm;border:1px solid #cfcfc2}figcaption{font-size:8.5pt;color:#5d5d52;margin-top:1.6mm}p+figure,ul+figure,ol+figure{margin-top:4mm}
.w60{width:60%}.w70{width:70%}.w80{width:80%}.row>div{display:grid;gap:4mm}.row b{display:block;font-size:8.5pt;font-weight:700;margin-top:1mm}.four>div{grid-template-columns:1fr 1fr}.three>div{grid-template-columns:repeat(3,1fr);align-items:start}.phones>div{grid-template-columns:repeat(3,44mm);gap:8mm}
.tour{break-before:page}.marked{position:relative}.marked i{position:absolute;transform:translate(-50%,-50%);box-shadow:0 0 0 .5mm #12120d}.marked i,.tourlist i{display:inline-block;min-width:5.2mm;height:5.2mm;border-radius:3mm;background:#d4a800;color:#151510;font:600 7.5pt/5.2mm Plex;text-align:center}
table{width:100%;border-collapse:collapse}td,th{text-align:left;vertical-align:top;padding:1.5mm 2mm;border-bottom:1px solid #dcdcd0}tr{break-inside:avoid}.tourlist :is(td,th){padding:1.15mm 2mm}.tourlist td:first-child{width:9mm}.tourlist th{width:41mm;white-space:nowrap;font-weight:700}.keys td+td{text-align:right;white-space:nowrap}
.toc{display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:column;grid-template-rows:repeat(${Math.ceil(order.length / 2)},auto);column-gap:9mm}.toc a{display:grid;grid-template-columns:10mm 1fr;padding:2.1mm 0;border-bottom:1px solid #dcdcd0;color:#151510}.toc span{font:600 10pt Plex;color:#d4a800}.toc b{display:block;font-weight:700}.toc small{display:block;font-size:8.3pt;color:#5d5d52}
.box{background:#f1f1e8;border-radius:3mm;padding:5mm 6mm;margin-top:8mm;font-size:9.5pt;break-inside:avoid}.box p:last-child{margin:0}.box h3{margin-top:0;font-size:11pt}
</style></head><body>
<div class="cover"><div class="top"><img src="data:image/png;base64,${b64('renderer/brand/msp-short.png')}" alt=""><span>COMPUTER · TABLET · PHONE</span></div><img class="icon" src="data:image/png;base64,${b64('renderer/brand/icon-512.png')}" alt=""><div class="kind">USER MANUAL</div><h1>STAGE<em>M</em></h1><div class="tag">Plot ’em. Light ’em. Stage ’em.</div><div class="ver">${NAME}${beta ? ' beta' : ''}</div><img class="pic" src="${S.cover}" alt=""><div class="by">MASTERSYM PRODUCTIONS · ${month.toUpperCase()}</div><div class="bar"></div></div>
<p class="eyebrow">Contents</p><h2>In this manual</h2><div class="toc">${order.map((k, i) => `<a href="#${k}"><span>${nn(i)}</span><div><b>${by.get(k)[0]}</b><small>${BLURB[k]}</small></div></a>`).join('')}</div>
<div class="box"><h3>About this manual</h3><p>Written for <b>${NAME}</b>. Where it says <kbd>Ctrl</kbd>, press <kbd>⌘</kbd> on a Mac. On a phone or tablet, tap where it says click, and pinch where it says scroll.</p><p>The same guide is inside the app: click <b>? Help</b> or press <kbd>F1</kbd>. The newest manual is always on <a href="https://${SITE}/">${SITE}</a>.</p></div>
${order.map((k, i) => { const [t, h] = by.get(k), [a, b] = PICS[k] || ['', '']; return `<section id="${k}" class="${k}"><p class="eyebrow">${GROUPS[k]}</p><h2><span>${nn(i)}</span>${t}</h2>${a}${h}${b}</section>`; }).join('\n')}
</body></html>`;
}

async function main() {
  const server = await serve(path.join(root, 'dist-site'));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const S = await shots(browser, `http://127.0.0.1:${server.address().port}/app/`);
    if (!/^Good match/.test(S.fit)) throw new Error(`build-manual: the example photo doesn't line up: ${S.fit}`);
    const page = await browser.newPage();
    await page.setContent(documentHTML(S), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(root, 'site/manual/MSP-StageM-User-Manual.pdf');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
    const pages = (fs.readFileSync(out, 'latin1').match(/\/Type\s*\/Page\b/g) || []).length;
    // The front page names the version and length of the manual it links to.
    const front = path.join(root, 'site/index.html');
    fs.writeFileSync(front, fs.readFileSync(front, 'utf8').replace(/data-manual="[^"]*"/, `data-manual="${version}"`).replace(/PDF · \d+ pages/, `PDF · ${pages} pages`));
    console.log(`Built ${path.relative(root, out)}: ${pages} pages, ${(fs.statSync(out).size / 1048576).toFixed(1)} MB`);
  } finally { await browser.close(); server.close(); }
}
main().catch((e) => { console.error(e); process.exit(1); });
