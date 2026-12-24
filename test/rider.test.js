'use strict';
// Reading tech riders: what counts as gear, how many, and what it looks like on the plot.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const R = new Function(`${fs.readFileSync(path.join(__dirname, '../renderer/rider-read.js'), 'utf8')};return RiderRead`)();
const app = fs.readFileSync(path.join(__dirname, '../renderer/app.js'), 'utf8');
const read = (t) => R.fromRows(R.textRows(t));
const brief = (o) => o.items.filter((i) => i.state !== 'off').map((i) => `${i.qty} ${i.name} ${i.base}`);

test('counts are read the ways people write them, and sizes are not counts', () => {
  for (const [t, qty, rest] of [['4 x SM58', 4, 'SM58'], ['4x SM58', 4, 'SM58'], ['(2) DI boxes', 2, 'DI boxes'], ['Wedges x 4', 4, 'Wedges'], ['Chair: 4', 4, 'Chair'], ['a pair of wedges', 2, 'wedges'], ['two chairs', 2, 'chairs'], ['2 x 10ft truss', 2, '10ft truss'], ['- 3 towers', 3, 'towers']]) { const q = R.qtyOf(t); assert.deepEqual([q.qty, q.rest], [qty, rest], t); }
  for (const t of ['16 channel snake', '8x8 riser', '2 x 2m riser', '100 amp supply', '4x12 cab', '15" wedge']) assert.equal(R.qtyOf(t).qty, 1, t);
});

test('sizes come out in metres, and speaker counts are left alone', () => {
  assert.deepEqual(R.sizeOf("8' x 8' x 1'", 'riser'), { w: 2.44, h: 2.44, tall: 0.3 });
  assert.deepEqual(R.sizeOf('2.4 x 1.2', 'riser'), { w: 2.4, h: 1.2 });
  assert.deepEqual(R.sizeOf('4 x 2.25 m', 'ledwall'), { w: 4, tall: 2.25 });
  assert.deepEqual(R.sizeOf('4x12', 'gtramp'), {});
});

test('every guess is an item the app has', () => {
  const keys = new Set([...app.matchAll(/^L?T\('(\w+)'/gm)].map((m) => m[1]));
  const src = fs.readFileSync(path.join(__dirname, '../renderer/rider-read.js'), 'utf8');
  for (const [, k] of src.matchAll(/\/, '(\w+)', '\w+'\]/g)) assert.ok(keys.has(k), k);
  for (const k of Object.values(R.FALLBACK)) assert.ok(keys.has(k), k);
});

test('a rider typed as text', () => {
  const o = read(`THE RIVER LANTERNS
MONITORS
4 x wedges (15" preferred)
BACKLINE
- 1x Drum kit (Yamaha or similar) 22" kick, 12" rack tom, 16" floor tom
- Fender Twin Reverb
- 6 x XLR cables
- Drum riser 8' x 8' x 1'
INPUT LIST
1   Kick        Beta 52     Short boom
2   Bass        DI
LIGHTING
8x LED PAR cans
No strobe lights please.
HOSPITALITY
1 table and 6 chairs`);
  assert.equal(o.act, 'THE RIVER LANTERNS');
  assert.deepEqual(brief(o), ['1 Kick inst', '1 Bass di', '4 Wedges wedge', '1 Drum kit kit', '1 Fender Twin Reverb gtramp', '8 LED PAR cans par', '1 Drum riser riser']);
  assert.deepEqual([o.items[0].ch, o.items[0].make, o.items[0].stand], ['1', 'Beta 52', 'Short boom']);
  assert.match(o.text.hosp, /6 chairs/);
});

test('sentences give gear to check, and "do not" is never ticked', () => {
  const o = read('The venue should supply four monitor wedges and one drum riser. Please do not use a hazer.');
  assert.deepEqual(brief(o), ['4 Monitor wedges wedge', '1 Drum riser riser']);
  assert.ok(o.items.every((i) => i.state !== 'sure'));
});

