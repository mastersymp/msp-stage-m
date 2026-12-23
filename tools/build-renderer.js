// Builds renderer/index.html: the whole app in one page that works offline, with the fonts,
// logos, three.js and jsPDF inside it. The web app is this page plus what build-web.js adds.
//   node tools/build-renderer.js
'use strict';
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
const b64 = (p) => fs.readFileSync(path.join(root, p)).toString('base64');
const { version } = require('../package.json');
const { stable } = require('../channels.json');

// Every new version is a beta until channels.json names it (or a later one) as the stable one.
function isBeta(v, stableVersion) {
  const a = v.split('.').map(Number), b = (stableVersion || '0.0.0').split('.').map(Number);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}
const beta = isBeta(version, stable);

const FONTS = [
  ['Figtree', '300 900', '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'],
  ['Barlow Condensed', '600', '@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2'],
  ['Barlow Condensed', '700', '@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2'],
  ['IBM Plex Mono', '600', '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2'],
];
// The page never loads or sends anything: the policy only allows what is inside it.
const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src data: blob:";

// The PDF reader (pdf.js) is large, so it isn't part of the page's own script. The web version loads it
// from its own file when a PDF is opened; the one-file copy carries it as text and runs it then.
let pdfText;
function pdfReader() {
  pdfText = pdfText || esbuild.buildSync({
    entryPoints: [path.join(root, 'renderer/pdf-read.js')], bundle: true, minify: true, format: 'iife', legalComments: 'inline', target: 'es2022', write: false,
  }).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  return pdfText;
}

function build({ pdf = true } = {}) {
  const fonts = FONTS.map(([family, weight, file]) => `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${b64(`node_modules/${file}`)}) format('woff2')}\n`).join('');
  const view3d = esbuild.buildSync({
    entryPoints: [path.join(root, 'renderer/view3d.js')], bundle: true, minify: true, format: 'iife', legalComments: 'inline', write: false,
  }).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  const app = read('renderer/app.js').replace(/\/\*@include ([\w-]+\.js)\*\//g, (_, f) => read(`renderer/${f}`))
    .split('__STAGEM_VERSION__').join(version).split('__STAGEM_BETA__').join(beta ? 'yes' : 'no');
  const body = read('renderer/body.html').split('{{SHORT}}').join(b64('renderer/brand/msp-short.png')).split('{{FULL}}').join(b64('renderer/brand/msp-logo.png'));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141410" media="(prefers-color-scheme: dark)">
<title>MSP StageM</title>
<link rel="icon" href="data:image/png;base64,${b64('renderer/brand/icon-small.png')}">
<style id="fonts">
${fonts}</style>
<style>
${read('renderer/style.css')}
</style>
</head>
<body>
${body}
<script>${read('node_modules/jspdf/dist/jspdf.umd.min.js').replace(/^\/\/# sourceMappingURL=.*$/m, '')}</script>
<script>${view3d}</script>
${pdf ? `<script type="text/plain" id="pdfRead">${pdfReader()}</script>\n` : ''}<script>
${app}</script>
</body>
</html>
`;
}

module.exports = { build, pdfReader, CSP, isBeta, beta };
if (require.main === module) {
  const html = build();
  fs.writeFileSync(path.join(root, 'renderer/index.html'), html);
  console.log(`Built renderer/index.html ${version} (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
}
