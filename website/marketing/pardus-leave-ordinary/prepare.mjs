// Prepare the inputs of “Leave ordinary.” (run from website/marketing after assets/fetch-footage.mjs):
//
//   node pardus-leave-ordinary/prepare.mjs [--only shot,shot] [--format 9x16]
//
// 1. Pictures: copies the website's own photographs and artwork from website/source-assets (and the logo raster from
//    brand/) into assets/pics/, untouched. Only the 5472 px gorilla master is reduced; nothing is ever enlarged.
// 2. Prices: reads the approved offers from website/src/data/offers.ts into assets/prices.json, with the nightly figure
//    computed exactly as the site's nightlyPrice() does (package / nights, rounded up), so the film can never show a price
//    the site does not.
// 3. Footage: for every shot and format, crops the licensed Mixkit clip (assets/footage/, see footage.json) to the
//    format's shape, applies the film's grade (navy shadows, warm highlights) and writes a JPEG sequence at the clip's own
//    frame rate to assets/frames/<shot>/<format>/, with a meta.json. The film draws frame floor((t - start) * fps).
//    Crops keep the aircraft's winglet (an airline's livery) out of every frame of the window shots.
// assets/pics/, assets/frames/ and assets/footage/ are regenerable and stay out of git.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const FILM = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(FILM, '..', '..');
const REPO = path.resolve(WEB, '..');
const SA = path.join(WEB, 'source-assets');
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : null; };
const ONLY = opt('only') ? opt('only').split(',') : null;
const FMTS = opt('format') ? [opt('format')] : ['9x16', '16x9', '1x1'];
const run = (cmd, a) => { const r = spawnSync(cmd, a, { stdio: ['ignore', 'pipe', 'inherit'] }); if (r.status !== 0) throw new Error(`${cmd} failed: ${a.join(' ')}`); return r.stdout.toString(); };

// ------------------------------------------------------------------ 1. pictures
const PICS = path.join(FILM, 'assets', 'pics');
fs.mkdirSync(PICS, { recursive: true });
const COPY = {
  'africa.jpg': 'v24-photography/africa-v24.jpg',
  'win-dubai.png': 'v39-window-seat/dubai-window.png',
  'win-seychelles.png': 'v39-window-seat/seychelles-window.png',
  'win-maldives.png': 'v39-window-seat/maldives-window.png',
  'founder.png': 'founder-portrait-2026-12-10/saidah-namusoke-cutout.png',
};
if (!ONLY) {
  for (const [name, rel] of Object.entries(COPY)) fs.copyFileSync(path.join(SA, rel), path.join(PICS, name));
  fs.copyFileSync(path.join(REPO, 'brand', 'pardus-light-2048.png'), path.join(PICS, 'logo-light.png'));
  run('ffmpeg', ['-v', 'error', '-y', '-i', path.join(SA, 'v44-destinations/uganda-gorillas.jpg'), '-vf', 'scale=3200:-2:flags=lanczos', '-q:v', '2', path.join(PICS, 'gorilla.jpg')]);

  // ---------------------------------------------------------------- 2. prices, straight from the site's data
  const src = fs.readFileSync(path.join(WEB, 'src', 'data', 'offers.ts'), 'utf8');
  if (!/priceApproved: true/.test(src)) throw new Error('offers.ts no longer approves the supplied prices');
  const offer = (slug) => {
    const m = src.match(new RegExp(`slug: '${slug}'[^}]*?nights: '(\\d+)-night[^}]*?fromUSD: (\\d+)`));
    if (!m) throw new Error(`no approved offer for ${slug} in offers.ts`);
    const nights = Number(m[1]), total = Number(m[2]), nightly = Math.ceil(total / nights);
    const fmt = (n) => `USD ${n.toLocaleString('en-US')}`;
    return { nights, total, nightly, totalText: fmt(total), nightlyText: fmt(nightly) };
  };
  const prices = { source: 'website/src/data/offers.ts', maldives: offer('maldives'), seychelles: offer('seychelles'), dubai: offer('dubai') };
  fs.writeFileSync(path.join(FILM, 'assets', 'prices.json'), JSON.stringify(prices, null, 1) + '\n');
  for (const k of ['maldives', 'seychelles', 'dubai']) console.log(`${k}: ${prices[k].nightlyText} a night, ${prices[k].totalText} for ${prices[k].nights} nights`);
}