test('PDF words become rows by where they sit, with empty cells kept', () => {
  const at = (s, x, y, h = 10) => ({ s, x, y, w: s.length * 5, h });
  const page = [at('Input list', 40, 40, 14), at('Ch', 40, 60), at('Source', 80, 60), at('Mic', 200, 60), at('Stand', 300, 60), at('48V', 380, 60),
    at('1', 42, 80), at('Kick in', 80, 80), at('Beta 91', 200, 80), at('Yes', 380, 80), at('2', 42, 100), at('Vocal', 80, 100), at('SM58', 200, 100), at('Tall', 300, 100)];
  const [a, b] = R.fromRows(R.pdfRows([page])).items;
  assert.deepEqual([a.ch, a.name, a.make, a.p48, a.stand], ['1', 'Kick in', 'Beta 91', true, '']);
  assert.deepEqual([b.base, b.stand, b.p48], ['vox', 'Tall boom', false]);
});

test('an unknown thing in a table is kept and flagged, and strange input does not break it', () => {
  const o = read('BACKLINE\nQty\tItem\tNotes\n2\tHurdy gurdy\tTuned to G');
  assert.deepEqual([o.items[0].qty, o.items[0].name, o.items[0].state], [2, 'Hurdy gurdy', 'check']);
  for (const t of ['', '\n\n', '|||', '999999 x x', '<img src=x onerror=alert(1)>', 'x'.repeat(50000), 'a 1 '.repeat(20000)]) assert.ok(Array.isArray(read(t).items));
});

test('a picture of a table is read with letters a little wrong, and lost numbers are flagged', () => {
  const at = (y, ...L) => L.map(([x, s, conf = 95]) => ({ s, x, y, w: s.length * 5, h: 10, conf }));
  const page = [...at(20, [10, 'Ch'], [60, '[nstrument'], [160, 'Mic/Dl'], [260, 'Stand']), ...at(40, [12, 'l'], [60, 'Kick'], [160, 'Beta'], [185, '52'], [260, 'Boom']), ...at(60, [60, 'Snare'], [160, 'SM57'], [260, 'Boom']), ...at(80, [12, '3'], [60, 'Vocal', 30], [160, 'SM58'], [260, 'Boom'])];
  page.scan = true; const o = R.fromRows(R.pdfRows([page]));
  const by = Object.fromEntries(o.items.map((i) => [i.name, i]));
  assert.deepEqual([by.Kick.ch, by.Kick.make, by.Kick.state], ['1', 'Beta 52', 'sure']);
  assert.match(by.Snare.why, /channel was hard to read/);
  assert.match(by.Vocal.why, /Hard to read/);
});

test('a very long rider is cut short, not read for minutes', () => {
  const from = Date.now(), o = read('2 x SM58 microphones for the singers\n'.repeat(2e5));
  assert.ok(o.cut); assert.ok(Date.now() - from < 6000);
});

test('counts in a picture survive an x that was read twice, and a lost one is flagged', () => {
  const line = (y, ...L) => L.map(([x, s]) => ({ s, x, y, w: s.length * 5, h: 10, conf: 95 }));
  const page = [...line(20, [10, 'Lighting:']), ...line(40, [10, '8'], [18, 'Xx'], [32, 'LED'], [52, 'par']), ...line(60, [10, '6'], [18, 'X'], [60, 'Strobe']), ...line(80, [10, '2'], [18, 'x'], [28, 'Blinder']), ...line(100, [28, 'Hazer'])];
  page.scan = true; const o = R.fromRows(R.pdfRows([page]));
  assert.deepEqual(o.items.map((i) => `${i.qty} ${i.name}`).sort(), ['1 Hazer', '2 Blinder', '6 Strobe', '8 LED par']);
  assert.match(o.items.find((i) => i.name === 'Hazer').why, /count was hard to read/);
});

test('gear under a heading StageM does not know, or a wrong one, is never lost', () => {
  const rows = (name) => [{ cells: [{ t: name }], big: true, sheet: true }, ...[['Qty', 'Item', 'Make'], ['4', 'Wedge monitor', 'X15'], ['8', 'LED par', ''], ['3', 'Thingummy', 'Acme']].map((c) => ({ cells: c.map((t) => ({ t })), tbl: `x${name}` }))];
  for (const name of ['Gear', 'Our stuff', 'Crew', 'Schedule', 'Misc', '']) {
    const o = R.fromRows([...R.textRows('Input list\n1 Kick - Beta 52'), ...rows(name)]);
    assert.ok(['4 Wedge monitor wedge', '8 LED par par'].every((t) => brief(o).includes(t)), `${name}: ${brief(o)}`);
    assert.ok(o.left.some((t) => /Thingummy/.test(t)), name);
  }
  const bare = R.fromRows([['4', 'Wedge monitor', 'X15'], ['2', 'Doodah', 'Acme']].map((c) => ({ cells: c.map((t) => ({ t })), tbl: 'x' }))); // no column headings
  assert.deepEqual(brief(bare), ['4 Wedge monitor wedge']); assert.equal(bare.left.length, 1);
  assert.ok(read('Backline\nMystery box').left.includes('Mystery box'));
});

