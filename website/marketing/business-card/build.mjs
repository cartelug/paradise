// Builds the print files for Saidah Namusoke's business card from card.html.
//   node build.mjs
// Writes to out/:
//   Saidah-Namusoke-card-print.pdf      2 pages (front, back), 91 x 61 mm: 85 x 55 mm trim + 3 mm bleed. Send this to the printer.
//   Saidah-Namusoke-card-cropmarks.pdf  the same two pages on 107 x 77 mm sheets with crop marks, for printers who ask for marks.
//   Saidah-Namusoke-card-front.png / -back.png   trimmed, 600 dpi (2008 x 1299 px), for screens and approvals.
//   preview-guides.png                  both sides with the trim (red) and 4 mm safe area (blue) shown.
//   Saidah-Namusoke-card-mockup.jpg     presentation of both printed sides on a table (from mockup.html).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
fs.mkdirSync(OUT, { recursive: true });
const url = pathToFileURL(path.join(HERE, 'card.html')).href;
const MM = 96 / 25.4; // CSS px per mm
const DPI = 600;

const browser = await chromium.launch();
const ready = async (page) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((im) => im.decode().catch(() => {})));
  });
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`));
  if (!fonts.some((f) => f.startsWith('MTN Brighter Sans')) || !fonts.some((f) => f.startsWith('Sky Text 400'))) {
    throw new Error(`Brand fonts did not load: ${fonts.join(', ')}`);
  }
};

// 1. Print PDF with bleed.
{
  const page = await browser.newPage();
  await page.goto(url);
  await ready(page);
  await page.pdf({ path: path.join(OUT, 'Saidah-Namusoke-card-print.pdf'), preferCSSPageSize: true, printBackground: true });

  // 2. The same sides on larger sheets with crop marks at the trim, outside the bleed.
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
    const sides = [...document.querySelectorAll('.side')];
    sides.forEach((side, i) => {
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
      for (const x of trimX) {
        add(x - w / 2, trimY[0] - gap - len, w, len);
        add(x - w / 2, trimY[1] + gap, w, len);
      }
      for (const y of trimY) {
        add(trimX[0] - gap - len, y - w / 2, len, w);
        add(trimX[1] + gap, y - w / 2, len, w);
      }
      const slug = document.createElement('div');
      slug.className = 'slug';
      slug.textContent = `Saidah Namusoke, Pardus Luxury Escapes. ${i === 0 ? 'Front' : 'Back'}. Trim 85 x 55 mm, bleed 3 mm.`;
      sheet.appendChild(slug);
    });
  });
  await page.pdf({ path: path.join(OUT, 'Saidah-Namusoke-card-cropmarks.pdf'), preferCSSPageSize: true, printBackground: true });
  await page.close();
}

// 3. Trimmed 600 dpi PNGs of each side.
{
  const ctx = await browser.newContext({ deviceScaleFactor: DPI / 96, viewport: { width: 500, height: 700 } });
  const page = await ctx.newPage();
  await page.goto(url);
  await ready(page);
  for (const [name, sel] of [['front', '.front'], ['back', '.back']]) {
    const box = await page.locator(sel).boundingBox();
    await page.screenshot({
      path: path.join(OUT, `Saidah-Namusoke-card-${name}.png`),
      clip: { x: box.x + 3 * MM, y: box.y + 3 * MM, width: 85 * MM, height: 55 * MM },
    });
  }
  await ctx.close();
}

// 4. Preview with trim and safe-area guides.
{
  const ctx = await browser.newContext({ deviceScaleFactor: 3, viewport: { width: 500, height: 700 } });
  const page = await ctx.newPage();
  await page.goto(`${url}?guides`);
  await ready(page);
  await page.screenshot({ path: path.join(OUT, 'preview-guides.png'), fullPage: true });
  await ctx.close();
}

// 5. Presentation mockup of both printed sides (uses the PNGs above), 3600 x 2400 px.
{
  const ctx = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1800, height: 1200 } });
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(path.join(HERE, 'mockup.html')).href);
  await page.evaluate(() => Promise.all(['front', 'back'].map((s) => new Promise((ok) => {
    const im = new Image(); im.onload = ok; im.onerror = ok; im.src = `out/Saidah-Namusoke-card-${s}.png`;
  }))));
  await page.screenshot({ path: path.join(OUT, 'Saidah-Namusoke-card-mockup.jpg'), type: 'jpeg', quality: 92 });
  await ctx.close();
}

await browser.close();
for (const f of fs.readdirSync(OUT).sort()) console.log(`out/${f}  ${(fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0)} KB`);