// ------------------------------------------------------------------ 3. footage
// in/dur: seconds in the clip (dur already includes the handles the film may use for transitions).
// crop[fmt] = [cx, cy, zoom]: the format-shaped rectangle at its largest inside the frame, divided by zoom, centred on
// (cx, cy) as fractions of the frame (clamped to stay inside). Output is the format's size x 1.1 (room for push-ins),
// never more than the crop's own pixels except where noted (HD on 9x16).
const SHOTS = {
  // the window seat and the sunrise: one continuous take, film b0-b10 (+ the horizon held under the globe match)
  window: { clip: 40101, in: 1.45, dur: 5.6, crop: { '9x16': [0.358, 0.5, 1], '16x9': [0.262, 0.60, 1.92], '1x1': [0.352, 0.62, 1.7] }, grade: 'cool' },
  // the seaplane (left of x 0.40) carries an airline's livery: every crop stays to the right of it
  islands: { clip: 2883, in: 1.6, dur: 1.6, crop: { '9x16': [0.58, 0.5, 1], '16x9': [0.71, 0.5, 1.72], '1x1': [0.7, 0.5, 1] } },
  fpv: { clip: 44385, in: 0.2, dur: 1.6, crop: { '9x16': [0.62, 0.5, 1], '16x9': [0.5, 0.5, 1], '1x1': [0.6, 0.5, 1] } },
  // the yacht's name is painted on the bow (x 0.78) and on the pier sign (x 0.97): every crop ends before x 0.72
  yacht: { clip: 4446, in: 2.8, dur: 1.6, crop: { '9x16': [0.32, 0.5, 1], '16x9': [0.36, 0.5, 1.45], '1x1': [0.34, 0.5, 1] } },
  sail: { clip: 51478, in: 3.8, dur: 1.6, crop: { '9x16': [0.52, 0.5, 1], '16x9': [0.5, 0.5, 1], '1x1': [0.52, 0.5, 1] } },
  couple: { clip: 44495, in: 5.3, dur: 1.6, crop: { '9x16': [0.46, 0.5, 1], '16x9': [0.5, 0.5, 1], '1x1': [0.47, 0.5, 1] } },
  champagne: { clip: 51553, in: 3.8, dur: 1.6, crop: { '9x16': [0.5, 0.5, 1], '16x9': [0.5, 0.5, 1], '1x1': [0.5, 0.5, 1] }, grade: 'warm' },
};
const SIZE = { '9x16': [1080, 1920], '16x9': [1920, 1080], '1x1': [1080, 1080] };
// The film's grade: shadows a touch towards navy, highlights a touch warm, gentle contrast. Applied to every clip.
const GRADE = {
  base: 'eq=contrast=1.05:saturation=1.04:gamma=0.985,colorbalance=rs=-0.025:gs=-0.005:bs=0.05:rh=0.035:gh=0.015:bh=-0.035',
  cool: 'eq=contrast=1.06:saturation=1.03:gamma=0.98,colorbalance=rs=-0.03:bs=0.06:rh=0.03:gh=0.01:bh=-0.02',
  warm: 'eq=contrast=1.04:saturation=0.98:gamma=0.99,colorbalance=rs=-0.02:bs=0.04:rh=0.01:bh=-0.01',
};
const probe = (f) => {
  const [w, h, fr] = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', f]).trim().split(',');
  const [n, d] = fr.split('/').map(Number);
  return { w: Number(w), h: Number(h), fps: n / (d || 1) };
};
const FOOT = path.join(FILM, 'assets', 'footage');
for (const [name, s] of Object.entries(SHOTS)) {
  if (ONLY && !ONLY.includes(name)) continue;
  const file = fs.readdirSync(FOOT).find((f) => f.startsWith(`${s.clip}-`));
  if (!file) throw new Error(`clip ${s.clip} missing: run assets/fetch-footage.mjs`);
  const src = path.join(FOOT, file), P = probe(src);
  for (const fmt of FMTS) {
    const [W, H] = SIZE[fmt], aspect = W / H, [cx, cy, zoom] = s.crop[fmt];
    let cw = P.w, ch = P.w / aspect;
    if (ch > P.h) { ch = P.h; cw = P.h * aspect; }
    cw /= zoom; ch /= zoom;
    const x = Math.round(Math.min(P.w - cw, Math.max(0, cx * P.w - cw / 2))), y = Math.round(Math.min(P.h - ch, Math.max(0, cy * P.h - ch / 2)));
    cw = Math.round(cw) & ~1; ch = Math.round(ch) & ~1;
    // output: the format at 1.1x, or the crop's own pixels if smaller (then the film scales up a little); an HD clip is
    // the exception, resampled up here with lanczos and a light unsharp rather than in the browser
    let ow = Math.round(W * 1.1), oh = Math.round(H * 1.1);
    if (cw < ow && P.h > 1080) { ow = cw; oh = ch; }
    ow &= ~1; oh &= ~1;
    const dir = path.join(FILM, 'assets', 'frames', name, fmt);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const vf = [`crop=${cw}:${ch}:${x}:${y}`, `scale=${ow}:${oh}:flags=lanczos`, GRADE[s.grade || 'base'], ...(cw < ow ? ['unsharp=5:5:0.45'] : []), 'format=yuvj420p'].join(',');
    run('ffmpeg', ['-v', 'error', '-y', '-ss', String(s.in), '-i', src, '-t', String(s.dur), '-vf', vf, '-q:v', '3', '-start_number', '0', path.join(dir, '%04d.jpg')]);
    const n = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).length;
    const meta = { clip: s.clip, in: s.in, fps: P.fps, n, w: ow, h: oh, crop: [x, y, cw, ch], scaleFromSource: +(ow / cw).toFixed(3) };
    fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta) + '\n');
    console.log(`${name.padEnd(10)} ${fmt.padEnd(5)} ${n} frames ${ow}x${oh} from ${cw}x${ch}@${x},${y} (x${meta.scaleFromSource}) ${P.fps.toFixed(3)} fps`);
  }
}
if (!ONLY || ONLY.includes('window')) console.log(run('python3', [path.join(FILM, 'tools', 'horizon.py'), path.join(FILM, 'assets', 'frames', 'window')]).trim());