test('a backing vocal is a singer, and backing tracks are playback', () => {
  for (const [source, mic, kind] of [['Backing vocal', 'SM58', 'vox'], ['Backing vox 2', '', 'vox'], ['Backing singers', '', 'vox'], ['Backing tracks', 'DI', 'playback'], ['Backing', '', 'playback'], ['Vocal tracks', '', 'playback']]) assert.equal(R.guessInput(source, mic, ''), kind, source);
});

test('a count read as a letter is a guess to check, and a tab does not name the rider', () => {
  const page = [['Monitors:'], ['Ax', 'Wedge'], ['2', 'x', 'Side', 'fill'], ['1', 'x', 'Drum', 'fill']].flatMap((l, n) => { let x = 10; return l.map((s) => { const w = { s, x, y: 20 + n * 20, w: s.length * 5, h: 10, conf: 95 }; x += w.w + 3; return w; }); });
  page.scan = true; const o = R.fromRows(R.pdfRows([page])), wedge = o.items.find((i) => /wedge/i.test(i.name));
  assert.deepEqual([wedge.qty, wedge.name, wedge.state], [4, 'Wedge', 'check']); assert.match(wedge.why, /count was hard to read/);
  assert.equal(R.fromRows([{ cells: [{ t: 'Gear' }], big: true, sheet: true }, { cells: [{ t: '4' }, { t: 'Wedge' }], tbl: 'x' }]).act, '');
});

test('a channel that is out of order in a picture is marked, and gaps are fine', () => {
  const list = (...ch) => { const page = [['Ch', 'Source', 'Mic'], ...ch.map((c, n) => [c, `Thing${n}`, 'SM57'])].flatMap((l, n) => l.map((s, k) => ({ s, x: 10 + k * 80, y: 20 + n * 20, w: s.length * 5, h: 10, conf: 95 }))); page.scan = true; return R.fromRows(R.pdfRows([page])).items.filter((i) => i.state === 'check').map((i) => i.ch); };
  assert.deepEqual(list('8', '9', '10', '1', '12'), ['11']); // only 11 fits, and it stays marked
  assert.deepEqual(list('8', '9', '10', '4', '12'), ['4']);
  assert.deepEqual(list('1', '2', '33', '4', '5'), ['3']); // 3 fits, and it stays marked;
  assert.deepEqual(list('1', '3', '7-8', '9', '20', '21'), []);
});
const scanOf = (...cells) => { const page = cells.map(([s, x, y]) => ({ s, x, y, w: s.length * 5, h: 10, conf: 95 })); page.scan = true; return R.fromRows(R.pdfRows([page])).items; };
test('two lists side by side in a picture are read one after the other, and channels do not become counts', () => {
  const L = ['Input list', '1 Kick Beta 52', '2 Snare SM57', '3 Lead vocal SM58', '4 Bass DI'], M = ['Monitors', '4 x Wedge', '1 x Drum fill', 'Lighting', '8 x LED par'];
  const items = scanOf(...L.map((s, n) => [s, 10, 20 + n * 20]), ...M.map((s, n) => [s, 300, 20 + n * 20]));
  assert.deepEqual(items.map((i) => `${i.ch || ''}|${i.qty}|${i.name}`), ['1|1|Kick', '2|1|Snare', '3|1|Lead vocal', '4|1|Bass', '|4|Wedge', '|1|Drum fill', '|8|LED par']);
});
test('in a picture, a number that may be a channel is never taken as a count without a mark', () => {
  const items = scanOf(['10 Keys L', 10, 20], ['3 Lead vocal mic', 10, 40], ['4 x Wedge', 10, 60]);
  for (const i of items) if (i.qty > 1 && !/wedge/i.test(i.name)) assert.equal(i.state, 'check', i.name);
  assert.equal(items.find((i) => /wedge/i.test(i.name)).qty, 4);
});

