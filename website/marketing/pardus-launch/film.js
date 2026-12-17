// Pardus Luxury Escapes — “Choose your view.” A pure function of time: window.seek(t) paints frame t.
// Timing is in beats (u) on the measured grid (112 bpm). docs/shotlist.md is the approved plan;
// docs/style_guide.md holds the brand guardrails this file must keep:
//   - leopard pictures only ride slow camera moves (<= 1.07), anchored so no tail, head or paw leaves the frame
//   - the founder portrait is drawn still, at native size or smaller, never cropped through the head
//   - price plates cut in and never move; figures come from assets/prices.json (written from offers.ts)
//   - the logo raster is drawn as supplied; its reveal is a mask that follows the gold flight path
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, font, layout, glyph, fill, cover, hash01, mulberry32 } = M;
const P = FORMAT.pick;
const PORT = FORMAT.portrait, SQ = FORMAT.square, LAND = FORMAT.landscape;

// Brand tokens (website/src/styles/base.css). Gold is the one accent.
const C = {
  deep: '#0b1d35', mid: '#050c1a', navy: '#0e2744', bezel: '#14305a', ivory: '#f6f1e7', gold: '#d9bc82',
  goldSoft: '#ecd7a8', goldInk: '#6b4d16', ink: '#0b1626', mist: '#b4c0d0', white: '#ffffff',
};
const D = 'Display', UI = 'UI';
const SP = {
  type: { stiffness: 230, damping: 21 },   // big type: quick, a hair of overshoot
  ui: { stiffness: 320, damping: 28 },
  win: { stiffness: 150, damping: 19 },    // windows sliding into place
  morph: { stiffness: 95, damping: 16 },   // the founder's arch settling into a window
};
const PR = await fetch('assets/prices.json').then((r) => r.json());
const lz = (a, b, p) => a * (b / a) ** p;             // zooms run in log space
let IMG = {};

// ------------------------------------------------------------------ hits (sfx.mjs voices these)
const HITS = [
  [0, 'shade snaps up', 'whoosh', { len: 0.32, from: 400, to: 2600, gain: 0.22 }],
  [0, 'shade latch', 'click', { gain: 0.25 }],
  [1, 'Leave', 'thud', { gain: 0.3 }],
  [2, 'ordinary.', 'tick'],
  [4.3, 'push through the glass', 'whoosh', { len: 1.1, from: 180, to: 1400, gain: 0.22 }],
  [8, 'gold flight path wipe', 'whoosh', { len: 0.55, from: 900, to: 4200, gain: 0.25 }],
  [8, 'drop: Zanzibar', 'sub', { len: 0.9, gain: 0.35 }],
  [10, 'label Zanzibar', 'tick'],
  [11.8, 'window opens on the Maldives', 'whoosh', { len: 0.22, from: 500, to: 2600, gain: 0.22 }],
  [12.5, 'label Maldives', 'tick'],
  [15.8, 'whip to Seychelles', 'whoosh', { len: 0.4, from: 2600, to: 600, pan: 0.3, gain: 0.25 }],
  [16.5, 'label Seychelles', 'tick'],
  [19.8, 'whip down to Dubai', 'whoosh', { len: 0.4, from: 2200, to: 500, gain: 0.25 }],
  [20.5, 'label Dubai', 'tick'],
  [24, 'gold flight path wipe', 'whoosh', { len: 0.55, from: 900, to: 4200, gain: 0.25 }],
  [24.5, 'label East Africa', 'tick'],
  [28, 'scale cut to the gorilla', 'thud', { gain: 0.35 }],
  [28.5, 'label Uganda gorillas', 'tick'],
  ...[32, 33, 34, 35, 36, 37, 38, 39].map((b) => [b, 'quick-fire cut', 'click', { gain: 0.16 }]),
  [40, 'Personally curated.', 'bell', { pitch: 'Ab5', gain: 0.2 }],
  [44, 'the arch becomes a window', 'pop', { pitch: 'Eb5', gain: 0.2 }],
  [44.25, 'Dubai window slides out', 'pop', { pitch: 'Ab5', gain: 0.2 }],
  [44.5, 'Maldives window slides out', 'pop', { pitch: 'C6', gain: 0.2 }],
  [45, 'prices cut in', 'tick', { gain: 0.18 }],
  [48, 'light crosses the windows (chord change)', 'bell', { pitch: 'Eb6', gain: 0.12 }],
  [50, 'gold flight path wipe', 'whoosh', { len: 0.55, from: 900, to: 4200, gain: 0.25 }],
  [50, 'end card', 'impact', { gain: 0.45 }],
  [51, 'Travel Curated, Around You', 'tick'],
  [52, 'Plan your escape', 'click'],
];

