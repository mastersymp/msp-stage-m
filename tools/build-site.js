// Builds everything GitHub Pages shows into dist-site/: the front page (site/), the web app
// under app/, and the one-file offline copy.
//   node tools/build-site.js
'use strict';
const fs = require('fs');
const path = require('path');
const { build } = require('./build-renderer');
require('./build-web');

const root = path.join(__dirname, '..');
const out = path.join(root, 'dist-site');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'site'), out, { recursive: true });
fs.cpSync(path.join(root, 'dist-web'), path.join(out, 'app'), { recursive: true });
fs.copyFileSync(path.join(root, 'renderer/brand/icon-256.png'), path.join(out, 'assets/icon-256.png'));
fs.copyFileSync(path.join(root, 'channels.json'), path.join(out, 'channels.json'));
fs.writeFileSync(path.join(out, 'MSP-StageM.html'), build());
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Built the site into dist-site/');