test('in a picture, a word read a bit too high or low stays in its row', () => {
  const page = (dy) => { const L = [['Ch', 'Source', 'Mic'], ['1', 'Kick', 'Beta52'], ['2', 'Snare', 'SM57'], ['3', 'Bass', 'DI']].flatMap((r, n) => r.map((s, k) => ({ s, x: [0, 40, 120][k], y: 50 + n * 19 + (n === 2 ? dy[k] : 0), w: s.length * 6, h: 10, conf: 90 }))); L.scan = true; return R.fromRows(R.pdfRows([L])).items.map((i) => `${i.ch} ${i.qty} ${i.name}`); };
  for (const dy of [[0, 0, 0], [5.5, 0, 0], [-6, 0, 0], [5.5, 0, 5.5], [0, 6, 0], [0, 0, -7]]) assert.deepEqual(page(dy), ['1 1 Kick', '2 1 Snare', '3 1 Bass'], String(dy));
});

// Words of a picture, laid out in rows. space is the gap between words, in letters.
const pic = (rows, space = 1, letter = 6) => { const L = rows.flatMap((r, n) => { let x = r.x || 0; return (r.t || r).split(' ').map((s) => { const i = { s, x, y: 50 + n * 19, w: s.length * letter, h: 10, conf: 95 }; x += (s.length + space) * letter; return i; }); }); L.scan = true; return L; };
const inputs = (o) => o.items.filter((i) => i.sect === 'inputs').map((i) => `${i.ch} ${i.name} / ${i.make}`);

test('in a picture, typewriter spaces do not split a name, and the mic is taken off the end', () => {
  const o = R.fromRows(R.pdfRows([pic(['Input list', '1 Kick in Beta 91', '2 Kick out D6', '3 Rack tom e904', '4 Keys L DI', '5 Trumpet MD421', '6 Lead vocal Beta 58', '7 Hi-hat KM184'], 1.6)]));
  assert.deepEqual(inputs(o), ['1 Kick in / Beta 91', '2 Kick out / D6', '3 Rack tom / e904', '4 Keys L / DI', '5 Trumpet / MD421', '6 Lead vocal / Beta 58', '7 Hi-hat / KM184']);
});

test('in a picture, a numbered list with mics is an input list, also without its heading', () => {
  const o = R.fromRows(R.pdfRows([pic(['1 Snare top SM57', '2 Kick in Beta 91', '3 Bass DI', '4 Guitar e906', '5 Lead vocal SM58'], .6)]));
  assert.deepEqual(inputs(o), ['1 Snare top / SM57', '2 Kick in / Beta 91', '3 Bass / DI', '4 Guitar / e906', '5 Lead vocal / SM58']);
  assert.equal(R.fromRows(R.pdfRows([pic(['1 Wedge', '2 Side fill', '3 Drum fill', '4 Blinder'], .6)])).items.filter((i) => i.sect === 'inputs').length, 0);
});

test('in a picture, the edge of the paper is not a count, and a lost count is flagged', () => {
  const L = pic(['Backline', '1 x Drum kit', '2 x Guitar amp', 'x Bass amp'].map((t) => ({ t, x: 60 })), .6); L.push({ s: '1', x: 10, y: 88, w: 5, h: 10, conf: 65 });
  assert.deepEqual(R.fromRows(R.pdfRows([L])).items.map((i) => `${i.qty} ${i.name} ${i.state}`), ['1 Drum kit sure', '2 Guitar amp check', '1 Bass amp check']);
});

test('in a picture, L and R stay with the name, and a missing channel is flagged', () => {
  const o = R.fromRows(R.pdfRows([pic(['Input list', '2 Bass DI', '3 Choir L KM184', '4 Snare SM57', '5 Keys DI', '7 Vocal SM58'], .6)]));
  assert.deepEqual(o.items.filter((i) => i.state === 'check').map((i) => `${i.ch} ${i.why}`), ['2 Channel 1 is missing before this one. Compare the list with the photo', '7 Channel 6 is missing before this one. Compare the list with the photo']);
  const L = pic(['Input list', '1 Bass DI', '2 Choir', '3 Snare SM57'], .6); L.push(...pic(['R KM184'], .6).map((w) => ({ ...w, x: w.x + 70, y: 88 })));
  assert.deepEqual(inputs(R.fromRows(R.pdfRows([L]))), ['1 Bass / DI', '2 Choir R / KM184', '3 Snare / SM57']);
});

