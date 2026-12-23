// Builds renderer/index.html: the whole app in one page that works offline, with the fonts,
// logos, three.js and jsPDF inside it. The web app is this page plus what build-web.js adds.
//   node tools/build-renderer.js
'use strict';
const fs = require('fs');
const os = require('os');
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

// Readers for PDFs and pictures are large, so they aren't part of the page's own script. The web version loads
// them from files of their own when they're needed; the one-file copy carries them as text.
const once = (fn) => { let v; return () => v || (v = fn()); };
const bundle = (file, alias = {}) => esbuild.buildSync({ entryPoints: [path.join(root, file)], bundle: true, minify: true, format: 'iife', platform: 'browser', legalComments: 'inline', target: 'es2022', write: false, logLevel: 'error', alias }).outputFiles[0].text;
// pdf.js unpacks a compressed part of a PDF whatever its size. A tiny file can hold gigabytes, so it stops at 150 MB.
const pdfReader = once(() => {
  let src = fs.readFileSync(require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs'), 'utf8');
  for (const [from, to] of [
    ['    let size = this.minBufferLength;\n', '    if (requested > 1.5e8) throw new Error("Too large");\n    let size = this.minBufferLength;\n'],
    ['        totalLength += chunk.byteLength;\n', '        totalLength += chunk.byteLength;\n        if (totalLength > 1.5e8) { reader.cancel().catch(() => {}); throw new Error("Too large"); }\n'],
  ]) { if (src.split(from).length !== 2) throw new Error(`build: pdf.js has changed, check the size limit (${from.trim()})`); src = src.split(from).join(to); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stagem-')), file = path.join(dir, 'pdf.worker.mjs');
  try { fs.writeFileSync(file, src); return bundle('renderer/pdf-read.js', { 'pdfjs-dist/legacy/build/pdf.worker.mjs': file }); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
const OCR = { 'worker.min.js': 'tesseract.js/dist/worker.min.js', 'tesseract-core-simd-lstm.wasm.js': 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'eng.traineddata.gz': '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  'jbig2_nowasm_fallback.js': 'pdfjs-dist/wasm/jbig2_nowasm_fallback.js', 'openjpeg_nowasm_fallback.js': 'pdfjs-dist/wasm/openjpeg_nowasm_fallback.js' };
// {file name: contents} of everything needed to read pictures
const ocrFiles = once(() => ({ 'ocr-read.js': bundle('renderer/ocr-read.js'), ...Object.fromEntries(Object.entries(OCR).map(([k, p]) => [k, fs.readFileSync(path.join(root, 'node_modules', p))])) }));

// The one-file copy, for trying a version before it goes out.
function oneFile() {
  const ocr = ocrFiles(), text = (id, t) => `<script type="text/plain" id="${id}">${String(t).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}</script>\n`;
  const more = text('pdfRead', pdfReader()) + text('ocrRead', ocr['ocr-read.js']) + text('ocrWorker', `${ocr['tesseract-core-simd-lstm.wasm.js']};\n${ocr['worker.min.js']}`) + text('ocrLang', ocr['eng.traineddata.gz'].toString('base64'));
  const csp = CSP.replace("script-src 'unsafe-inline'", "script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:") + ' worker-src blob:;';
  let html = build();
  for (const [from, to] of [[CSP, csp], ['<script>\n(function(){', more + '<script>\n(function(){']]) { if (html.split(from).length !== 2) throw new Error(`build: expected exactly one ${JSON.stringify(from.slice(0, 40))}`); html = html.split(from).join(to); }
  return html;
}

function build() {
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
<script>
${app}</script>
</body>
</html>
`;
}

module.exports = { build, oneFile, pdfReader, ocrFiles, CSP, isBeta, beta };
if (require.main === module) {
  const html = oneFile();
  fs.writeFileSync(path.join(root, 'renderer/index.html'), html);
  console.log(`Built renderer/index.html ${version} (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
}
