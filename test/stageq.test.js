'use strict';
// Gear from a rider or a library of your own is a copy of a built-in kind, and StageQ has to get that kind.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const read = (f) => fs.readFileSync(path.join(__dirname, '../renderer', f), 'utf8');
test('StageQ asks what kind a light is, never its own name for it', () => {
  assert.doesNotMatch(read('stageq.js'), /TO\[\w+\.t\]|\w\.t===/);
  assert.match(read('photo.js'), /kindOf:gearKind/);
});
