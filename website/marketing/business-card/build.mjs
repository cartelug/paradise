// Builds every file for Saidah Namusoke's business card from card.html, mockup.html and presentation.html.
//   node build.mjs                 everything
//   node build.mjs print pngs      only some stages: print, pngs, mockups, presentation, guides
// Writes to out/:
//   Saidah-Namusoke-business-card.pdf      the card to share: front and back at real size (85 x 55 mm), foil shown as finished.
//   Saidah-Namusoke-card-presentation.pdf  the design presented: mockups, both faces, finishes and specification.
//   Saidah-Namusoke-card-print.pdf         SEND TO THE PRINTER. 2 pages (front, back), 91 x 61 mm = 85 x 55 trim + 3 mm bleed,
//                                          flat colours, vector, fonts embedded. Foil areas carry their gold colour.
//   Saidah-Namusoke-card-foil-plate.pdf    the foil artwork: foil areas solid black, same size and position as the print PDF.
//   Saidah-Namusoke-card-cropmarks.pdf     the print pages on 107 x 77 mm sheets with crop marks.
//   Saidah-Namusoke-card-front.png, -back.png            print proof, trimmed, 600 dpi.
//   Saidah-Namusoke-card-front-foil.png, -back-foil.png  as finished (foil rendered), trimmed, 600 dpi.
//   Saidah-Namusoke-card-mockup-*.jpg      photographic mockups, 3840 x 2160.
//   preview-guides.png                     trim (red) and 4 mm safe area (blue).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
fs.mkdirSync(OUT, { recursive: true });
const MM = 96 / 25.4; // CSS px per mm
const STAGES = process.argv.slice(2);
const want = (s) => STAGES.length === 0 || STAGES.includes(s);
const out = (f) => path.join(OUT, f);

const srv = await serve(HERE); // CSS masks refuse file:// URLs, so the pages are served locally
const browser = await chromium.launch();
const ready = async (page) => {
  // the foil plate swaps its gold layers for black copies after load
  await page.waitForFunction(() => !document.body.classList.contains('mask') || [...document.querySelectorAll('.art.foil img.gold')].every((i) => i.src.startsWith('data:') && i.complete && i.naturalWidth > 0));
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((im) => im.decode().catch(() => {})));
  });
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`));
  if (!fonts.some((f) => f.startsWith('MTN Brighter Sans')) || !fonts.some((f) => f.startsWith('Sky Text 400'))) {
    throw new Error(`Brand fonts did not load: ${fonts.join(', ')}`);
  }
  await page.waitForTimeout(150);
};
const open = async (file, query = '', ctxOpts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 500, height: 700 }, ...ctxOpts });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { throw e; });
  await page.goto(`${srv.url}${file}${query}`);
  await ready(page);
  return { page, ctx };
};

// 1. Print PDF, foil plate and crop-marks version.
if (want('print')) {
  {
    const { page, ctx } = await open('card.html');
    await page.pdf({ path: out('Saidah-Namusoke-card-print.pdf'), preferCSSPageSize: true, printBackground: true });
    await page.evaluate(() => {
      const SLUG = 8; // mm around the bleed edge
      const style = document.createElement('style');
      style.textContent = `
        @page { size: ${91 + 2 * SLUG}mm ${61 + 2 * SLUG}mm; margin: 0; }
        .sheet { position: relative; width: ${91 + 2 * SLUG}mm; height: ${61 + 2 * SLUG}mm; background: #fff; break-after: page; }
        .sheet:last-child { break-after: auto; }
        .sheet > .side { position: absolute; left: ${SLUG}mm; top: ${SLUG}mm; break-after: auto; }
        .crop-mark { position: absolute; background: #000; }
        .slug { position: absolute; left: ${SLUG + 5}mm; bottom: 2.2mm; font: 400 5pt/1 Arial, sans-serif; color: #000; }`;
      document.head.appendChild(style);
      [...document.querySelectorAll('.side')].forEach((side, i) => {
        const sheet = document.createElement('div');
        sheet.className = 'sheet';
        side.replaceWith(sheet);
        sheet.appendChild(side);
        const trimX = [SLUG + 3, SLUG + 3 + 85], trimY = [SLUG + 3, SLUG + 3 + 55];
        const len = 5, gap = 3.2, w = 0.25; // marks start outside the 3 mm bleed
        const add = (l, t, wd, ht) => {
          const m = document.createElement('div');
          m.className = 'crop-mark';
          Object.assign(m.style, { left: `${l}mm`, top: `${t}mm`, width: `${wd}mm`, height: `${ht}mm` });
          sheet.appendChild(m);
        };
        for (const x of trimX) { add(x - w / 2, trimY[0] - gap - len, w, len); add(x - w / 2, trimY[1] + gap, w, len); }
        for (const y of trimY) { add(trimX[0] - gap - len, y - w / 2, len, w); add(trimX[1] + gap, y - w / 2, len, w); }
        const slug = document.createElement('div');
        slug.className = 'slug';
        slug.textContent = `Saidah Namusoke, Pardus Luxury Escapes. ${i === 0 ? 'Front' : 'Back'}. Trim 85 x 55 mm, bleed 3 mm.`;
        sheet.appendChild(slug);
      });
    });
    await page.pdf({ path: out('Saidah-Namusoke-card-cropmarks.pdf'), preferCSSPageSize: true, printBackground: true });
    await ctx.close();
  }
  {
    const { page, ctx } = await open('card.html', '?mask=foil');
    await page.pdf({ path: out('Saidah-Namusoke-card-foil-plate.pdf'), preferCSSPageSize: true, printBackground: true });
    await ctx.close();
  }
}

