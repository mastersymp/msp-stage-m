// Reads PDFs (pdf.js), for turning a tech rider into gear. It's its own file because it's large:
// the app only loads it when someone opens a PDF. The worker is bundled in, so there is one file to keep offline.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.min.mjs';
import * as worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs';

globalThis.pdfjsWorker = worker;

// -> {fields: {name: value}, pages: [[{s, x, y, w, h}, ...], ...]}; y grows downwards.
window.StagePdfRead = async (data) => {
  const task = pdfjs.getDocument({ data, isEvalSupported: false, useSystemFonts: true, disableFontFace: true, stopAtErrors: false, verbosity: 0 });
  const doc = await task.promise;
  try {
    const fields = {}, pages = [];
    for (let n = 1; n <= Math.min(doc.numPages, 60); n++) {
      const page = await doc.getPage(n), view = page.getViewport({ scale: 1 });
      for (const a of await page.getAnnotations()) if (a.fieldName && a.fieldType) fields[a.fieldName] = Array.isArray(a.fieldValue) ? a.fieldValue.join(', ') : a.fieldValue == null ? '' : String(a.fieldValue);
      const { items } = await page.getTextContent();
      pages.push(items.filter((i) => i.str && i.str.trim()).map((i) => {
        const [x, y] = view.convertToViewportPoint(i.transform[4], i.transform[5]);
        return { s: i.str, x, y, w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || i.height || 10 };
      }));
    }
    return { fields, pages, more: doc.numPages > 60 };
  } finally { await task.destroy(); }
};