test('in a picture, slips that keep coming back are put right, and a mic that was not recognised is flagged', () => {
  const o = R.fromRows(R.pdfRows([pic(['Input list', '1 Share SM57', '2 Tom ec04', '3 Tom e6o4', '4 Vocal SM58', '5 Guitar eQ06', 'Monitors', '2 x Drum £511', '1 x Side fi11'], .6)]));
  assert.deepEqual(o.items.map((i) => `${i.qty} ${i.name} / ${i.make || ''} ${i.state}`), ['1 Snare / SM57 sure', '1 Tom / e604 sure', '1 Tom / e604 sure', '1 Vocal / SM58 sure', '1 Guitar eQ06 /  check', '2 Drum fill /  sure', '1 Side fill /  sure']);
});

test('only an L or R in front of a mic goes with the name, so RE20 and R121 stay whole', () => {
  const mics = ['RE20', 'RE320', 'LCT 440', 'R121', 'R-121', 'Radial J48', 'Rode NT5', 'Line 6 XD-V75', 'Lewitt 340'];
  assert.deepEqual(inputs(read(`Input list\nCh\tSource\tMic\n${mics.map((m, i) => `${i + 1}\tGuitar\t${m}`).join('\n')}`)), mics.map((m, i) => `${i + 1} Guitar / ${m}`));
  assert.deepEqual(inputs(read('Input list\nCh\tSource\tMic\n1\tChoir\tR KM184\n2\tKeys\tL DI\n3\tOverhead\tRC414')), ['1 Choir R / KM184', '2 Keys L / DI', '3 Overhead R / C414']);
});

test('in a picture, a channel with a line of the table read as a digit is flagged, and put right where only one fits', () => {
  const at = (L) => R.fromRows(R.pdfRows([pic(['Input list', ...L], .6)])).items.map((i) => `${i.ch} ${i.state}`);
  // A list that goes on elsewhere, such as 33 and 34 after 3, is left alone.
  assert.deepEqual(at(['1 Bass DI', '2 Snare SM57', '3 Tom e604', '33 Kick D112', '34 Hat SM81']).slice(3).map((t) => t.split(' ')[0]), ['33', '34']);
  assert.deepEqual(at(['1 Bass DI', '2 Snare SM57', '3 Tom e604', '4 Tom e604', '5 Keys DI', '6 Vocal SM58', '74 Kick D112']).pop(), '74 check'); // it can be a real jump
  assert.deepEqual(at(['1 Bass DI', '2 Snare SM57', '3 Tom e604', '44 Tom e604', '5 Keys DI'])[3], '4 check');
});

test('two readings of a picture: the one that saw the whole word wins, and what only an unclear one saw is unclear', () => {
  const src = fs.readFileSync(path.join(__dirname, '../renderer/rider-files.js'), 'utf8'), from = src.indexOf('function bothWords('), both = new Function(`${src.slice(from, src.indexOf('\nasync function readPicture', from))};return bothWords`)();
  const w = (s, x, conf) => ({ s, x, y: 20, w: s.length * 10, h: 14, conf }), brief2 = (L) => L.map((i) => `${i.s} ${i.conf}`);
  assert.deepEqual(brief2(both([w('Caj', 0, 90)], [w('Cajon', 0, 96)])), ['Cajon 96']);
  assert.deepEqual(brief2(both([w('Cajon', 0, 96)], [w('Caj', 0, 90), w('Bass', 200, 92)], 59)), ['Cajon 96', 'Bass 59']);
});

test('in a picture, a row in taller letters stays in its list', () => {
  const L = pic(['Input list', '1 Kick D112', '2 Snare SM57', '3 Strings L LCT 440', '4 Strings R R121', '5 Bass Radial J48', '6 Hat NTS', '7 Vocal €935'], .6);
  for (const w of L) if (w.y === 50 + 3 * 19 || w.y === 50 + 4 * 19) w.h = 14;
  const o = R.fromRows(R.pdfRows([L])); assert.deepEqual(o.left, []);
  assert.deepEqual(inputs(o), ['1 Kick / D112', '2 Snare / SM57', '3 Strings L / LCT 440', '4 Strings R / R121', '5 Bass / Radial J48', '6 Hat / NT5', '7 Vocal / e935']);
});