// 2. Trimmed 600 dpi PNGs: the print proof and the finished (foil) look. The mockups use the foil ones.
if (want('pngs') || (want('mockups') && !fs.existsSync(out('Saidah-Namusoke-card-front-foil.png')))) {
  for (const [suffix, query] of [['', ''], ['-foil', '?finish=foil']]) {
    const { page, ctx } = await open('card.html', query, { deviceScaleFactor: 600 / 96 });
    for (const side of ['front', 'back']) {
      const box = await page.locator(`.${side}`).boundingBox();
      await page.screenshot({ path: out(`Saidah-Namusoke-card-${side}${suffix}.png`), clip: { x: box.x + 3 * MM, y: box.y + 3 * MM, width: 85 * MM, height: 55 * MM } });
    }
    await ctx.close();
  }
}

// Foil plate thumbnails for the presentation (not print files: .cache/ is not committed).
if (want('pngs') || want('presentation')) {
  fs.mkdirSync(path.join(HERE, '.cache'), { recursive: true });
  const { page, ctx } = await open('card.html', '?mask=foil', { deviceScaleFactor: 300 / 96 });
  for (const side of ['front', 'back']) {
    const box = await page.locator(`.${side}`).boundingBox();
    await page.screenshot({ path: path.join(HERE, '.cache', `plate-${side}.png`), clip: { x: box.x + 3 * MM, y: box.y + 3 * MM, width: 85 * MM, height: 55 * MM } });
  }
  await ctx.close();
}

// 3. Photographic mockups (3840 x 2160).
if (want('mockups')) {
  for (const scene of ['hero', 'detail', 'front']) {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => { throw e; });
    await page.goto(`${srv.url}mockup.html?scene=${scene}`);
    await page.evaluate(() => Promise.all(['front', 'back'].map((s) => new Promise((ok) => { const im = new Image(); im.onload = ok; im.onerror = ok; im.src = `out/Saidah-Namusoke-card-${s}-foil.png`; }))));
    await page.waitForTimeout(400);
    await page.screenshot({ path: out(`Saidah-Namusoke-card-mockup-${scene}.jpg`), type: 'jpeg', quality: 92 });
    await ctx.close();
  }
}

// The card to share: one page per side at 85 x 55 mm, from the 600 dpi foil renders.
if (want('card')) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.setContent(`<!DOCTYPE html><html><head><base href="${srv.url}"><title>Saidah Namusoke, Pardus Luxury Escapes</title>
    <style>@page { size: 85mm 55mm; margin: 0; } * { margin: 0; } img { display: block; width: 85mm; height: 55mm; break-after: page; } img:last-child { break-after: auto; }</style></head>
    <body><img src="out/Saidah-Namusoke-card-front-foil.png" alt="Front"><img src="out/Saidah-Namusoke-card-back-foil.png" alt="Back"></body></html>`);
  await page.evaluate(() => Promise.all([...document.images].map((im) => im.decode())));
  await page.pdf({ path: out('Saidah-Namusoke-business-card.pdf'), preferCSSPageSize: true, printBackground: true });
  await ctx.close();
}

// 4. Presentation PDF (16:9 pages).
if (want('presentation') && fs.existsSync(path.join(HERE, 'presentation.html'))) {
  const { page, ctx } = await open('presentation.html', '', { viewport: { width: 1920, height: 1080 } });
  await page.evaluate(() => Promise.all([...document.images].map((im) => im.decode().catch(() => {}))));
  await page.pdf({ path: out('Saidah-Namusoke-card-presentation.pdf'), preferCSSPageSize: true, printBackground: true });
  await ctx.close();
}

// 5. Guides preview.
if (want('guides')) {
  const { page, ctx } = await open('card.html', '?guides', { deviceScaleFactor: 3, viewport: { width: 500, height: 300 } });
  await page.screenshot({ path: out('preview-guides.png'), fullPage: true });
  await ctx.close();
}

await browser.close();
srv.close();
for (const f of fs.readdirSync(OUT).sort()) console.log(`out/${f}  ${(fs.statSync(out(f)).size / 1024).toFixed(0)} KB`);