// ------------------------------------------------------------------ type helpers
// A line of display type whose glyphs rise into place from below their baseline (a clip, never a fade).
// colorAt(j) colours glyph j; out (beat) sends it up and away.
function line(ctx, str, x, base, size, u, u0, o = {}) {
  const { stagger = 0.03, cfg = SP.type, align = 'left', shadow = 0, out = null, color = C.white, colorAt = null,
    family = D, weight = 700, track = -0.012 } = o;
  const f = font(size, weight, family);
  const L = layout(ctx, str, f, track * size);
  const x0 = align === 'center' ? x - L.width / 2 : align === 'right' ? x - L.width : x;
  if (u < u0 - 0.05) return L.width;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0 - size, base - size * 1.08, L.width + size * 2, size * 1.4); ctx.clip();
  if (shadow) { ctx.shadowColor = `rgba(5,12,26,${shadow})`; ctx.shadowBlur = size * 0.3; ctx.shadowOffsetY = size * 0.03; }
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * stagger, cfg);
    if (k <= 0 || g.ch === ' ') return;
    let dy = (1 - k) * size * 0.95;
    if (out != null) dy -= E.inCubic(prog(u, out + j * stagger * 0.6, out + 0.45 + j * stagger * 0.6)) * size * 1.2;
    glyph(ctx, g.ch, x0 + g.cx, base + dy, f, colorAt ? colorAt(j) : color);
  });
  ctx.restore();
  return L.width;
}
const ui = (ctx, str, x, base, size, u, u0, o = {}) => line(ctx, str, x, base, size, u, u0, { family: UI, weight: 400, stagger: 0, cfg: SP.ui, track: 0, ...o });
const width = (ctx, str, size, family = D, weight = 700, track = -0.012) => layout(ctx, str, font(size, weight, family), track * size).width;
const fit = (ctx, str, maxW, max, family = D, weight = 700) => Math.min(max, Math.floor(max * maxW / width(ctx, str, max, family, weight)));

// static text (prices and small print never move)
function still(ctx, str, x, base, size, color, family = D, weight = 700, align = 'left') {
  ctx.font = font(size, weight, family); ctx.fillStyle = color; ctx.textAlign = align;
  ctx.letterSpacing = family === D ? `${-0.012 * size}px` : '0px';
  ctx.fillText(str, x, base); ctx.letterSpacing = '0px'; ctx.textAlign = 'left';
}