test('a typed list with numbers and mics is an input list, also without a heading', () => {
  assert.deepEqual(inputs(read('1 Kick D6\n2 Snare SM57\n3 Bass DI\n4 Lead vocal SM58')), ['1 Kick / D6', '2 Snare / SM57', '3 Bass / DI', '4 Lead vocal / SM58']);
  const counts = (t) => read(t).items.map((i) => `${i.ch || ''}|${i.qty}`).sort();
  assert.deepEqual(counts('4 SM58\n5 SM57\n6 DI boxes\n7 wedges'), ['|4', '|5', '|6', '|7']);
  assert.deepEqual(counts('1 x Drum kit\n2 x Guitar amp\n3 x Wedge\n4 x SM58'), ['|1', '|2', '|3', '|4']);
  assert.deepEqual(counts('1 AKG D112\n2 Shure SM58\n3 Shure SM57\n4 Radial DI'), ['|1', '|2', '|3', '|4']);
});

const csv = new Function(`${app.slice(app.indexOf('function parseCSV('), app.indexOf('\nfunction importGear('))};return parseCSV`)();
test('tables split by tabs, commas or semicolons', () => {
  for (const s of ['\t', ',', ';']) assert.deepEqual(csv(`Ch${s}Source${s}Mic\n1${s}Kick${s}D6`), [['Ch', 'Source', 'Mic'], ['1', 'Kick', 'D6']]);
  assert.deepEqual(csv('Northline\nCh\tSource\n1\tKick, in')[2], ['1', 'Kick, in']);
  // What splits the columns splits every row alike: notes can hold any of them.
  assert.deepEqual(csv('Name,Looks like,Notes\nPar A,LED par,"a\tb\tc\td\te"')[1], ['Par A', 'LED par', 'a\tb\tc\td\te']);
  assert.deepEqual(csv('Name\tLooks like\tNotes\nPar A\tLED par\tone, two, three, four')[1], ['Par A', 'LED par', 'one, two, three, four']);
  assert.deepEqual(csv('"Name, full";Width\r\nPar A;1')[1], ['Par A', '1']);
  assert.deepEqual(csv('Name;Width\nRiser;2,5'), [['Name', 'Width'], ['Riser', '2,5']]);
});

test('in a picture, one half of a pair that lost its L or R is flagged', () => {
  const at = (...L) => R.fromRows(R.pdfRows([pic(['Input list', ...L], .6)])).items.filter((i) => i.state === 'check').map((i) => `${i.name}: ${i.why}`);
  assert.deepEqual(at('1 Kick D112', '2 Overhead C414', '3 Overhead R C414', '4 Bass DI'), ['Overhead: This may be Overhead L']);
  assert.deepEqual(at('1 Guitar e906', '2 Guitar L SM57', '3 Guitar R SM57', '4 Bass DI'), []);
});

const TYPED = ['1 Kick D6', '2 Snare SM57', '3 Bass DI', '4 Lead vocal SM58'];
const all = (o) => o.items.map((i) => `${i.ch ? `ch ${i.ch}` : `${i.qty} x`} ${i.name}`).sort();
const both = (L) => [read(L.join('\n')), R.fromRows(R.pdfRows([pic(L, .6)]))]; // typed, and in a picture

test('gear under a list without headings keeps its counts, and guessed channels are marked', () => {
  const o = read([...TYPED, '6 Wedges', '2 Hazers', '12 LED par'].join('\n'));
  assert.deepEqual(all(o), ['12 x LED par', '2 x Hazers', '6 x Wedges', 'ch 1 Kick', 'ch 2 Snare', 'ch 3 Bass', 'ch 4 Lead vocal']);
  assert.deepEqual(o.items.map((i) => i.state === 'check'), o.items.map((i) => !!i.ch));
  // 5 can be either here, so it's marked. With a mic further down it's a channel.
  assert.equal(read([...TYPED, '5 Wedges'].join('\n')).items.find((i) => i.name === 'Wedges').state, 'check');
  assert.ok(all(read([...TYPED, '5 Projector L', '6 Guitar e906'].join('\n'))).includes('ch 5 Projector L'));
  assert.equal(read(['Input list', ...TYPED, '6 Wedges'].join('\n')).items.find((i) => i.name === 'Wedges').state, 'check');
});

