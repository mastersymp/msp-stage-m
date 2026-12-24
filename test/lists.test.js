'use strict';
// The lists in exports: long text is wrapped without losing a letter, and rows are shared over pages.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const app = fs.readFileSync(path.join(__dirname, '../renderer/app.js'), 'utf8');
const cut = (from, to) => app.slice(app.indexOf(from), app.indexOf(to, app.indexOf(from)));
const { wrapLines, flowLists, S } = new Function(`${cut('function wrapLines(', '/* The lists on paper')}${cut('function flowLists(', 'function drawLists(')};return{wrapLines,flowLists,S:{title:17,row:18,line:12,titleH:27,gap:14}}`)();
const ruler = () => { const c = { n: 0, measureText(s) { c.n++; let w = 0; for (const ch of s) w += /[ilI.,' ]/.test(ch) ? 3 : /[mwMW]/.test(ch) ? 11 : 7; return { width: w }; } }; return c; };

test('lines fit, and no letter is lost', () => {
  for (const t of ['', 'Kick', 'Tape on the head is dampening', 'x'.repeat(500), `see ${'ab'.repeat(90)} then go`, 'one\ntwo\r\nthree', '  spaces   inside ', '🎤'.repeat(60), 'W']) {
    for (const max of [5, 40, 97, 300]) {
      const c = ruler(), lines = wrapLines(c, t, max);
      assert.equal(lines.join('').replace(/\s/g, ''), t.replace(/\s/g, ''));
      for (const l of lines) assert.ok(c.measureText(l).width <= max || [...l].length === 1, `${l} in ${max}`);
    }
  }
  assert.deepEqual(wrapLines(ruler(), 'aa bb cc', 38), ['aa bb', 'cc']);
});

test('a very long word is quick to wrap', () => {
  const c = ruler(); const lines = wrapLines(c, 'x'.repeat(10000), 350);
  assert.equal(lines.length, 200);
  assert.ok(c.n < 200 * 16, `${c.n} measurements`);
});

test('every line of every row is on a page once, and nothing runs off a page', () => {
  const row = (n) => ({ n, cells: [] });
  for (const sizes of [[1], Array(200).fill(2), [1, 400, 1], [44, 45, 46, 90, 3], Array(30).fill(1)]) {
    const secs = [{ title: 'A', head: row(1), rows: sizes.map(row) }, { title: 'B', head: row(1), rows: sizes.map(row) }];
    const H = 538, { cols } = flowLists(secs, H, S), seen = new Map();
    for (const col of cols) for (const o of col) {
      if (o.title) continue;
      assert.ok(o.y + S.row + (o.to - o.from - 1) * S.line <= H + 0.01, 'inside the page');
      if (!secs.some((s) => s.head === o.r)) { assert.equal(o.from, seen.get(o.r) || 0); seen.set(o.r, o.to); }
    }
    for (const s of secs) for (const r of s.rows) assert.equal(seen.get(r), r.n);
    assert.ok(cols.every((c) => c.length > 2), 'no empty pages');
  }
});

test('columns too low for a heading and a row still end, with every line placed', () => {
  const row = (n) => ({ n, cells: [] });
  for (const H of [0, 20, 63, 64, 80, 100, 130]) for (const n of [1, 2, 3, 7]) {
    const s = { title: 'A', head: row(1), rows: Array.from({ length: 12 }, () => row(n)) }, { cols } = flowLists([s], H, S);
    const lines = cols.flat().filter((o) => o.r && o.r !== s.head).reduce((a, o) => a + o.to - o.from, 0);
    assert.equal(lines, 12 * n, `${H} high, ${n} lines`);
  }
});