// ------------------------------------------------------------------ picture helpers
function scrim(ctx, top, h, a, from = 'top') {
  const y0 = from === 'top' ? top : top + h, y1 = from === 'top' ? top + h : top;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, `rgba(5,12,26,${a})`); g.addColorStop(1, 'rgba(5,12,26,0)');
  ctx.fillStyle = g; ctx.fillRect(0, top, W, h);
}
function vignette(ctx, a = 0.32) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  g.addColorStop(0, 'rgba(5,12,26,0)'); g.addColorStop(1, `rgba(5,12,26,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// the destination label: a short gold rule, then the name rising into place
const LAB = { x: P({ '9x16': 92, '16x9': 110, '1x1': 80 }), base: P({ '9x16': 1390, '16x9': 950, '1x1': 975 }), size: P({ '9x16': 104, '16x9': 96, '1x1': 82 }) };
function label(ctx, u, name, u0, credit) {
  scrim(ctx, H * 0.5, H * 0.5, 0.62, 'bottom');
  const r = clamp(springU(u, u0 - 0.15, SP.ui), 0, 1.15);
  ctx.fillStyle = C.gold; ctx.fillRect(LAB.x, LAB.base - LAB.size * 0.98 - 22, 64 * r, 5);
  line(ctx, name, LAB.x, LAB.base, LAB.size, u, u0, { shadow: 0.5 });
  if (credit) ui(ctx, credit, LAB.x, LAB.base + P({ '9x16': 58, '16x9': 50, '1x1': 46 }), P({ '9x16': 30, '16x9': 26, '1x1': 26 }), u, u0 + 0.3, { color: 'rgba(255,255,255,.82)' });
}

// an aircraft window: a rounded rectangle with a big radius
function winPath(ctx, x, y, w, h) { ctx.beginPath(); ctx.roundRect(x, y, w, h, w * 0.46); }

// the gold flight path: a stroke along a circle's edge (wide soft pass, then the line)
function goldArc(ctx, cx, cy, r, a0, a1, lw = 5) {
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(217,188,130,.22)'; ctx.lineWidth = lw * 3.2; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
  ctx.strokeStyle = C.gold; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ transitions
// gold flight-path wipe: a huge circle from below-left sweeps the new shot in; done ON the downbeat
function arcWipe(ctx, u, u0, u1, A, B) {
  const p = E.inQuad(prog(u, u0, u1));
  if (p <= 0) return A(ctx, u);
  if (p >= 1) return B(ctx, u);
  A(ctx, u);
  const cx = -0.45 * W, cy = 1.5 * H;
  const trail = P({ '9x16': 230, '16x9': 200, '1x1': 170 });
  const r0 = Math.hypot(0 - cx, H - cy) - 10, r1 = Math.hypot(W - cx, 0 - cy) + trail + 20;
  const r = lerp(r0, r1, p);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); B(ctx, u);
  // a warm trail just inside the edge (on the new shot), so the sweep still reads gold under motion blur
  const g = ctx.createRadialGradient(cx, cy, r - trail, cx, cy, r);
  g.addColorStop(0, 'rgba(217,188,130,0)'); g.addColorStop(0.75, 'rgba(217,188,130,.22)'); g.addColorStop(1, 'rgba(236,215,168,.55)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.arc(cx, cy, Math.max(1, r - trail), 0, Math.PI * 2, true); ctx.fill();
  ctx.restore();
  goldArc(ctx, cx, cy, r, -Math.PI / 2 - 0.2, 0.15, P({ '9x16': 16, '16x9': 14, '1x1': 13 }));
}
// window wipe: an aircraft-window aperture opens from the centre onto the new shot
function windowWipe(ctx, u, u0, u1, A, B) {
  const p = E.inOutCubic(prog(u, u0, u1));
  if (p <= 0) return A(ctx, u);
  if (p >= 1) return B(ctx, u);
  A(ctx, u);
  const h = lz(40, Math.hypot(W, H) * 1.45, p), w = h * 0.72;
  ctx.save(); winPath(ctx, W / 2 - w / 2, H / 2 - h / 2, w, h); ctx.clip(); B(ctx, u); ctx.restore();
  ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; winPath(ctx, W / 2 - w / 2, H / 2 - h / 2, w, h); ctx.stroke(); ctx.restore();
}
// whip pan: both shots on screen, A leaves as B arrives; lands exactly on u1
function whip(ctx, u, u0, u1, A, B, dir = 'left') {
  const p = E.inOutCubic(prog(u, u0, u1));   // a whip: slow out, fast through the middle, slow in
  if (p <= 0) return A(ctx, u);
  if (p >= 1) return B(ctx, u);
  const horiz = dir === 'left', d = horiz ? W : H;
  ctx.save(); ctx.translate(horiz ? -p * d : 0, horiz ? 0 : -p * d); A(ctx, u); ctx.restore();
  ctx.save(); ctx.translate(horiz ? (1 - p) * d : 0, horiz ? 0 : (1 - p) * d); B(ctx, u); ctx.restore();
}

// ------------------------------------------------------------------ S1-2 the window seat (u 0-8)
// The leopard is never cut by the cabin wall. On 16x9 the window holds the whole animal; on 9x16 and 1x1 it
// stands at the picture's right edge, so the window sits left of it (suitcase and coast) and the push reveals it whole.
const WIN = P({ '9x16': { cx: 392, cy: 1150, w: 560, h: 860 }, '16x9': { cx: 1390, cy: 560, w: 800, h: 920 }, '1x1': { cx: 380, cy: 640, w: 420, h: 560 } });
function viewHero(ctx, u) {
  const z = lz(1.0, 1.065, E.inOutSine(prog(u, -1, 9)));
  // anchored at the right edge (fx 1): the leopard's tail sits at 99.5% across and never leaves
  if (LAND) cover(ctx, IMG.coast, 0, 0, W, H, { fx: 0.92, fy: 0.55, zoom: z });
  else if (SQ) cover(ctx, IMG.hero1, 0, 0, W, H, { fx: 1, fy: 0.62, zoom: z });   // head at ~47%, paws at ~94%: all in frame
  else cover(ctx, IMG.hero1, 0, 0, W, H, { fx: 1, fy: 0.62, zoom: z });
}
function wallWords(ctx, u) {
  const accent = (n) => (j) => (j >= n ? C.gold : C.ivory);
  if (SQ) {
    const size = fit(ctx, 'Leave ordinary.', W - 150, 124);
    line(ctx, 'Leave ordinary.', W / 2, 205, size, u, 0.72, { align: 'center', colorAt: accent(6) });
    return;
  }
  const x = P({ '9x16': 92, '16x9': 130 }), b0 = P({ '9x16': 430, '16x9': 440 });
  const size = fit(ctx, 'ordinary.', P({ '9x16': 830, '16x9': 770 }), P({ '9x16': 196, '16x9': 186 }));
  line(ctx, 'Leave', x, b0, size, u, 0.72, { color: C.ivory });
  line(ctx, 'ordinary.', x, b0 + size * 0.96, size, u, 1.72, { color: C.gold });
}
function sWindow(ctx, u) {
  viewHero(ctx, u);
  const g = E.inOutCubic(prog(u, 3.3, 5.25));
  if (g >= 1) { vignette(ctx, 0.25); return; }
  const big = (2.6 * Math.hypot(W, H)) / Math.min(WIN.w, WIN.h);
  const k = lz(1, big, g) * lz(1, 1.05, E.inOutSine(prog(u, -0.5, 3.3)));
  const cx = lerp(WIN.cx, W / 2, g), cy = lerp(WIN.cy, H / 2, g);
  const wx = WIN.cx - WIN.w / 2, wy = WIN.cy - WIN.h / 2, r = WIN.w * 0.46;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-WIN.cx, -WIN.cy);
  // the cabin wall, with the window cut out of it
  ctx.beginPath(); ctx.rect(-W * 3, -H * 3, W * 7, H * 7); ctx.roundRect(wx, wy, WIN.w, WIN.h, r);
  const wall = ctx.createRadialGradient(WIN.cx, WIN.cy - WIN.h * 0.2, WIN.w * 0.3, WIN.cx, WIN.cy, Math.hypot(W, H) * 0.9);
  wall.addColorStop(0, '#1a3a63'); wall.addColorStop(0.45, C.deep); wall.addColorStop(1, C.mid);
  ctx.fillStyle = wall; ctx.fill('evenodd');
  // the gold flight path draws across the cabin wall toward the window from frame 0 (it rides the push)
  const [S0, C0, E0] = P({ '9x16': [[W + 30, 1720], [900, 1560], [WIN.cx + WIN.w / 2 + 50, 1330]],
    '16x9': [[-30, 1010], [500, 935], [WIN.cx - WIN.w / 2 - 52, 790]], '1x1': [[W + 30, 1010], [800, 960], [WIN.cx + WIN.w / 2 + 50, 860]] });
  const fp = E.inOutCubic(prog(u, -0.45, 1.5));
  if (fp > 0) {
    const q = (t) => [(1 - t) ** 2 * S0[0] + 2 * (1 - t) * t * C0[0] + t * t * E0[0], (1 - t) ** 2 * S0[1] + 2 * (1 - t) * t * C0[1] + t * t * E0[1]];
    ctx.save(); ctx.lineCap = 'round';
    for (const [lw, col] of [[14, 'rgba(217,188,130,.18)'], [4, C.gold]]) {
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath();
      for (let i = 0; i <= 48; i++) { const [px, py] = q((fp * i) / 48); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
    }
    const [hx, hy] = q(fp); ctx.fillStyle = C.goldSoft; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // bezel and the gold line around it
  ctx.lineWidth = 30; ctx.strokeStyle = C.bezel; winPath(ctx, wx - 15, wy - 15, WIN.w + 30, WIN.h + 30); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = C.gold; winPath(ctx, wx - 33, wy - 33, WIN.w + 66, WIN.h + 66); ctx.stroke();
  // inside the glass: the shade snapping up, a soft inner shadow, a faint sheen
  ctx.save(); winPath(ctx, wx, wy, WIN.w, WIN.h); ctx.clip();
  const o = springU(u, -0.12, { stiffness: 210, damping: 17 });   // already moving on frame 0
  const sb = wy + (1 - o) * WIN.h * 0.97;
  if (sb > wy + 2) {
    const sh = ctx.createLinearGradient(0, wy, 0, sb);
    sh.addColorStop(0, '#ebe5d7'); sh.addColorStop(1, '#d3ccbc');
    ctx.fillStyle = sh; ctx.fillRect(wx, wy - 20, WIN.w, sb - wy + 20);
    ctx.fillStyle = 'rgba(11,22,38,.08)';
    for (let yy = sb - 70; yy > wy; yy -= 70) ctx.fillRect(wx, yy, WIN.w, 2);
    ctx.fillStyle = '#b8ae9a'; ctx.fillRect(wx, sb - 16, WIN.w, 16);
    ctx.fillStyle = '#9d927c'; ctx.beginPath(); ctx.roundRect(WIN.cx - 50, sb - 14, 100, 18, 9); ctx.fill();
  }
  const inner = ctx.createRadialGradient(WIN.cx, WIN.cy, Math.min(WIN.w, WIN.h) * 0.3, WIN.cx, WIN.cy, Math.max(WIN.w, WIN.h) * 0.62);
  inner.addColorStop(0, 'rgba(5,12,26,0)'); inner.addColorStop(1, `rgba(5,12,26,${0.5 * (1 - g)})`);
  ctx.fillStyle = inner; ctx.fillRect(wx, wy, WIN.w, WIN.h);
  const sx = wx + WIN.w * lerp(-0.6, 1.3, prog(u, 0, 5));
  const sheen = ctx.createLinearGradient(sx, wy, sx + WIN.w * 0.5, wy + WIN.h * 0.5);
  sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(0.5, `rgba(255,255,255,${0.07 * (1 - g)})`); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(wx, wy, WIN.w, WIN.h);
  ctx.restore();
  wallWords(ctx, u);
  ctx.restore();
}

// ------------------------------------------------------------------ S3 Zanzibar (u 8-12)
function sZanzibar(ctx, u) {
  const p = prog(u, 7.5, 12.2);
  cover(ctx, IMG.zanzibar, 0, 0, W, H, { fx: lerp(0.38, 0.62, E.inOutSine(p)), fy: 0.5, zoom: lz(1.0, 1.09, p) });
  vignette(ctx, 0.25);
  scrim(ctx, 0, H * P({ '9x16': 0.36, '16x9': 0.4, '1x1': 0.42 }), 0.6);
  if (LAND) {
    line(ctx, 'From Africa to the world.', 110, 200, 104, u, 8, { shadow: 0.45 });
  } else {
    const size = P({ '9x16': 118, '1x1': 92 }), x = P({ '9x16': 92, '1x1': 80 }), b = P({ '9x16': 420, '1x1': 168 });
    line(ctx, 'From Africa', x, b, size, u, 8, { shadow: 0.45 });
    line(ctx, 'to the world.', x, b + size * 1.02, size, u, 8.4, { shadow: 0.45 });
  }
  label(ctx, u, 'Zanzibar', 10);
}

// ------------------------------------------------------------------ S4 Maldives (u 12-16)
function sMaldives(ctx, u) {
  const p = prog(u, 11.6, 16.2);
  cover(ctx, IMG.maldivesAerial, 0, 0, W, H, { fx: 0.45, fy: lerp(0.12, P({ '9x16': 0.55, '16x9': 0.62, '1x1': 0.6 }), E.inOutSine(p)), zoom: lz(1.0, 1.1, p) });
  vignette(ctx, 0.22);
  label(ctx, u, 'Maldives', 12.45);
}

// ------------------------------------------------------------------ S5 Seychelles (u 16-20)
function sSeychelles(ctx, u) {
  const p = prog(u, 15.5, 20.2);
  cover(ctx, IMG.seychelles, 0, 0, W, H, { fx: lerp(0.18, 0.5, E.inOutSine(p)), fy: 0.55, zoom: lz(1.06, 1.12, p) });
  vignette(ctx, 0.22);
  label(ctx, u, 'Seychelles', 16.45);
}

// ------------------------------------------------------------------ S6 Dubai (u 20-24)
function sDubai(ctx, u) {
  const p = prog(u, 19.5, 24.2);
  if (PORT) cover(ctx, IMG.winDubai, 0, 0, W, H, { fx: 0.5, fy: lerp(0.95, 0.15, E.inOutSine(p)), zoom: lz(1.04, 1.1, p) });
  else cover(ctx, IMG.dubai, 0, 0, W, H, { fx: 0.55, fy: lerp(0.75, 0.35, E.inOutSine(p)), zoom: lz(1.02, 1.09, p) });
  vignette(ctx, 0.25);
  label(ctx, u, 'Dubai', 20.45);
}

// ------------------------------------------------------------------ S7 East Africa (u 24-28)
function sAfrica(ctx, u) {
  const p = prog(u, 23.5, 28);
  cover(ctx, IMG.africa, 0, 0, W, H, { fx: P({ '9x16': 0.6, '16x9': 0.45, '1x1': 0.5 }), fy: 0.62, zoom: lz(1.0, 1.07, p) });
  vignette(ctx, 0.25);
  label(ctx, u, 'East Africa', 24.45);   // Amboseli: labelled East Africa, never Maasai Mara
}

// ------------------------------------------------------------------ S8 Uganda gorillas (u 28-32)
function sGorilla(ctx, u) {
  const p = prog(u, 28, 32);
  const settle = 1 + 0.025 * Math.exp(-(u - 28) * 3.5);   // the scale cut lands with a breath
  cover(ctx, IMG.gorilla, 0, 0, W, H, { fx: 0.45, fy: P({ '9x16': 0.42, '16x9': 0.4, '1x1': 0.4 }), zoom: lz(1.0, 1.07, p) * settle });
  vignette(ctx, 0.3);
  label(ctx, u, 'Uganda gorillas', 28.45, 'Photo: Charles J. Sharp, CC BY-SA 4.0');
}

// ------------------------------------------------------------------ S9 what Pardus arranges (u 32-40)
const QF = () => (PORT
  ? [['maldivesNight', 0.25, 0.5], ['hero5', 1, 0.62], ['hero4', 1, 0.62], ['hero3', 0.5, 0.62], ['dubai', 0.55, 0.5], ['europe', 0.4, 0.5], ['cruise', 0.5, 0.6], ['yacht', 0.5, 0.55]]
  : [['maldivesNight', 0.25, 0.5], ['reset', 0.5, 0.5], ['eastAfrica', 0.55, 0.6], ['desert', 0.5, 0.55], ['dubai', 0.55, 0.5], ['europe', 0.4, 0.5], ['cruise', 0.5, 0.6], ['yacht', 0.5, 0.55]]);
const LIST = [['Island escapes.', 32], ['Safaris.', 34], ['City stays.', 36], ['Ocean cruises.', 38], ['Private yachts.', 39]];
function sQuick(ctx, u) {
  const i = clamp(Math.floor(u - 32), 0, 7);
  const [key, fx, fy] = QF()[i];
  const lp = clamp(u - 32 - i, 0, 1);
  cover(ctx, IMG[key], 0, 0, W, H, { fx, fy, zoom: lz(1.0, 1.035, lp) });   // leopards: anchored right, <= 1.035
  vignette(ctx, 0.25);
  // the list card builds line by line
  const size = P({ '9x16': 74, '16x9': 70, '1x1': 58 }), pad = size * 0.55, lh = size * 1.12;
  const cw = Math.max(...LIST.map(([s]) => width(ctx, s, size))) + pad * 2;
  const n = LIST.filter(([, b]) => u >= b - 0.2).length;
  const grow = LIST.reduce((acc, [, b], j) => acc + (j === 0 ? 0 : clamp(springU(u, b - 0.2, SP.ui), 0, 1.05)), 1);
  const ch = pad * 2 + lh * grow - (lh - size) * 0.6;
  const x = P({ '9x16': 72, '16x9': 96, '1x1': 64 }), y = P({ '9x16': 250, '16x9': H / 2 - (pad * 2 + lh * 5) / 2, '1x1': 64 });
  const intro = clamp(springU(u, 31.8, SP.ui), 0, 1.04);
  if (n === 0 || intro <= 0) return;
  ctx.save();
  ctx.shadowColor = 'rgba(5,12,26,.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 10;
  ctx.fillStyle = C.ivory; ctx.beginPath(); ctx.roundRect(x, y, cw * intro, ch, 22); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, cw * intro, ch, 22); ctx.clip();
  LIST.forEach(([s, b], j) => line(ctx, s, x + pad, y + pad + size * 0.82 + j * lh, size, u, b - 0.15, { color: j === n - 1 ? C.goldInk : C.ink, stagger: 0.018 }));
  ctx.restore();
}

// ------------------------------------------------------------------ S10 personally curated (u 40-44)
const ARCH = P({ '9x16': { x: 210, y: 590, w: 660, h: 1010 }, '16x9': { x: 1090, y: 70, w: 640, h: 1010 }, '1x1': { x: 530, y: 190, w: 500, h: 890 } });
function sFounder(ctx, u) {
  const bg = ctx.createRadialGradient(W * 0.6, H * 0.45, 0, W * 0.6, H * 0.45, Math.hypot(W, H) * 0.7);
  bg.addColorStop(0, '#13294a'); bg.addColorStop(1, C.mid);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const A = ARCH, acx = A.x + A.w / 2;
  // globe meridians turning slowly behind the arch
  const R = A.h * 0.62, gcy = A.y + A.h * 0.42;
  ctx.save(); ctx.strokeStyle = 'rgba(217,188,130,.16)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(acx, gcy, R, 0, Math.PI * 2); ctx.stroke();
  for (let m = 0; m < 6; m++) {
    const ph = (m / 6) * Math.PI + (u - 40) * 0.09;
    ctx.beginPath(); ctx.ellipse(acx, gcy, Math.abs(Math.cos(ph)) * R + 0.5, R, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(acx, gcy, R, R * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // the gold flight path drawing itself behind her
  const fp = E.inOutCubic(prog(u, 40.15, 42.6));
  if (fp > 0) goldArc(ctx, acx - R * 0.2, gcy + R * 1.9, R * 2.15, -Math.PI * 0.86, -Math.PI * 0.86 + Math.PI * 0.62 * fp, 4);
  // the arch and the portrait: both still from the cut (the portrait never moves or scales)
  const archPath = () => { ctx.beginPath(); ctx.roundRect(A.x, A.y, A.w, A.h, [A.w / 2, A.w / 2, 0, 0]); };
  ctx.fillStyle = C.navy; archPath(); ctx.fill();
  const im = IMG.founder, s = Math.min(1, (A.w - 40) / im.width, (A.h - 70) / im.height);   // never above native size
  const pw = im.width * s, ph = im.height * s;
  ctx.save(); archPath(); ctx.clip(); ctx.drawImage(im, acx - pw / 2, A.y + A.h - ph, pw, ph); ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = C.gold; archPath(); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(236,215,168,.45)';
  ctx.beginPath(); ctx.roundRect(A.x + 12, A.y + 12, A.w - 24, A.h - 12, [(A.w - 24) / 2, (A.w - 24) / 2, 0, 0]); ctx.stroke();
  // words
  if (SQ) {
    line(ctx, 'Personally curated.', 72, 150, fit(ctx, 'Personally curated.', W - 144, 80), u, 39.85, { color: C.gold });
    line(ctx, 'Saidah', 72, 640, 58, u, 40.9, { color: C.ivory });
    line(ctx, 'Namusoke', 72, 708, 58, u, 41.0, { color: C.ivory });
    ui(ctx, 'Founder and', 72, 770, 31, u, 41.4, { color: C.goldSoft });
    ui(ctx, 'Managing Director', 72, 812, 31, u, 41.45, { color: C.goldSoft });
    return;
  }
  const x = P({ '9x16': 92, '16x9': 150 }), size = P({ '9x16': 128, '16x9': 150 }), b = P({ '9x16': 345, '16x9': 440 });
  line(ctx, 'Personally', x, b, size, u, 39.85, { color: C.gold });
  line(ctx, 'curated.', x, b + size * 0.98, size, u, 40.1, { color: C.gold });
  if (PORT) {
    // the name plate sits across the foot of the arch
    const py = A.y + A.h - 132;
    const plate = clamp(springU(u, 40.7, SP.ui), 0, 1.03);
    if (plate > 0) {
      ctx.fillStyle = 'rgba(11,29,53,.94)'; ctx.beginPath(); ctx.roundRect(acx - 330 * plate, py, 660 * plate, 132, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(217,188,130,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    line(ctx, 'Saidah Namusoke', acx, py + 62, 54, u, 40.9, { align: 'center', color: C.ivory, stagger: 0.012 });
    ui(ctx, 'Founder and Managing Director', acx, py + 110, 33, u, 41.3, { align: 'center', color: C.goldSoft });
  } else {
    line(ctx, 'Saidah Namusoke', x, 770, 66, u, 40.9, { color: C.ivory, stagger: 0.015 });
    ui(ctx, 'Founder and Managing Director', x, 832, 38, u, 41.3, { color: C.goldSoft });
  }
}

// ------------------------------------------------------------------ S11 choose your view: the offer (u 44-48)
const OFFERS = [['dubai', 'Dubai', 'winDubai'], ['seychelles', 'Seychelles', 'winSeychelles'], ['maldives', 'Maldives', 'winMaldives']];
const FINE = 'Per person, two adults sharing. Land only; flights quoted separately.';
function sOffer(ctx, u) {
  const bg = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.hypot(W, H) * 0.7);
  bg.addColorStop(0, '#132c4f'); bg.addColorStop(1, C.mid);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const accent = (j) => (j >= 12 ? C.gold : C.ivory);
  const plates = u >= 45;   // the prices cut in on beat 45 and then hold perfectly still
  // window slots per format (9x16 keeps every figure inside the social-UI safe area: y 250-1490, x 72-930)
  let slots, headline;
  if (PORT) {
    headline = () => { line(ctx, 'Choose', 92, 340, 112, u, 43.65, { color: C.ivory }); line(ctx, 'your view.', 92, 450, 112, u, 43.78, { colorAt: (j) => (j >= 5 ? C.gold : C.ivory) }); };
    slots = OFFERS.map((_, i) => ({ x: 92, y: 612 + i * 296, w: 216, h: 272 }));
  } else if (LAND) {
    headline = () => line(ctx, 'Choose your view.', 110, 170, 92, u, 43.65, { colorAt: accent });
    slots = OFFERS.map((_, i) => ({ x: 960 + (i - 1) * 540 - 165, y: 225, w: 330, h: 450 }));
  } else {
    headline = () => line(ctx, 'Choose your view.', W / 2, 132, fit(ctx, 'Choose your view.', W - 160, 84), u, 43.65, { align: 'center', colorAt: accent });
    slots = OFFERS.map((_, i) => ({ x: 540 + (i - 1) * 340 - 125, y: 180, w: 250, h: 410 }));
  }
  headline();
  // the arch's single window is the middle one, already in place on the cut; the other two slide out from behind it
  const mid = slots[1];
  const drawWin = (img, x, y, w, h) => {
    ctx.save(); winPath(ctx, x, y, w, h); ctx.clip(); cover(ctx, IMG[img], x, y, w, h, { fx: 0.5, fy: 0.5 });
    const lp = prog(u, 47.75, 48.75);   // the light crosses the glass on the chord change (the figures beside stay still)
    if (lp > 0 && lp < 1) {
      const sx = x + lerp(-0.8, 1.4, E.inOutSine(lp)) * w, sh = ctx.createLinearGradient(sx, y, sx + w * 0.6, y + h * 0.5);
      sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,248,230,.38)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sh; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = C.bezel; winPath(ctx, x - 5, y - 5, w + 10, h + 10); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = C.gold; winPath(ctx, x - 13, y - 13, w + 26, h + 26); ctx.stroke();
  };
  // a match cut: on b44 the window still has the founder's arch size and place, then settles into its slot
  const ks = clamp(springU(u, 43.85, SP.morph), 0, 1.04);
  const m = { x: lerp(ARCH.x, mid.x, ks), y: lerp(ARCH.y, mid.y, ks), w: lerp(ARCH.w, mid.w, ks), h: lerp(ARCH.h, mid.h, ks) };
  // the other two slide out from behind it (starting at its centre, so they are hidden until they move)
  [0, 2].forEach((i) => {
    const s = slots[i], k = clamp(springU(u, 44.25 + (i === 2 ? 0.25 : 0) - 0.08, SP.win), 0, 1.06);
    if (k <= 0) return;
    drawWin(OFFERS[i][2], lerp(m.x + m.w / 2 - s.w / 2, s.x, k), lerp(m.y + m.h / 2 - s.h / 2, s.y, k), s.w, s.h);
  });
  drawWin(OFFERS[1][2], m.x, m.y, m.w, m.h);
  if (!plates) return;
  OFFERS.forEach(([key, name], i) => {
    const s = slots[i], o = PR[key], nightly = `${o.nightlyText} a night`, total = `${o.totalText} for ${o.nights} nights`;
    if (PORT) {
      const px = s.x + s.w + 52, cy = s.y + s.h / 2, big = fit(ctx, 'USD 208 a night', 930 - px, 70);
      still(ctx, name, px, cy - 64, 46, C.ivory, UI, 700);
      still(ctx, nightly, px, cy + 16, big, C.gold);
      still(ctx, total, px, cy + 76, 44, C.mist, UI, 400);
    } else {
      const cx = s.x + s.w / 2, top = s.y + s.h + P({ '16x9': 78, '1x1': 64 });
      const big = fit(ctx, 'USD 208 a night', P({ '16x9': 500, '1x1': 318 }), P({ '16x9': 64, '1x1': 48 }));
      still(ctx, name, cx, top, P({ '16x9': 40, '1x1': 31 }), C.ivory, UI, 700, 'center');
      still(ctx, nightly, cx, top + big * 1.22, big, C.gold, D, 700, 'center');
      still(ctx, total, cx, top + big * 1.22 + P({ '16x9': 52, '1x1': 42 }), P({ '16x9': 36, '1x1': 27 }), C.mist, UI, 400, 'center');
    }
  });
  if (PORT) { still(ctx, 'Per person, two adults sharing.', 92, 520, 32, C.mist, UI, 400); still(ctx, 'Land only; flights quoted separately.', 92, 562, 32, C.mist, UI, 400); }
  else if (LAND) still(ctx, FINE, W / 2, 1000, 30, C.mist, UI, 400, 'center');
  else still(ctx, FINE, W / 2, 985, 26, C.mist, UI, 400, 'center');
}

// ------------------------------------------------------------------ S12 end card (u 48-56)
const SMALL = ['Prices per person, two adults sharing. Land only: flights, visas and', 'travel insurance quoted separately. Subject to availability and your written proposal.'];
const SMALL_PORT = ['Prices per person, two adults sharing. Land only:', 'flights, visas and travel insurance quoted separately.', 'Subject to availability and your written proposal.'];
function sEnd(ctx, u) {
  const bg = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.hypot(W, H) * 0.65);
  bg.addColorStop(0, '#16325a'); bg.addColorStop(0.55, C.deep); bg.addColorStop(1, C.mid);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // 9x16 keeps every word inside the social-UI safe area (y 250-1490)
  const L = P({ '9x16': { w: 800, cy: 630, tag: 910, pill: 975, url: 1240, small: 1340, ts: 62, fs: 58, us: 66, ss: 28 },
    '16x9': { w: 760, cy: 320, tag: 590, pill: 636, url: 850, small: 945, ts: 58, fs: 50, us: 58, ss: 26 },
    '1x1': { w: 620, cy: 290, tag: 510, pill: 552, url: 755, small: 860, ts: 50, fs: 46, us: 52, ss: 24 } });
  const im = IMG.logo, lw = L.w, lh = (lw * im.height) / im.width, lx = W / 2 - lw / 2, ly = L.cy - lh / 2;
  // the logo is revealed by a mask that follows the gold flight path; the artwork itself is untouched
  // the reveal rides in with the gold wipe, so the downbeat (b48) already shows the whole logo
  const rp = E.outCubic(prog(u, 49.3, 50.2));
  const head = lerp(lx - 60, lx + lw + 60, rp);
  if (rp > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, head, H); ctx.clip(); ctx.drawImage(im, lx, ly, lw, lh); ctx.restore();
  }
  // the arc rides above the wordmark, then retracts from its tail
  const R = lw * 1.6, acx = W / 2, acy = ly - 36 + R;
  const span = Math.asin(Math.min(0.99, (lw / 2 + 80) / R));
  const a0 = -Math.PI / 2 - span, a1 = -Math.PI / 2 + span;
  const headA = lerp(a0, a1, rp), tailA = lerp(a0, a1, E.inOutCubic(prog(u, 50.5, 52.2)));
  if (rp > 0 && tailA < headA - 0.002) goldArc(ctx, acx, acy, R, tailA, headA, 4);
  // tagline, call to action, address, small print
  const ts = fit(ctx, 'Travel Curated, Around You', P({ '9x16': 800, '16x9': 1100, '1x1': 820 }), L.ts);
  line(ctx, 'Travel Curated, Around You', W / 2, L.tag, ts, u, 50.85, { align: 'center', color: C.gold, stagger: 0.012 });
  const pk = clamp(springU(u, 51.85, SP.ui), 0, 1.04);
  if (pk > 0) {
    const fs = L.fs, ph = fs * 2.15, tw = width(ctx, 'Plan your escape', fs, D);
    const pw = tw + fs * 0.9 + ph * 0.95, px = W / 2 - pw / 2;
    ctx.save(); ctx.translate(W / 2, L.pill + ph / 2); ctx.scale(lerp(0.85, 1, pk), lerp(0.85, 1, pk)); ctx.translate(-W / 2, -(L.pill + ph / 2));
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.roundRect(px, L.pill, pw, ph, ph / 2); ctx.fill();
    still(ctx, 'Plan your escape', px + ph * 0.5, L.pill + ph / 2 + fs * 0.36, fs, C.ink);
    // the site's round arrow, drawn (neither face has the arrow glyph)
    const ax = px + pw - ph * 0.52, ay = L.pill + ph / 2, ar = ph * 0.3;
    ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(2.5, fs * 0.06); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax - ar * 0.45, ay); ctx.lineTo(ax + ar * 0.45, ay); ctx.moveTo(ax + ar * 0.05, ay - ar * 0.4); ctx.lineTo(ax + ar * 0.45, ay); ctx.lineTo(ax + ar * 0.05, ay + ar * 0.4); ctx.stroke();
    ctx.restore();
  }
  line(ctx, 'pardusescapes.com', W / 2, L.url, L.us, u, 52.05, { align: 'center', color: C.ivory, stagger: 0.008, cfg: SP.ui });
  if (u >= 52.25) {
    const lines = LAND ? SMALL : SMALL_PORT, fs = L.ss;
    lines.forEach((s, i) => still(ctx, s, W / 2, L.small + i * fs * 1.4, fs, C.mist, UI, 400, 'center'));
  }
}

// ------------------------------------------------------------------ the cut
function draw(ctx, u) {
  if (u < 7.25) return sWindow(ctx, u);
  if (u < 8) return arcWipe(ctx, u, 7.25, 8, sWindow, sZanzibar);
  if (u < 11.6) return sZanzibar(ctx, u);
  if (u < 12) return windowWipe(ctx, u, 11.6, 12, sZanzibar, sMaldives);
  if (u < 15.55) return sMaldives(ctx, u);
  if (u < 16) return whip(ctx, u, 15.55, 16, sMaldives, sSeychelles, 'left');
  if (u < 19.55) return sSeychelles(ctx, u);
  if (u < 20) return whip(ctx, u, 19.55, 20, sSeychelles, sDubai, 'up');
  if (u < 23.25) return sDubai(ctx, u);
  if (u < 24) return arcWipe(ctx, u, 23.25, 24, sDubai, sAfrica);
  if (u < 28) return sAfrica(ctx, u);
  if (u < 32) return sGorilla(ctx, u);
  if (u < 40) return sQuick(ctx, u);
  if (u < 44) return sFounder(ctx, u);
  if (u < 49.25) return sOffer(ctx, u);
  if (u < 50) return arcWipe(ctx, u, 49.25, 50, sOffer, sEnd);
  return sEnd(ctx, u);
}

// film grain, after the motion-blur average so it isn't smoothed away (seeded per frame)
let GRAIN = null;
function makeGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), d = g.createImageData(256, 256), rnd = mulberry32(20261217);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (rnd() - 0.5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
}

const FAST = [[-1, 0.6], [3.2, 5.4], [7.2, 8.1], [11.55, 12.1], [15.5, 16.1], [19.5, 20.1], [23.2, 24.1], [27.9, 28.3], [43.8, 45.2], [49.2, 50.6]];
M.film({
  fonts: [font(100, 700, D), font(40, 400, UI), font(40, 700, UI)],
  images: {
    hero1: 'assets/pics/hero-1.webp', hero3: 'assets/pics/hero-3.webp', hero4: 'assets/pics/hero-4.webp', hero5: 'assets/pics/hero-5.webp',
    coast: 'assets/pics/coast-desktop.png', zanzibar: 'assets/pics/zanzibar.jpg', maldivesAerial: 'assets/pics/maldives-aerial.jpg',
    maldivesNight: 'assets/pics/maldives-night.jpg', seychelles: 'assets/pics/seychelles.jpg', dubai: 'assets/pics/dubai.jpg',
    africa: 'assets/pics/africa.jpg', gorilla: 'assets/pics/gorilla.jpg', europe: 'assets/pics/europe.jpg', yacht: 'assets/pics/yacht.jpg',
    cruise: 'assets/pics/cruise.jpg', winDubai: 'assets/pics/win-dubai.png', winSeychelles: 'assets/pics/win-seychelles.png',
    winMaldives: 'assets/pics/win-maldives.png', reset: 'assets/pics/reset.png', eastAfrica: 'assets/pics/east-africa.png',
    desert: 'assets/pics/desert.jpg', founder: 'assets/pics/founder.png', logo: 'assets/pics/logo-light.png',
  },
  hits: HITS,
  init(ctx, images) { IMG = images; GRAIN = makeGrain(); },
  samples: (t) => { const u = M.U(t); if (FAST.some(([a, b]) => u >= a && u <= b)) return 12; return u > 53 ? 1 : 5; },
  draw(ctx, u) { draw(ctx, u); },
  post(ctx, u, t) {
    if (!GRAIN) return;
    const f = Math.floor(t * 60);
    ctx.save(); ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
    ctx.translate(-Math.floor(hash01(f, 3) * 256), -Math.floor(hash01(f, 7) * 256));
    ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fillRect(0, 0, W + 256, H + 256);
    ctx.restore();
  },
});
