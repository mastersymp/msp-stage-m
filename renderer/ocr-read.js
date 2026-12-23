// Reads the words in a picture (Tesseract), for riders that are scans or photos. Everything runs on this
// device: the files it needs come from StageM itself, and nothing about the picture is sent anywhere.
import { createWorker } from 'tesseract.js';

// files: {worker, core, lang} addresses, or langData when it's all in one page.
window.StageOcr = async (files, onStep) => {
  let fail; const failed = new Promise((_, no) => { fail = no; }); failed.catch(() => {});
  const made = createWorker(files.langData ? [{ code: 'eng', data: files.langData }] : 'eng', 1, {
    workerPath: files.worker, workerBlobURL: false, corePath: files.core, langPath: files.lang, cacheMethod: 'none', gzip: true,
    logger: (m) => onStep(m.status === 'recognizing text' ? m.progress : 0), errorHandler: (e) => fail(new Error(String(e))),
  });
  made.catch(() => {});
  return {
    async read(canvas) {
      const w = await Promise.race([made, failed]);
      const { data } = await Promise.race([w.recognize(canvas, {}, { blocks: true, text: false }), failed]), words = [];
      for (const b of data.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) for (const i of l.words) words.push({ s: i.text, conf: i.confidence, x: i.bbox.x0, w: i.bbox.x1 - i.bbox.x0, y: l.bbox.y1, h: l.bbox.y1 - l.bbox.y0 });
      return { words, conf: data.confidence || 0 };
    },
    stop() { made.then((w) => w.terminate(), () => {}); },
  };
};
