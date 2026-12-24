'use strict';
// Names on the plan: each takes the free place nearest to its usual one, and crowded plans stay quick.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '../renderer/names.js'), 'utf8');
const { nameWidth, placeNames, placesAround, gearBoxes } = new Function(`${src};return{nameWidth,placeNames,placesAround,gearBoxes};`)();
const F = 18;
const name = (t, x, y, e = 15) => ({ w: nameWidth(t, F), h: F, at: placesAround(x, y, e, e, nameWidth(t, F), F) });
const touch = (n, a, m, b) => Math.abs(a[0] - b[0]) < (n.w + m.w) / 2 && Math.abs(a[1] - b[1]) < (n.h + m.h) / 2;

test('a name with room stays under its gear', () => {
  const n = name('Vox', 100, 100);
  assert.equal(placeNames([n], gearBoxes(100, 100, 30, 30, 0, 9), null)[0], n.at[0]);
});

test('names keep off each other and off the gear beside them', () => {
  const pts = [[0, 0], [40, 10], [80, 0], [20, 45], [60, 50], [0, 90], [45, 95]];
  const names = pts.map(([x, y], i) => name(`Tom mic ${i}`, x, y, 10));
  const gear = pts.flatMap(([x, y]) => gearBoxes(x, y, 20, 20, 0, 9));
  const at = placeNames(names, gear, null);
  for (let i = 0; i < names.length; i++) {
    for (let j = 0; j < i; j++) assert.ok(!touch(names[i], at[i], names[j], at[j]), `${i} and ${j}`);
    for (const g of gear) assert.ok(!touch(names[i], at[i], { w: g.x1 - g.x0, h: g.y1 - g.y0 }, [(g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2]), `${i} covers gear`);
  }
});

test('a name moves back inside the page', () => {
  const n = name('Main speaker right', 95, 50);
  const a = placeNames([n], [], { x0: 0, x1: 140, y0: 0, y1: 200 })[0];
  assert.ok(a[0] + n.w / 2 <= 140);
});

test('the pieces of a long turned truss cover its line, not the whole square around it', () => {
  const b = gearBoxes(0, 0, 400, 30, 45, 1);
  assert.ok(b.length > 5);
  assert.ok(!b.some((o) => o.x0 < 100 && o.x1 > 100 && o.y0 < -100 && o.y1 > -100));
});

test('a very crowded plan is still quick, and every name gets a place', () => {
  const names = Array.from({ length: 2000 }, (_, i) => name('x'.repeat(i % 50 ? 12 : 3000), (i * 7) % 300, (i * 13) % 200));
  const t = Date.now(), at = placeNames(names, [], null);
  assert.ok(at.every(Boolean));
  assert.ok(Date.now() - t < 2000, `${Date.now() - t} ms`);
});
