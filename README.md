# MSP StageM

*Plot ’em. Light ’em. Stage ’em.*

Stage plots, lighting, 2D and 3D audience views, and tech riders in a web app that works offline.

**[Open StageM](https://mastersymp.github.io/msp-stage-m/app/)** · [Front page](https://mastersymp.github.io/msp-stage-m/) · [User Manual (PDF)](https://mastersymp.github.io/msp-stage-m/manual/MSP-StageM-User-Manual.pdf) · [Releases](https://github.com/mastersymp/msp-stage-m/releases)

## What it does

- **Views.** Top 2D, Audience 2D, Audience 3D from any seat, and a 3D model you can move gear in.
- **Photo.** Line the plot up on a photo of the real stage, then place lights and trusses where they really hang.
- **Lights.** Fixtures, trusses, LED walls and drapes, with aim, colour, height and a DMX list.
- **Your space.** Stage and room shapes, heights, steps, colours and surroundings, indoors or out.
- **Your screen.** Drag panels to size, hide the ones you don't need, or press F for only the stage. Works on phones and tablets too.
- **Libraries.** Add, edit, import and export gear and fixtures.
- **Rider Palette.** Fill in a tech rider step by step, or upload one, and get a palette of just that gear, ready to place. StageM asks about the show first, so the steps and the blank rider (fillable PDF or Word) only cover what it needs. Uploads can be PDF, Word, Excel, CSV, text, scans or photos; pictures are read on the device. Handwritten riders may need editing.
- **Tech rider.** Filled in from the plot, with sections you can edit.
- **MSP StageQ.** Bring in the lights from a StageQ show or lighting template, place them, and send the whole stage back in one file: gear, room, lights, trusses and DMX addresses (in StageQ, **File → Open StageM Plot…**). StageQ versions without that menu item load the lights from the same file with **File → Load Lighting Template…**.
- **Help.** A How to Use guide inside the app (**? Help** or F1), and a PDF manual.
- **Exports.** PDF, Word, PNG, JPG, SVG, CSV, 3D model (GLB) and plot files (JSON).

## Install

Open [StageM](https://mastersymp.github.io/msp-stage-m/app/) and press **Install**. Chrome, Edge and Android install it straight away; on an iPad, iPhone or Safari on a Mac it shows the steps (**Share → Add to Home Screen**, or **File → Add to Dock**). It gets its own icon and window, opens with no internet, and says when there is a new version.

Plots and the gear library are kept in the browser they were made in. On Apple devices the installed app keeps its own, so it starts empty. Use **Import/Export → Plot file** to move a plot to another device.

## Develop

```bash
npm install
npm start          # build and open http://localhost:8080/app/
npm test           # quick checks of the built pages
npm run manual     # make the PDF manual again, with new screenshots
npm run test:e2e   # runs the real app in Chromium (npx playwright install chromium, once)
```

Every push to `main` runs the tests, then publishes the front page and the app to GitHub Pages.

**To put out a new version:** raise `version` in `package.json`, add its notes at the top of `site/notes.json`, and merge to `main`. People who have StageM open are offered the update, and a GitHub Release is made with the notes. Without a new version number the site still updates, but nobody is told.

**Stable and beta.** Every version is a beta until `channels.json` names it as `stable`. The app, the front page and the GitHub Release all show the Beta label from that. To make a beta stable, change `stable` to its version and merge to `main`.

## Layout

- `renderer/app.js`: the app (gear, drawing, lists, rider, exports, updates)
- `renderer/rider-palette.js`, `renderer/rider-read.js`: the Rider Palette (blank rider, wizard, review), and the part that finds gear in a rider's text
- `renderer/rider-files.js`, `renderer/pdf-read.js`, `renderer/ocr-read.js`: opening riders, with limits on size and time; the PDF reader (pdf.js, in a worker); and the picture reader (Tesseract, only loaded when a scan or photo is opened)
- `renderer/names.js`: finds a free place for every name on the plan
- `renderer/layout.js`: panel sizes, showing and hiding, and the phone and tablet layouts
- `renderer/view3d.js`: the 3D views (three.js)
- `renderer/photo.js`, `renderer/photo-match.js`: the Photo view, and the maths that works out where a photo was taken from
- `renderer/stageq.js`: reads StageQ lighting templates (`.stageqlx`, or `.stageqlights` before StageQ 1.13.1) and writes `.stageqlx` (for StageQ 1.13.0 and older, rename it to `.stageqlights`)
- `renderer/stageq-set.js`: the gear, deck and room in that file, in metres
- `renderer/stageq-models.js`: the names of the lights StageQ knows, for a light's Make and model
- `renderer/body.html`, `renderer/style.css`: layout and look, with the splash screen
- jsPDF comes from npm, so `npm audit` covers it
- `renderer/help.js`: the How to Use guide. The PDF manual prints the same text
- `tools/build-manual.js`: makes `site/manual/MSP-StageM-User-Manual.pdf`. Run `npm run manual` and commit the PDF when the guide or the look of the app changes
- `renderer/report.js`: Report a bug, with what it sends. Reports go to MSP's Google Sheet through the same Apps Script web app as StageQ's
- `renderer/web.js`: offline copy, update check, installing and sending bug reports, only in the web version
- `tools/build-renderer.js`: puts the app into one page, `renderer/index.html`
- `tools/build-web.js`, `tools/build-site.js`: the web version, and the whole GitHub Pages site
- `site/`: the front page and the version notes

Keep the browser storage names `stageplotter.draft.v1`, `stageplotter.lib.v1` and `msp.stagep.gear.v1`. Changing them would hide plots and gear people have already saved. Stage photos are kept in the browser database `msp-stagem`.

Fixture watts and DMX channel counts are typical figures. Check them against the fixture's manual.
