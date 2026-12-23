// Prints the release notes of the current version, from site/notes.json, as Markdown.
'use strict';
const { version } = require('../package.json');
const entry = require('../site/notes.json')[`v${version}`];
if (!entry) { console.error(`site/notes.json has no notes for v${version}`); process.exit(1); }
console.log(`${entry.notes.map((n) => `- ${n}`).join('\n')}

Open the app: https://mastersymp.github.io/msp-stage-m/app/
\`MSP-StageM.html\` below is the whole app in one file, for a computer with no internet.`);
