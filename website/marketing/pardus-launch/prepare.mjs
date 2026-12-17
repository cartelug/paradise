// Prepare the launch film's inputs from the website's own sources (run from website/marketing):
//
//   node pardus-launch/prepare.mjs
//
// 1. Copies the approved pictures from website/source-assets (and the logo raster from brand/) into
//    pardus-launch/assets/pics/, untouched. Only the 5472 px gorilla master is reduced (to 3200 px, with
//    ffmpeg); nothing is ever enlarged. assets/pics/ is regenerable and stays out of git.
// 2. Reads the approved starting prices from website/src/data/offers.ts and writes assets/prices.json with
//    the nightly figure computed exactly as nightlyPrice() does (package / nights, rounded UP), so the film
//    can never show a price the site does not.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const FILM = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(FILM, '..', '..');
const REPO = path.resolve(WEB, '..');
const SA = path.join(WEB, 'source-assets');
const OUT = path.join(FILM, 'assets', 'pics');
fs.mkdirSync(OUT, { recursive: true });

const PICS = {
  'hero-1.webp': 'v42-mobile-hero-rotation/hero-1.webp',
  'hero-3.webp': 'v42-mobile-hero-rotation/hero-3.webp',
  'hero-4.webp': 'v42-mobile-hero-rotation/hero-4.webp',
  'hero-5.webp': 'v42-mobile-hero-rotation/hero-5.webp',
  'coast-desktop.png': 'v33-photographic-coast/desktop-master.png',
  'zanzibar.jpg': 'v24-photography/zanzibar-v24.jpg',
  'maldives-aerial.jpg': 'v24-photography/maldives-v24.jpg',
  'maldives-night.jpg': 'v24-photography/hero-maldives-v24.jpg',
  'seychelles.jpg': 'v24-photography/seychelles-v24.jpg',
  'dubai.jpg': 'v24-photography/dubai-v24.jpg',
  'africa.jpg': 'v24-photography/africa-v24.jpg',
  'europe.jpg': 'v24-photography/europe-v24.jpg',
  'yacht.jpg': 'v24-photography/yacht-dubai-v24.jpg',
  'cruise.jpg': 'cruise-2026-10-27/ocean-cruise-alonso-reyes.jpg',
  'win-dubai.png': 'v39-window-seat/dubai-window.png',
  'win-seychelles.png': 'v39-window-seat/seychelles-window.png',
  'win-maldives.png': 'v39-window-seat/maldives-window.png',
  'reset.png': 'travel-photographs-2026-10-25/reset.png',
  'east-africa.png': 'travel-photographs-2026-10-25/east-africa.png',
  'desert.jpg': 'v31-photography/dubai-desert.jpg',
  'founder.png': 'founder-portrait-2026-12-10/saidah-namusoke-cutout.png',
};
for (const [name, rel] of Object.entries(PICS)) fs.copyFileSync(path.join(SA, rel), path.join(OUT, name));
fs.copyFileSync(path.join(REPO, 'brand', 'pardus-light-2048.png'), path.join(OUT, 'logo-light.png'));
const g = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(SA, 'v44-destinations/uganda-gorillas.jpg'),
  '-vf', 'scale=3200:-2:flags=lanczos', '-q:v', '2', path.join(OUT, 'gorilla.jpg')], { stdio: 'inherit' });
if (g.status !== 0) throw new Error('ffmpeg failed on the gorilla photograph');

// ---- prices, straight from the site's data
const src = fs.readFileSync(path.join(WEB, 'src', 'data', 'offers.ts'), 'utf8');
const offer = (slug) => {
  const m = src.match(new RegExp(`slug: '${slug}'[^}]*?nights: '(\\d+)-night[^}]*?fromUSD: (\\d+)`));
  if (!m) throw new Error(`no approved offer for ${slug} in offers.ts`);
  const nights = Number(m[1]), total = Number(m[2]);
  const fmt = (n) => `USD ${n.toLocaleString('en-US')}`;
  return { nights, total, nightly: Math.ceil(total / nights), totalText: fmt(total), nightlyText: fmt(Math.ceil(total / nights)) };
};
if (!/priceApproved: true/.test(src)) throw new Error('offers.ts no longer approves the supplied prices');
const prices = { source: 'website/src/data/offers.ts', dubai: offer('dubai'), seychelles: offer('seychelles'), maldives: offer('maldives') };
fs.writeFileSync(path.join(FILM, 'assets', 'prices.json'), JSON.stringify(prices, null, 1) + '\n');
console.log(`${Object.keys(PICS).length + 2} pictures -> ${path.relative(process.cwd(), OUT)}`);
for (const k of ['dubai', 'seychelles', 'maldives']) console.log(`${k}: ${prices[k].nightlyText} a night, ${prices[k].totalText} for ${prices[k].nights} nights`);
