// Reads PDFs (pdf.js), for turning a tech rider into gear. It runs as a worker of its own, so the page never
// freezes, and stopping it gives all its memory back. It is only loaded when someone opens a PDF.
//   {id, open: ArrayBuffer} -> {id, fields: {name: value}, pages: [[{s, x, y, w, h}, ...], ...], bare: [page numbers that are only a picture]}
//   {id, page: number}      -> {id, bitmap}: that page as a picture, for reading a scan
//   {id, tick: true} in between says it is still working.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as worker from 'pdfjs-dist/legacy/build/pdf.worker.mjs';

globalThis.pdfjsWorker = worker;
const MAX_PAGES = 60, MAX_WORDS = 40000, MAX_PIXELS = 6e7;
const { paintImageXObject, paintInlineImageXObject, paintImageMaskXObject } = pdfjs.OPS;

class Canvases {
  create(w, h) { const canvas = new OffscreenCanvas(w, h); return { canvas, context: canvas.getContext('2d') }; }
  reset(c, w, h) { c.canvas.width = w; c.canvas.height = h; }
  getNoAlphaContext(canvas) { return canvas.getContext('2d', { alpha: false }); }
  destroy(c) { c.canvas.width = c.canvas.height = 0; c.canvas = c.context = null; }
}
class NoFilters { addFilter() { return 'none'; } addHCMFilter() { return 'none'; } addAlphaFilter() { return 'none'; } addLuminosityFilter() { return 'none'; } addKnockoutFilter() { return 'none'; } addHighlightHCMFilter() { return 'none'; } addSelectionHCMFilter() { return 'none'; } createSelectionStyle() { return null; } destroy() {} }

let doc = null;
async function open(data, tick) {
  doc = await pdfjs.getDocument({
    data: new Uint8Array(data), disableFontFace: true, useSystemFonts: false, verbosity: 0, maxImageSize: MAX_PIXELS, isOffscreenCanvasSupported: false,
    // Some scans use compression that needs extra code. The web version has it beside the OCR files.
    useWasm: false, wasmUrl: self.name || null, CanvasFactory: Canvases, FilterFactory: NoFilters,
  }).promise;
  const fields = {}, pages = [], bare = []; let left = MAX_WORDS;
  for (let n = 1; n <= Math.min(doc.numPages, MAX_PAGES); n++) {
    tick();
    const page = await doc.getPage(n), view = page.getViewport({ scale: 1 }), words = [];
    for (const a of (await page.getAnnotations()).slice(0, 3000)) if (a.fieldName && a.fieldType) fields[a.fieldName] = String(Array.isArray(a.fieldValue) ? a.fieldValue.join(', ') : a.fieldValue == null ? '' : a.fieldValue).slice(0, 4000);
    const reader = page.streamTextContent().getReader();
    for (;;) {
      const { value, done } = await reader.read(); if (done) break;
      for (const i of value.items) if (i.str && i.str.trim() && left-- > 0) { const [x, y] = view.convertToViewportPoint(i.transform[4], i.transform[5]); words.push({ s: i.str.slice(0, 400), x, y, w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || i.height || 10 }); }
      if (left <= 0) { reader.cancel(new Error('enough')).catch(() => {}); break; }
    }
    pages.push(words);
    if (words.length < 4 && left > 0) { const { fnArray } = await page.getOperatorList(); if (fnArray.some((f) => f === paintImageXObject || f === paintInlineImageXObject || f === paintImageMaskXObject)) bare.push(n); }
    if (left <= 0) break;
  }
  return { fields, pages, bare, more: doc.numPages > pages.length };
}
async function picture(n) {
  const page = await doc.getPage(n), v = page.getViewport({ scale: 1 }), scale = Math.min(2400 / Math.min(v.width, v.height), 3300 / Math.max(v.width, v.height)), viewport = page.getViewport({ scale });
  const canvas = new OffscreenCanvas(Math.max(1, Math.round(viewport.width)), Math.max(1, Math.round(viewport.height)));
  await page.render({ canvas, viewport, background: '#fff' }).promise;
  page.cleanup();
  return { bitmap: canvas.transferToImageBitmap() };
}
self.onmessage = async ({ data: { id, open: file, page } }) => {
  try {
    const out = file ? await open(file, () => self.postMessage({ id, tick: true })) : await picture(page);
    self.postMessage({ id, ...out }, out.bitmap ? [out.bitmap] : []);
  } catch (e) { self.postMessage({ id, error: e && e.name === 'PasswordException' ? 'password' : String((e && e.message) || e) }); }
};
