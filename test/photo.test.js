'use strict';
// The Photo view's maths: from marked stage corners back to where the photo was taken, and where lights are.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '../renderer/photo-match.js'), 'utf8');
const Cam = new Function(`${src};return StageCam`)();

const W = 10, D = 6, H = 0.8, w = 4000, h = 3000;
const box = { x0: 0, y0: 0, x1: W, y1: D };
const corners = [[0, D, H], [W, D, H], [W, 0, H], [0, 0, H]].map(([x, y, z]) => ({ x, y, z }));
const tops = [[0, 0, H + 4], [W, 0, H + 4]].map(([x, y, z]) => ({ x, y, z }));
// x, y, z, yaw, pitch, roll, ln(focal length in pixels)
const shots = {
  'from the middle of the room': [5, 16, 2.6, 0, -0.05, 0, Math.log(3000)],
  'from one side, a little tilted': [1.5, 15, 3.4, 0.25, -0.08, 0.03, Math.log(2900)],
};
const marked = (cam, pts, off = 0) => pts.map((p, i) => { const q = Cam.project(cam, p); return { ...p, u: q.x + off * (i % 2 ? 1 : -1), v: q.y + off * (i % 3 ? 1 : -1) }; });
const light = { x: 3, y: 2, z: 4.6 };
const placed = (cam, truth) => { const q = Cam.project(truth, light); return Cam.plane(Cam.ray(cam, q.x, q.y), 'y', light.y); };
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

for (const [name, q] of Object.entries(shots)) {
  const truth = Cam.camera(q, w, h);
  test(`a photo ${name} puts a light where it is`, () => {
    const cam = Cam.solve(marked(truth, corners), w, h, { box, z: H });
    assert.ok(cam.ok);
    assert.ok(gap(placed(cam, truth), light) < 0.05);
  });
  test(`slightly misplaced markers ${name} still land close with a known height`, () => {
    const cam = Cam.solve(marked(truth, [...corners, ...tops], 4), w, h, { box, z: H });
    assert.ok(cam.ok);
    assert.ok(gap(placed(cam, truth), light) < 0.15);
  });
}

test('markers that cannot be a stage are not called a match', () => {
  const bad = [[500, 500], [3500, 2500], [3500, 500], [500, 2500]].map(([u, v], i) => ({ ...corners[i], u, v }));
  assert.equal(Cam.solve(bad, w, h, { box, z: H }).ok, false);
});

test('a light dropped near a truss lands on it', () => {
  const cam = Cam.camera(shots['from the middle of the room'], w, h);
  const q = Cam.project(cam, light);
  const p = Cam.along(Cam.ray(cam, q.x, q.y), { x: 1, y: 2, z: 4.6 }, { x: 9, y: 2, z: 4.6 });
  assert.ok(gap(p, light) < 0.001);
});