test('numbered headings are headings, not items', () => {
  for (const o of both(['1. Input list', ...TYPED, '5 Keys DI', '2. Monitors', '4 x Wedge', '1 x Drum fill', '3. Lighting', '8 x LED par', '2 x Hazer'])) {
    assert.deepEqual(all(o), ['1 x Drum fill', '2 x Hazer', '4 x Wedge', '8 x LED par', 'ch 1 Kick', 'ch 2 Snare', 'ch 3 Bass', 'ch 4 Lead vocal', 'ch 5 Keys']);
    assert.ok(o.items.every((i) => i.state === 'sure'));
  }
  assert.ok(all(read('Input list\n4. Keys DI\n5. Video\n6. Vocal SM58')).includes('ch 5 Video'));
});

test('a list under another heading stays a list of counts', () => {
  for (const o of both(['Backline', '1 Drum kit', '2 Guitar amp', '3 active DI', '4 passive DI', '5 stereo DI', 'Lighting', '8 LED par'])) assert.deepEqual(all(o).map((t) => t.toLowerCase()), ['1 x drum kit', '2 x guitar amp', '3 x active di', '4 x passive di', '5 x stereo di', '8 x led par']);
  assert.ok(read(['Backline', ...TYPED].join('\n')).items.every((i) => !i.ch));
});

const table = (t) => R.fromRows(csv(t).map((r) => (r.filter((x) => x.trim()).length > 1 ? { cells: r.map((x) => ({ t: x })), tbl: 'c' } : { cells: r.filter((x) => x.trim()).map((x) => ({ t: x })) })));

test('a spreadsheet without a heading row is still an input list, and a title can hold any separator', () => {
  const o = table('1,Kick,D6,Short boom\n2,Snare,SM57,\n3,Bass,DI,\n4,Keys,,\n5,Lead vocal,SM58,Tall boom\nMonitors\n4,Wedge');
  assert.deepEqual(all(o), ['4 x Wedge', 'ch 1 Kick', 'ch 2 Snare', 'ch 3 Bass', 'ch 4 Keys', 'ch 5 Lead vocal']);
  assert.deepEqual([o.items[0].make, o.items[0].stand], ['D6', 'Short boom']);
  assert.deepEqual(all(table('2,Wedge\n4,LED par\n1,Hazer')), ['1 x Hazer', '2 x Wedge', '4 x LED par']);
  assert.ok(table('1,Drum kit\n2,Guitar amp\n3,DI box\n4,SM58').items.every((i) => !i.ch));
  const t = table('The Band, tour 2026\nCh\tSource\tMic\n1\tKick\tD6\n2\tSnare\tSM57\n3\tBass\tDI');
  assert.deepEqual(t.items.map((i) => [i.ch, i.name, i.make, i.state]), [['1', 'Kick', 'D6', 'sure'], ['2', 'Snare', 'SM57', 'sure'], ['3', 'Bass', 'DI', 'sure']]);
  assert.equal(table('The Band; live\nCh,Source,Mic\n1,Kick,D6\n2,Snare,SM57').items.length, 2);
});

test('a typed list without a heading can skip channels, and a short one is marked', () => {
  const o = read('1 Kick D6\n2 Snare SM57\n4 Bass DI\n5 Lead vocal SM58');
  assert.deepEqual(all(o), ['ch 1 Kick', 'ch 2 Snare', 'ch 4 Bass', 'ch 5 Lead vocal']); assert.ok(o.items.every((i) => i.state === 'check'));
  for (const t of ['1 Kick D6\n2 Snare SM57', '9 Keys DI\n10 Guitar SM57\n11 Choir SM58']) assert.ok(read(t).items.every((i) => i.state === 'check'));
  assert.ok(read('1 Drum kit\n2 Guitar amp\n4 DI box\n8 SM58').items.every((i) => !i.ch && i.state === 'sure'));
});

test('numbered headings without a dot', () => {
  assert.deepEqual(all(read(['1 Input list', ...TYPED, '2 Monitors', '4 x Wedge', '3 Lighting', '8 LED par'].join('\n'))), ['4 x Wedge', '8 x LED par', 'ch 1 Kick', 'ch 2 Snare', 'ch 3 Bass', 'ch 4 Lead vocal']);
  assert.equal(read([...TYPED, '2 Monitors', '4 x Wedge'].join('\n')).items.find((i) => i.name === 'Monitors').state, 'check'); // a heading or a count
  assert.deepEqual(read('2 Monitors\n4 DI box\n8 LED par').items.map((i) => `${i.qty} ${i.state}`).sort(), ['2 sure', '4 sure', '8 sure']);
});

test('a mic with a stray sign in a picture is marked', () => {
  const o = R.fromRows(R.pdfRows([pic(['Input list', '1 Kick D6', '2 Snare SM&7', '3 Bass DI', '4 Lead vocal SM58'], .6)]));
  assert.deepEqual(o.items.map((i) => i.state), ['sure', 'check', 'sure', 'sure']);
});

test('huge cells in a table are read quickly', () => {
  for (const big of ['x'.repeat(40000), `${'a '.repeat(20000)}`, `1${' '.repeat(39990)}x`, 'SM58'.repeat(10000)]) {
    const t = Date.now();
    R.fromRows(Array.from({ length: 20 }, (_, i) => ({ tbl: true, cells: [{ t: String(i + 1) }, { t: big }, { t: big }] })));
    assert.ok(Date.now() - t < 2500, `${Date.now() - t} ms`);
  }
});

test('a printed copy of the form: empty notes stay empty, and makes stay with their gear', () => {
  const row = (y, ...c) => ({ y, h: 10, cells: c.map(([x, t]) => ({ x, t, w: t.length * 5 })) });
  const L = [['Band and backline'], ['Qty', 'Item', 'Make', 'model', 'Notes'], ['2', 'Guitar amp', 'Fender Twin']], X = [40, 73, 239, 266, 455];
  const rows = L.map((c, i) => row(i * 19, ...c.map((t, k) => [X[k], t])));
  rows.push({ ...row(80, [36, 'Notes']), big: true }, row(94, [40, 'Topic'], [202, 'Details']), row(105, [202, 'Side door']), row(109, [40, 'Stage and access']), row(154, [40, 'Lighting']), row(200, [40, 'Crew'], [202, 'Two loaders at 3 pm']), row(211, [202, 'One more at 5 pm']), row(246, [40, 'Hospitality']), row(292, [40, 'Other']));
  const o = R.fromRows(rows);
  assert.deepEqual(o.items.map((i) => [i.qty, i.name, i.make, i.state]), [[2, 'Guitar amp', 'Fender Twin', 'sure']]);
  assert.deepEqual(o.text, { stage: 'Side door', crew: 'Two loaders at 3 pm\nOne more at 5 pm' });
});

test("another rider's Topic table ends at the next heading", () => {
  const t = 'Topic\tDetails\nVenue\tTown Hall\nCrew\tTwo loaders', L = ['Lighting', '4 LED par', '2 Strobe', '2 Moving wash'];
  const line = (s, i) => ({ y: i * 14, h: 10, cells: s.split('\t').map((x, k) => ({ x: 40 + k * 160, w: x.length * 5, t: x })) });
  for (const head of [['Topic\tDetails', 'Venue\tTown Hall', 'Crew\tTwo loaders'], ['Topic\tDetails', 'Stage and access\tSide door', 'Lighting\tNo strobes', 'Crew\tTwo loaders'], ['Topic\tDetails', 'Stage and access', 'Sound', 'Lighting', 'Crew', 'Hospitality', 'Other']]) {
    assert.deepEqual(all(R.fromRows([...head, ...L].map(line))), ['2 x Moving wash', '2 x Strobe', '4 x LED par']);
  }
  assert.deepEqual(all(read([t, ...L].join('\n'))), ['2 x Moving wash', '2 x Strobe', '4 x LED par']);
});

test('a DI column with Yes and No stays out of the mic', () => {
  const X = [40, 90, 200, 300], rows = (gap, scan) => [['Ch', 'Source', 'Mic', 'DI'], ['1', 'Kick', 'Beta 52', 'No'], ['2', 'Bass', '', 'Yes'], ['3', 'Vocal', 'SM58', 'No']].map((r, i) => ({ y: i * 14, h: 10, scan, cells: r.map((t, k) => ({ t, x: k === 3 ? 200 + gap : X[k], w: t.length * 5 })).filter((c) => c.t) }));
  for (const scan of [false, true]) assert.deepEqual(R.fromRows(rows(80, scan)).items.map((i) => i.make), ['Beta 52', '', 'SM58']);
});
