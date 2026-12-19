// Pardus Luxury Escapes — “Leave ordinary.” (29 s). A pure function of time: window.seek(t) paints frame t.
// Timing is in beats (u) on the measured grid of the music edit (120 bpm, beat 0 at 0.030 s; beats.json).
// docs/shotlist.md is the approved plan. Guardrails kept here:
//   - footage is real licensed Mixkit video (assets/footage.json), cropped and graded by prepare.mjs; no airline livery
//   - places are named only where they are true: on the globe (real map data) and on the website's own pictures
//     (Amboseli is labelled East Africa; the gorilla photograph carries its CC BY-SA credit)
//   - the founder portrait is drawn still, at native size or smaller, never cropped through the head
//   - price plates cut in and never move; figures come from assets/prices.json (written from offers.ts), the nightly
//     price always beside its total
import * as M from './lib/motion.js';
import { makeGlobe, drawGlobe, drawRoute, project } from './lib/globe.js';

const { W, H, FORMAT, E: E0, prog, lerp, clamp, springU, font, layout, glyph, cover, hash01, mulberry32 } = M;
const E = { ...E0, inQuart: (t) => t ** 4 };
const P = FORMAT.pick, FMT = FORMAT.name;
const RIGHT = FORMAT.safe.x + FORMAT.safe.w;   // the right edge of the safe area (9x16 keeps clear of the app's buttons)
const PORT = FORMAT.portrait, SQ = FORMAT.square, LAND = FORMAT.landscape;
const FPS = Number(new URLSearchParams(location.search).get('fps') || 60);

// Brand tokens (website/src/styles/base.css). Gold is the one accent.
const C = {
  deep: '#0b1d35', mid: '#040b18', navy: '#0e2744', bezel: '#14305a', ivory: '#f6f1e7', gold: '#d9bc82',
  goldSoft: '#ecd7a8', goldInk: '#6b4d16', ink: '#0b1626', mist: '#b4c0d0', white: '#ffffff',
};
const D = 'Display', UI = 'UI';
const SP = {
  type: { stiffness: 230, damping: 21 },
  ui: { stiffness: 320, damping: 28 },
  win: { stiffness: 150, damping: 19 },
  morph: { stiffness: 95, damping: 16 },
};
const here = (p) => new URL(p, import.meta.url).href;
const lz = (a, b, p) => a * (b / a) ** p;   // zooms run in log space
const [PR, GEO, HZ] = await Promise.all([
  fetch(here('assets/prices.json')).then((r) => r.json()),
  fetch(here('assets/globe.json')).then((r) => r.json()),
  fetch(here('assets/frames/window/horizon.json')).then((r) => r.json()),
]);
const G = makeGlobe(GEO);
let IMG = {};

// ------------------------------------------------------------------ footage frames
// Each shot: the beats it is on screen (with transition overlap) and the clip time it shows at beat u (seconds from
// the extracted in-point). Clips play at their own speed except the window, which is slowed at the start (frames blended).
function smooth(keys) {   // monotone cubic through [u, value] keys (Fritsch-Carlson), so speed never jumps or reverses
  const n = keys.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : (d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  return (u) => {
    if (u <= keys[0][0]) return keys[0][1] + (u - keys[0][0]) * m[0];
    if (u >= keys[n - 1][0]) return keys[n - 1][1] + (u - keys[n - 1][0]) * m[n - 1];
    let i = 0; while (u > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0], t = (u - keys[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * keys[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * keys[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
const beat = 0.5;   // seconds per beat (120 bpm)
const play = (u0, s0 = 0.2, speed = 1) => (u) => s0 + (u - u0) * beat * speed;
const SH = {
  window: { u0: -1, u1: 10.35, src: smooth([[-1, 0], [0, 0.1], [3, 0.72], [6, 1.9], [8, 3.0], [10.4, 4.85]]), blend: true },
  islands: { u0: 19.9, u1: 22.05, src: play(20, 0.15) },
  fpv: { u0: 21.95, u1: 24.05, src: play(22, 0.2, 1.15) },
  yacht: { u0: 23.55, u1: 26.05, src: play(24, 0.3) },
  sail: { u0: 25.95, u1: 28.05, src: play(26, 0.2) },
  couple: { u0: 31.55, u1: 34.05, src: play(32, 0.3) },
  champagne: { u0: 33.95, u1: 36.05, src: play(34, 0.2) },
};
const META = {}, CACHE = new Map();
const fkey = (shot, i) => `${shot}/${i}`;
const fsrc = (shot, i) => here(`assets/frames/${shot}/${FMT}/${String(i).padStart(4, '0')}.jpg`);
function frameAt(shot, s) {
  const m = META[shot], f = clamp(s, 0, (m.n - 1.001) / m.fps) * m.fps;
  return { i: Math.floor(f), a: f - Math.floor(f) };
}
function needs(u) {
  const out = [];
  for (const [shot, s] of Object.entries(SH)) {
    if (u < s.u0 || u > s.u1 || !META[shot]) continue;
    const { i } = frameAt(shot, s.src(u));
    out.push([shot, i]); if (s.blend) out.push([shot, Math.min(META[shot].n - 1, i + 1)]);
  }
  return out;
}
async function ensure(list) {
  await Promise.all(list.map(async ([shot, i]) => {
    const k = fkey(shot, i);
    if (CACHE.has(k)) { const v = CACHE.get(k); CACHE.delete(k); CACHE.set(k, v); return; }
    const im = new Image(); im.src = fsrc(shot, i);
    try { await im.decode(); } catch { console.error('frame failed', k); return; }
    CACHE.set(k, im);
  }));
  while (CACHE.size > 90) CACHE.delete(CACHE.keys().next().value);
}
// draw a footage frame cover-fitted to the canvas (frames are already the format's shape); returns where it landed
function footage(ctx, shot, s, { zoom = 1, fx = 0.5, fy = 0.5, blend = SH[shot].blend } = {}) {
  const m = META[shot]; if (!m) return null;
  const { i, a } = frameAt(shot, s);
  const A = CACHE.get(fkey(shot, i));
  const sc = Math.max(W / m.w, H / m.h) * zoom, dw = m.w * sc, dh = m.h * sc, x = (W - dw) * fx, y = (H - dh) * fy;
  if (A) ctx.drawImage(A, x, y, dw, dh); else { ctx.fillStyle = C.mid; ctx.fillRect(0, 0, W, H); }
  if (blend && a > 0.02) {
    const B = CACHE.get(fkey(shot, Math.min(m.n - 1, i + 1)));
    if (B) { ctx.save(); ctx.globalAlpha = a; ctx.drawImage(B, x, y, dw, dh); ctx.restore(); }
  }
  return { x, y, w: dw, h: dh, i };
}

// ------------------------------------------------------------------ type helpers
// A line of display type whose glyphs rise into place from below their baseline (a clip, never a fade).
function line(ctx, str, x, base, size, u, u0, o = {}) {
  const { stagger = 0.03, cfg = SP.type, align = 'left', shadow = 0, out = null, color = C.white, colorAt = null,
    family = D, weight = 700, track = -0.012 } = o;
  const f = font(size, weight, family);
  const L = layout(ctx, str, f, track * size);
  const x0 = align === 'center' ? x - L.width / 2 : align === 'right' ? x - L.width : x;
  if (u < u0 - 0.05) return L.width;
  if (out != null && u > out + 0.45 + L.glyphs.length * stagger * 0.6 + 0.1) return L.width;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0 - size, base - size * 1.08, L.width + size * 2, size * 1.4); ctx.clip();
  if (shadow) { ctx.shadowColor = `rgba(4,11,24,${shadow})`; ctx.shadowBlur = size * 0.3; ctx.shadowOffsetY = size * 0.03; }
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
const caps = (ctx, str, x, base, size, u, u0, o = {}) => line(ctx, str, x, base, size, u, u0, { family: UI, weight: 700, stagger: 0.012, cfg: SP.ui, track: 0.16, ...o });
const width = (ctx, str, size, family = D, weight = 700, track = -0.012) => layout(ctx, str, font(size, weight, family), track * size).width;
const fit = (ctx, str, maxW, max, family = D, weight = 700, track = -0.012) => Math.min(max, Math.floor(max * maxW / width(ctx, str, max, family, weight, track)));
function still(ctx, str, x, base, size, color, family = D, weight = 700, align = 'left') {
  ctx.font = font(size, weight, family); ctx.fillStyle = color; ctx.textAlign = align;
  ctx.letterSpacing = family === D ? `${-0.012 * size}px` : '0px';
  ctx.fillText(str, x, base); ctx.letterSpacing = '0px'; ctx.textAlign = 'left';
}

// ------------------------------------------------------------------ picture helpers
function scrim(ctx, top, h, a, from = 'top') {
  const y0 = from === 'top' ? top : top + h, y1 = from === 'top' ? top + h : top;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, `rgba(4,11,24,${a})`); g.addColorStop(1, 'rgba(4,11,24,0)');
  ctx.fillStyle = g; ctx.fillRect(0, top, W, h);
}
function vignette(ctx, a = 0.34) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.36, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  g.addColorStop(0, 'rgba(4,11,24,0)'); g.addColorStop(1, `rgba(4,11,24,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function space(ctx, u) {
  const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.7);
  g.addColorStop(0, '#0f2442'); g.addColorStop(1, C.mid);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  stars(ctx, 1);
}
const STARS = (() => { const r = mulberry32(2027); return Array.from({ length: 150 }, () => [r(), r(), r()]); })();
function stars(ctx, a, below = H) {
  if (a <= 0) return;
  ctx.save();
  for (const [x, y, s] of STARS) {
    const py = y * H; if (py > below) continue;
    ctx.globalAlpha = a * (0.25 + 0.55 * s); ctx.fillStyle = s > 0.85 ? C.goldSoft : '#dfe7f2';
    const r = 0.8 + 1.6 * s * s; ctx.fillRect(x * W - r / 2, py - r / 2, r, r);
  }
  ctx.restore();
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
// 16x9 letterbox (2.39:1) on the footage stretches; it rides in with the drop and leaves before the founder
const BAR = LAND ? Math.round((H - W / 2.39) / 2) : 0;
function bars(ctx, u) {
  if (!BAR) return;
  const a = u < 9.6 ? 1 : u < 10.3 ? 1 - E.inOutCubic(prog(u, 9.6, 10.3)) : u < 20 ? 0 : u < 35.4 ? 1 : 1 - E.inOutCubic(prog(u, 35.4, 36));
  if (a <= 0) return;
  ctx.fillStyle = C.mid; ctx.fillRect(0, 0, W, BAR * a); ctx.fillRect(0, H - BAR * a, W, BAR * a);
}

// ------------------------------------------------------------------ transitions
function arcWipe(ctx, u, u0, u1, A, B) {   // gold flight-path wipe, lands on u1
  const p = E.inQuad(prog(u, u0, u1));
  if (p <= 0) return A(ctx, u);
  if (p >= 1) return B(ctx, u);
  A(ctx, u);
  const cx = -0.45 * W, cy = 1.5 * H;
  const trail = P({ '9x16': 230, '16x9': 200, '1x1': 170 });
  const r0 = Math.hypot(0 - cx, H - cy) - 10, r1 = Math.hypot(W - cx, 0 - cy) + trail + 20;
  const r = lerp(r0, r1, p);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); B(ctx, u);
  const g = ctx.createRadialGradient(cx, cy, r - trail, cx, cy, r);
  g.addColorStop(0, 'rgba(217,188,130,0)'); g.addColorStop(0.75, 'rgba(217,188,130,.22)'); g.addColorStop(1, 'rgba(236,215,168,.55)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.arc(cx, cy, Math.max(1, r - trail), 0, Math.PI * 2, true); ctx.fill();
  ctx.restore();
  goldArc(ctx, cx, cy, r, -Math.PI / 2 - 0.2, 0.15, P({ '9x16': 16, '16x9': 14, '1x1': 13 }));
}
function whip(ctx, u, u0, u1, A, B, dir = 'left') {   // both shots on screen; A leaves as B arrives; lands on u1
  const p = E.inOutCubic(prog(u, u0, u1));
  if (p <= 0) return A(ctx, u);
  if (p >= 1) return B(ctx, u);
  const horiz = dir === 'left', d = horiz ? W : H;
  ctx.save(); ctx.translate(horiz ? -p * d : 0, horiz ? 0 : -p * d); A(ctx, u); ctx.restore();
  ctx.save(); ctx.translate(horiz ? (1 - p) * d : 0, horiz ? 0 : (1 - p) * d); B(ctx, u); ctx.restore();
}
// the founder's arch as an aperture: it opens from the arch's place until it holds the whole frame
const ARCH = P({ '9x16': { x: 210, y: 590, w: 660, h: 1010 }, '16x9': { x: 1090, y: 70, w: 640, h: 1010 }, '1x1': { x: 530, y: 190, w: 500, h: 890 } });
function archPath(ctx, x, y, w, h) { ctx.beginPath(); ctx.roundRect(x, y, w, h, [w / 2, w / 2, 0, 0]); }
function archWipe(ctx, u, u0, u1, A, B) {
  const p = E.inOutCubic(prog(u, u0, u1));
  if (p <= 0) return A(ctx, u);
  if (p >= 1) return B(ctx, u);
  A(ctx, u);
  const s = lz(0.06, 3.2, p), acx = ARCH.x + ARCH.w / 2, acy = ARCH.y + ARCH.h * 0.55;
  const w = ARCH.w * s, h = ARCH.h * s, x = acx - w / 2, y = acy - h * 0.55;
  ctx.save(); archPath(ctx, x, y, w, h); ctx.clip(); B(ctx, u); ctx.restore();
  ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; archPath(ctx, x, y, w, h); ctx.stroke(); ctx.restore();
}

// ------------------------------------------------------------------ S1-2 the window seat and the sunrise (u -1..10.35)
const S1 = P({
  '9x16': { x: 84, eye: 330, eyeS: 34, b1: 560, b2: 760, size: 220 },
  '16x9': { x: 150, eye: 300, eyeS: 30, b1: 500, b2: 690, size: 190 },
  '1x1': { x: 72, eye: 150, eyeS: 28, b1: 330, b2: 480, size: 160 },
});
let winT = null;   // where the window frame last landed (for the horizon match)
function horizonY(u) {   // the sunrise horizon in canvas pixels at beat u (tracked per frame by tools/horizon.py)
  const m = META.window; if (!m) return H * 0.5;
  const { i } = frameAt('window', SH.window.src(u)), hz = HZ[FMT];
  let f = null; for (let k = i; k >= 0 && f == null; k--) f = hz[k];
  const z = winZoom(u), sc = Math.max(W / m.w, H / m.h) * z, dh = m.h * sc, y = (H - dh) * 0.5;
  return y + (f ?? 1) * dh;
}
const winZoom = (u) => lz(1.0, 1.1, E.inOutSine(prog(u, -1, 10.4)));
function sWindow(ctx, u) {
  winT = footage(ctx, 'window', SH.window.src(u), { zoom: winZoom(u) });
  // the cabin is dark; the window lights up on the first beats
  const dark = 0.32 * (1 - E.outCubic(prog(u, -0.6, 1.2)));
  if (dark > 0) { ctx.fillStyle = `rgba(4,11,24,${dark})`; ctx.fillRect(0, 0, W, H); }
  const hy = horizonY(u);
  // the sun's glow grows on the horizon (bar hit on b8)
  const glow = 0.16 * E.outCubic(prog(u, 5.6, 8)) + 0.16 * E.outCubic(prog(u, 7.9, 9.4));
  if (glow > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const gx = W * P({ '9x16': 0.62, '16x9': 0.4, '1x1': 0.52 }), r = Math.max(W, H) * 0.55;
    const g = ctx.createRadialGradient(gx, hy, 0, gx, hy, r);
    g.addColorStop(0, `rgba(255,214,150,${glow * 1.6})`); g.addColorStop(0.25, `rgba(255,190,120,${glow * 0.6})`); g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // a thin anamorphic streak along the horizon
    const st = ctx.createLinearGradient(0, 0, W, 0);
    st.addColorStop(0, 'rgba(255,220,170,0)'); st.addColorStop(gx / W, `rgba(255,230,190,${glow * 1.4})`); st.addColorStop(1, 'rgba(255,220,170,0)');
    ctx.fillStyle = st; ctx.fillRect(0, hy - 2, W, 4);
    ctx.restore();
  }
  // tilting up into space: the sky deepens to navy above the horizon, and the first stars show
  const sp = E.inOutSine(prog(u, 8.2, 10.3));
  if (sp > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, hy);
    g.addColorStop(0, `rgba(4,11,24,${sp})`); g.addColorStop(0.85, `rgba(9,22,42,${sp * 0.9})`); g.addColorStop(1, `rgba(9,22,42,${sp * 0.45})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, hy);
    stars(ctx, E.inCubic(prog(u, 9, 10.3)), hy - 40);
  }
  vignette(ctx, 0.3);
  // words: they sit in the dark cabin above the window, then rise away as we push through the glass
  scrim(ctx, 0, H * 0.45, 0.35 * (1 - prog(u, 4, 6)));
  caps(ctx, 'PARDUS LUXURY ESCAPES', S1.x + 4, S1.eye, S1.eyeS, u, -0.35, { color: C.gold, out: 5.2 });
  line(ctx, 'Leave', S1.x, S1.b1, S1.size, u, 1, { color: C.ivory, out: 5.35, shadow: 0.35 });
  const s2 = fit(ctx, 'ordinary.', RIGHT - S1.x - 10, S1.size);
  line(ctx, 'ordinary.', S1.x, S1.b2, s2, u, 2, { color: C.gold, out: 5.5, shadow: 0.35 });
}

// ------------------------------------------------------------------ S3-4 Earthrise and the routes (u 9.6..20)
const GL = P({ '9x16': { cx: 520, cy: 1190, R: 530 }, '16x9': { cx: 1330, cy: 590, R: 430 }, '1x1': { cx: 640, cy: 690, R: 335 } });
const R0 = Math.max(W, H) * 2.6;
const HMATCH = { u: 10.3 };
const VIEW0 = { lon: 24, lat: -56 }, VIEW1 = { lon: 44, lat: 6 }, MALDIVES = [73.51, 4.18];
function globeCam(u) {
  const hy = HMATCH.y ?? (HMATCH.y = horizonY(HMATCH.u));
  if (u < 10.3) return { cx: W / 2, cy: hy + R0, R: R0, ...VIEW0 };
  const q = E.inOutCubic(prog(u, 10.3, 14.2)), hold = Math.max(0, Math.min(u, 18) - 14.2);
  const R = lz(R0, GL.R, q) * (1 + 0.012 * hold), limb = lerp(hy, GL.cy - GL.R, q);
  const cam = { cx: lerp(W / 2, GL.cx, q), cy: limb + lz(R0, GL.R, q), R, lon: lerp(VIEW0.lon, VIEW1.lon, q) + 0.55 * hold, lat: lerp(VIEW0.lat, VIEW1.lat, q) };
  if (u < 17.6) return cam;
  // the dive: turn the Maldives to the centre of the frame, then fall towards it (log zoom, accelerating)
  const v = E.inOutCubic(prog(u, 17.6, 19.5)), d = E.inQuart(prog(u, 18, 20.02));
  return { cx: lerp(cam.cx, W / 2, v), cy: lerp(cam.cy, H / 2, v), R: lz(cam.R, cam.R * 18, d), lon: lerp(cam.lon, MALDIVES[0], v), lat: lerp(cam.lat, MALDIVES[1], v) };
}
const EBB = [32.44, 0.04];
// the Maldives' main atolls: [lon, lat, half-width, half-height] in degrees (approximate, north to south)
const ATOLLS = [[73.0, 6.6, 0.25, 0.5], [73.05, 5.3, 0.25, 0.35], [73.45, 4.4, 0.14, 0.3], [73.42, 3.95, 0.1, 0.15],
  [72.85, 3.85, 0.18, 0.35], [73.55, 3.5, 0.14, 0.2], [72.9, 3.0, 0.15, 0.3], [73.4, 2.35, 0.2, 0.2], [73.5, 1.9, 0.14, 0.2],
  [73.25, 0.5, 0.3, 0.3], [73.15, -0.63, 0.08, 0.06]];
// [name, lon/lat, beat the route leaves, label placement]
const ROUTES = [
  ['ZANZIBAR', [39.2, -6.16], 14.15, { dx: 14, dy: 1.7, align: 'left' }],
  ['MAASAI MARA', [35.1, -1.5], 14.65, { dx: -16, dy: 1.75, align: 'right' }],
  ['SEYCHELLES', [55.45, -4.62], 15.15, { dx: 16, dy: 0.35, align: 'left' }],
  ['MALDIVES', [73.51, 4.18], 15.65, { dx: 0, dy: -0.9, align: 'center' }],
  ['DUBAI', [55.27, 25.2], 16.15, { dx: 16, dy: 0.35, align: 'left' }],
];
const RL = P({ '9x16': 36, '16x9': 30, '1x1': 27 });
const GW = P({
  '9x16': { x: 84, b1: 420, b2: 570, size: 146 },
  '16x9': { x: 140, b1: 480, b2: 610, size: 112 },
  '1x1': { x: 72, b1: 170, b2: 282, size: 104 },
});
function sGlobe(ctx, u, alpha = 1) {
  if (alpha >= 1) space(ctx, u);
  const cam = globeCam(u);
  drawGlobe(ctx, G, cam, { W, H, alpha });
  if (alpha < 1) return;
  const fade = 1 - E.inCubic(prog(u, 18.1, 19.3));
  // Entebbe: the origin, with a pulse on the bar hits
  const o = project(cam, ...EBB);
  if (u > 13.7 && fade > 0) {
    ctx.save(); ctx.globalAlpha = fade;
    [14, 16].forEach((b) => {
      const k = prog(u, b, b + 1.6); if (k <= 0 || k >= 1) return;
      ctx.strokeStyle = `rgba(236,215,168,${0.8 * (1 - k)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o.x, o.y, 10 + 70 * E.outCubic(k), 0, Math.PI * 2); ctx.stroke();
    });
    const ok = clamp(springU(u, 13.8, SP.ui), 0, 1.1);
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(o.x, o.y, 8 * ok, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = fade;
    caps(ctx, 'ENTEBBE', o.x - 16, o.y - RL * 0.7, RL, u, 13.9, { color: C.gold, align: 'right' });
    ctx.restore();
  }
  // the routes, one per beat-and-a-bit, each landing with its name
  ROUTES.forEach(([name, ll, t0, lab]) => {
    const t = E.inOutCubic(prog(u, t0, t0 + 0.85));
    if (t <= 0) return;
    const isM = name === 'MALDIVES', a = isM ? 1 - E.inCubic(prog(u, 19.2, 19.9)) * 0.6 : fade;
    if (a <= 0) return;
    drawRoute(ctx, cam, EBB, ll, t, { width: P({ '9x16': 3.6, '16x9': 3.2, '1x1': 3 }), alpha: a });
    if (t < 1) return;
    const e = project(cam, ...ll);
    const land = prog(u, t0 + 0.85, t0 + 2);
    ctx.save(); ctx.globalAlpha = a;
    if (land < 1) { ctx.strokeStyle = `rgba(236,215,168,${0.85 * (1 - land)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(e.x, e.y, 6 + 34 * E.outCubic(land), 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = C.ivory; ctx.beginPath(); ctx.arc(e.x, e.y, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (isM && u > 19) return;
    ctx.save(); ctx.globalAlpha = a;
    caps(ctx, name, e.x + lab.dx, e.y + lab.dy * RL, RL, u, t0 + 0.75, { color: C.ivory, align: lab.align, shadow: 0.6 });
    ctx.restore();
  });
  // the atolls of the Maldives resolve as we fall towards them (approximate outlines, real positions)
  const at = clamp((cam.R / GL.R - 1.8) / 2.5) * (1 - E.inCubic(prog(u, 19.75, 20)));
  if (at > 0) {
    ctx.save(); ctx.globalAlpha = at; ctx.strokeStyle = C.goldSoft; ctx.fillStyle = 'rgba(217,188,130,.16)';
    ctx.lineWidth = Math.max(1.5, cam.R / 2600); ctx.setLineDash([ctx.lineWidth * 1.6, ctx.lineWidth * 1.4]);
    for (const [lo, la, rx, ry] of ATOLLS) {
      const c = project(cam, lo, la), ex = project(cam, lo + rx, la), ey = project(cam, lo, la + ry);
      const ax = Math.max(2, Math.hypot(ex.x - c.x, ex.y - c.y)), ay = Math.max(2, Math.hypot(ey.x - c.x, ey.y - c.y));
      if (c.x < -ax || c.x > W + ax || c.y < -ay || c.y > H + ay) continue;
      ctx.beginPath(); ctx.ellipse(c.x, c.y, ax, ay, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  // the Maldives point glows as we fall towards it; the light becomes the drop's flash
  const gl = E.inCubic(prog(u, 19.1, 20));
  if (gl > 0) {
    const e = project(cam, ...MALDIVES), r = lerp(20, Math.hypot(W, H), gl);
    const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
    g.addColorStop(0, `rgba(255,246,226,${0.95 * gl})`); g.addColorStop(0.4, `rgba(236,215,168,${0.5 * gl})`); g.addColorStop(1, 'rgba(236,215,168,0)');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  // words above the Earth
  line(ctx, 'From Africa', GW.x, GW.b1, GW.size, u, 10.45, { color: C.ivory, out: 17.55 });
  line(ctx, 'to the world.', GW.x, GW.b2, GW.size, u, 10.9, { colorAt: (j) => (j >= 7 ? C.gold : C.ivory), out: 17.7 });
}

// ------------------------------------------------------------------ S5-12 what Pardus arranges (u 20..36)
const CW = P({
  '9x16': { x: 84, base: 470, size: 186, lh: 172, lab: 62, scrim: 760 },
  '16x9': { x: 140, base: 380, size: 156, lh: 146, lab: 56, scrim: 620 },
  '1x1': { x: 72, base: 220, size: 124, lh: 116, lab: 48, scrim: 420 },
});
function catWord(ctx, u, words, u0, out, labels = []) {
  if (u < u0 - 0.1 || u > out + 1.2) return;
  scrim(ctx, 0, CW.scrim, 0.5);
  const max = Math.max(...words.map((w) => width(ctx, w, CW.size)));
  const s = Math.min(CW.size, Math.floor(CW.size * (RIGHT - CW.x - 10) / max));
  words.forEach((w, i) => line(ctx, w, CW.x, CW.base + i * (s * 0.93), s, u, u0 + i * 0.12,
    { out: out + i * 0.05, shadow: 0.45, colorAt: (j) => (j === w.length - 1 && w.endsWith('.') ? C.gold : C.ivory) }));
  labels.forEach(([str, l0, l1]) => {
    if (u < l0 - 0.1 || u > l1 + 0.8) return;
    const y = CW.base + (words.length - 1) * (s * 0.93) + CW.lab;
    caps(ctx, str, CW.x + 4, y, P({ '9x16': 40, '16x9': 34, '1x1': 30 }), u, l0, { color: C.gold, out: l1, shadow: 0.5 });
  });
}
const clipShot = (shot, z0 = 1.0, z1 = 1.06, fx = 0.5, fy = 0.5) => (ctx, u) => {
  const s = SH[shot], p = prog(u, s.u0, s.u1);
  footage(ctx, shot, s.src(u), { zoom: lz(z0, z1, p), fx, fy });
  vignette(ctx, 0.28);
};
const sIslands = clipShot('islands', 1.0, 1.05);
const sFpv = (ctx, u) => {   // a punch-in on the cut, settling to the FPV's own motion
  const s = SH.fpv, k = 1 + 0.07 * Math.exp(-6 * Math.max(0, u - 22));
  footage(ctx, 'fpv', s.src(u), { zoom: k }); vignette(ctx, 0.28);
};
const sYacht = clipShot('yacht', 1.03, 1.0, 0.45);
const sSail = clipShot('sail', 1.0, 1.08);
const sCouple = clipShot('couple', 1.0, 1.05);
const sChampagne = clipShot('champagne', 1.08, 1.0);
function sAfrica(ctx, u) {   // a real photograph: a slow push and drift, and warm light crossing the herd
  const p = prog(u, 27.3, 30.2);
  cover(ctx, IMG.africa, 0, 0, W, H, { zoom: lz(1.04, 1.13, p), fx: lerp(0.4, 0.5, p), fy: 0.6 });
  const lp = E.inOutSine(prog(u, 27.6, 30.2));
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  const sx = lerp(-0.6, 1.2, lp) * W, g = ctx.createLinearGradient(sx, 0, sx + W * 0.7, H * 0.4);
  g.addColorStop(0, 'rgba(255,214,150,0)'); g.addColorStop(0.5, 'rgba(255,214,150,.55)'); g.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  vignette(ctx, 0.3);
}
function sGorilla(ctx, u) {
  const p = prog(u, 30, 32);
  cover(ctx, IMG.gorilla, 0, 0, W, H, { zoom: lz(1.0, 1.07, p), fx: 0.47, fy: 0.3 });
  vignette(ctx, 0.34);
  // the photograph's credit (CC BY-SA 4.0), in the safe area
  const cy = P({ '9x16': 1470, '16x9': H - BAR - 26, '1x1': 1040 });
  still(ctx, 'Photo: Charles J. Sharp, CC BY-SA 4.0', P({ '9x16': 88, '16x9': 140, '1x1': 72 }), cy, P({ '9x16': 26, '16x9': 22, '1x1': 22 }), 'rgba(246,241,231,.86)', UI, 400);
}
function montageWords(ctx, u) {
  catWord(ctx, u, ['Islands.'], 20.02, 23.0);
  catWord(ctx, u, ['Boat & yacht', 'cruises.'], 24.05, 26.6);
  catWord(ctx, u, ['Safaris.'], 28.02, 31.0, [['EAST AFRICA', 28.4, 29.75], ['UGANDA GORILLAS', 30.15, 30.95]]);
  catWord(ctx, u, ['Honeymoons.'], 32.05, 34.65);
}
function sMontage(ctx, u) {
  if (u < 22) sIslands(ctx, u);
  else if (u < 23.6) sFpv(ctx, u);
  else if (u < 24) whip(ctx, u, 23.6, 24, sFpv, sYacht, 'left');
  else if (u < 26) sYacht(ctx, u);
  else if (u < 27.3) sSail(ctx, u);
  else if (u < 28) arcWipe(ctx, u, 27.3, 28, sSail, sAfrica);
  else if (u < 30) sAfrica(ctx, u);
  else if (u < 31.6) sGorilla(ctx, u);
  else if (u < 32) whip(ctx, u, 31.6, 32, sGorilla, sCouple, 'up');
  else if (u < 34) sCouple(ctx, u);
  else sChampagne(ctx, u);
  montageWords(ctx, u);
  // the drop: the dive's light becomes one flash, over the first picture (it shows through from the first frame)
  const fl = 0.82 * (1 - E.outCubic(prog(u, 20, 20.75)));
  if (u >= 20 && fl > 0) { ctx.fillStyle = `rgba(255,246,226,${fl})`; ctx.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------------ S13 personally curated (u 36..40)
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
    const ph = (m / 6) * Math.PI + (u - 36) * 0.09;
    ctx.beginPath(); ctx.ellipse(acx, gcy, Math.abs(Math.cos(ph)) * R + 0.5, R, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(acx, gcy, R, R * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // the gold flight path drawing itself behind her
  const fp = E.inOutCubic(prog(u, 36.15, 38.6));
  if (fp > 0) {   // beside the type it stays behind the arch, never through a word
    ctx.save(); if (!PORT) { ctx.beginPath(); ctx.rect(A.x + 4, 0, W, H); ctx.clip(); }
    goldArc(ctx, acx - R * 0.2, gcy + R * 1.9, R * 2.15, -Math.PI * 0.86, -Math.PI * 0.86 + Math.PI * 0.62 * fp, 4);
    ctx.restore();
  }
  // the arch and the portrait: both still (the portrait never moves or scales, never above native size)
  ctx.fillStyle = C.navy; archPath(ctx, A.x, A.y, A.w, A.h); ctx.fill();
  const im = IMG.founder, s = Math.min(1, (A.w - 40) / im.width, (A.h - 70) / im.height);
  const pw = im.width * s, ph = im.height * s;
  ctx.save(); archPath(ctx, A.x, A.y, A.w, A.h); ctx.clip(); ctx.drawImage(im, acx - pw / 2, A.y + A.h - ph, pw, ph); ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = C.gold; archPath(ctx, A.x, A.y, A.w, A.h); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(236,215,168,.45)';
  archPath(ctx, A.x + 12, A.y + 12, A.w - 24, A.h - 12); ctx.stroke();
  if (SQ) {
    line(ctx, 'Personally curated.', 72, 150, fit(ctx, 'Personally curated.', W - 144, 80), u, 35.85, { color: C.gold });
    line(ctx, 'Saidah', 72, 640, 58, u, 36.9, { color: C.ivory });
    line(ctx, 'Namusoke', 72, 708, 58, u, 37.0, { color: C.ivory });
    ui(ctx, 'Founder and', 72, 770, 31, u, 37.4, { color: C.goldSoft });
    ui(ctx, 'Managing Director', 72, 812, 31, u, 37.45, { color: C.goldSoft });
    return;
  }
  const x = P({ '9x16': 92, '16x9': 150 }), size = P({ '9x16': 128, '16x9': 150 }), b = P({ '9x16': 345, '16x9': 440 });
  line(ctx, 'Personally', x, b, size, u, 35.85, { color: C.gold });
  line(ctx, 'curated.', x, b + size * 0.98, size, u, 36.1, { color: C.gold });
  if (PORT) {
    const py = A.y + A.h - 132;
    const plate = clamp(springU(u, 36.7, SP.ui), 0, 1.03);
    if (plate > 0) {
      ctx.fillStyle = 'rgba(11,29,53,.94)'; ctx.beginPath(); ctx.roundRect(acx - 330 * plate, py, 660 * plate, 132, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(217,188,130,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    line(ctx, 'Saidah Namusoke', acx, py + 62, 54, u, 36.9, { align: 'center', color: C.ivory, stagger: 0.012 });
    ui(ctx, 'Founder and Managing Director', acx, py + 110, 33, u, 37.3, { align: 'center', color: C.goldSoft });
  } else {
    line(ctx, 'Saidah Namusoke', x, 770, 66, u, 36.9, { color: C.ivory, stagger: 0.015 });
    ui(ctx, 'Founder and Managing Director', x, 832, 38, u, 37.3, { color: C.goldSoft });
  }
}

// ------------------------------------------------------------------ S14 choose your view: the offer (u 40..48)
const OFFERS = [['maldives', 'Maldives', 'winMaldives'], ['seychelles', 'Seychelles', 'winSeychelles'], ['dubai', 'Dubai', 'winDubai']];
const FINE = 'Per person, two adults sharing. Land only; flights quoted separately.';
function sOffer(ctx, u) {
  const bg = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.hypot(W, H) * 0.7);
  bg.addColorStop(0, '#132c4f'); bg.addColorStop(1, C.mid);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const accent = (j) => (j >= 12 ? C.gold : C.ivory);
  const plates = u >= 41;   // the prices cut in on beat 41 and then hold perfectly still
  let slots, headline;
  if (PORT) {
    headline = () => { line(ctx, 'Choose', 92, 340, 112, u, 39.65, { color: C.ivory }); line(ctx, 'your view.', 92, 450, 112, u, 39.78, { colorAt: (j) => (j >= 5 ? C.gold : C.ivory) }); };
    slots = OFFERS.map((_, i) => ({ x: 92, y: 612 + i * 296, w: 216, h: 272 }));
  } else if (LAND) {
    headline = () => line(ctx, 'Choose your view.', 150, 170, 92, u, 39.65, { colorAt: accent });
    slots = OFFERS.map((_, i) => ({ x: 960 + (i - 1) * 560 - 172, y: 222, w: 344, h: 466 }));
  } else {
    headline = () => line(ctx, 'Choose your view.', 90, 140, 84, u, 39.65, { colorAt: accent });
    slots = OFFERS.map((_, i) => ({ x: 96, y: 226 + i * 262, w: 186, h: 236 }));
  }
  headline();
  const mid = slots[1];
  const drawWin = (img, x, y, w, h) => {
    ctx.save(); winPath(ctx, x, y, w, h); ctx.clip(); cover(ctx, IMG[img], x, y, w, h, { fx: 0.5, fy: 0.5 });
    const lp = prog(u, 45.75, 46.75);   // light crosses the glass (the figures beside it stay still)
    if (lp > 0 && lp < 1) {
      const sx = x + lerp(-0.8, 1.4, E.inOutSine(lp)) * w, sh = ctx.createLinearGradient(sx, y, sx + w * 0.6, y + h * 0.5);
      sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,248,230,.38)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sh; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = C.bezel; winPath(ctx, x - 5, y - 5, w + 10, h + 10); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = C.gold; winPath(ctx, x - 13, y - 13, w + 26, h + 26); ctx.stroke();
  };
  // a match cut: on b40 the window still has the founder's arch size and place, then settles into its slot
  const ks = clamp(springU(u, 39.97, SP.morph), 0, 1.04);
  const m = { x: lerp(ARCH.x, mid.x, ks), y: lerp(ARCH.y, mid.y, ks), w: lerp(ARCH.w, mid.w, ks), h: lerp(ARCH.h, mid.h, ks) };
  [0, 2].forEach((i) => {
    const s = slots[i], k = clamp(springU(u, 40.25 + (i === 2 ? 0.25 : 0) - 0.08, SP.win), 0, 1.06);
    if (k <= 0) return;
    drawWin(OFFERS[i][2], lerp(m.x + m.w / 2 - s.w / 2, s.x, k), lerp(m.y + m.h / 2 - s.h / 2, s.y, k), s.w, s.h);
  });
  drawWin(OFFERS[1][2], m.x, m.y, m.w, m.h);
  if (!plates) return;
  OFFERS.forEach(([key, name], i) => {
    const s = slots[i], o = PR[key], nightly = `${o.nightlyText} a night`, total = `${o.totalText} for ${o.nights} nights`;
    if (!LAND) {   // window on the left, the price beside it
      const px = s.x + s.w + P({ '9x16': 52, '1x1': 50 }), cy = s.y + s.h / 2, big = fit(ctx, 'USD 208 a night', RIGHT - px, P({ '9x16': 70, '1x1': 64 }));
      const ns = P({ '9x16': 46, '1x1': 38 }), ts = P({ '9x16': 44, '1x1': 36 });
      still(ctx, name, px, cy - big * 0.92, ns, C.ivory, UI, 700);
      still(ctx, nightly, px, cy + big * 0.24, big, C.gold);
      still(ctx, total, px, cy + big * 0.24 + ts * 1.36, ts, C.mist, UI, 400);
    } else {
      const cx = s.x + s.w / 2, top = s.y + s.h + 76, big = fit(ctx, 'USD 208 a night', 470, 62);
      still(ctx, name, cx, top, 40, C.ivory, UI, 700, 'center');
      still(ctx, nightly, cx, top + big * 1.22, big, C.gold, D, 700, 'center');
      still(ctx, total, cx, top + big * 1.22 + 52, 36, C.mist, UI, 400, 'center');
    }
  });
  if (PORT) { still(ctx, 'Per person, two adults sharing.', 92, 520, 32, C.mist, UI, 400); still(ctx, 'Land only; flights quoted separately.', 92, 562, 32, C.mist, UI, 400); }
  else if (LAND) still(ctx, FINE, W / 2, 1000, 30, C.mist, UI, 400, 'center');
  else still(ctx, FINE, 92, 192, 26, C.mist, UI, 400);
}

// ------------------------------------------------------------------ S15 end card (u 48..)
const SMALL = ['Prices per person, two adults sharing. Land only: flights, visas and', 'travel insurance quoted separately. Subject to availability and your written proposal.'];
const SMALL_PORT = ['Prices per person, two adults sharing. Land only:', 'flights, visas and travel insurance quoted separately.', 'Subject to availability and your written proposal.'];
function sEnd(ctx, u) {
  const bg = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.hypot(W, H) * 0.65);
  bg.addColorStop(0, '#16325a'); bg.addColorStop(0.55, C.deep); bg.addColorStop(1, C.mid);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // the Earth's horizon again, low and dim under the card: the film ends where it began, at the window seat
  const EH = P({ '9x16': { R: 1150, top: 1500 }, '16x9': { R: 1700, top: 1010 }, '1x1': { R: 1050, top: 960 } });
  const ea = 0.5 * E.inOutSine(prog(u, 48, 50));
  if (ea > 0) drawGlobe(ctx, G, { cx: W / 2, cy: EH.top + EH.R - 18 * E.outCubic(prog(u, 48, 56)), R: EH.R, lon: 30 + 1.2 * (u - 48), lat: -38 }, { W, H, alpha: ea });
  const L = P({ '9x16': { w: 800, cy: 630, tag: 910, pill: 975, url: 1240, small: 1340, ts: 62, fs: 58, us: 66, ss: 28 },
    '16x9': { w: 760, cy: 320, tag: 590, pill: 636, url: 850, small: 945, ts: 58, fs: 50, us: 58, ss: 26 },
    '1x1': { w: 620, cy: 290, tag: 510, pill: 552, url: 755, small: 860, ts: 50, fs: 46, us: 52, ss: 24 } });
  const im = IMG.logo, lw = L.w, lh = (lw * im.height) / im.width, lx = W / 2 - lw / 2, ly = L.cy - lh / 2;
  // the logo is revealed by a mask that follows the gold flight path; the artwork itself is untouched
  const rp = E.outCubic(prog(u, 47.65, 48.5));
  const head = lerp(lx - 60, lx + lw + 60, rp);
  if (rp > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, head, H); ctx.clip(); ctx.drawImage(im, lx, ly, lw, lh); ctx.restore(); }
  const R = lw * 1.6, acx = W / 2, acy = ly - 36 + R;
  const span = Math.asin(Math.min(0.99, (lw / 2 + 80) / R));
  const a0 = -Math.PI / 2 - span, a1 = -Math.PI / 2 + span;
  const headA = lerp(a0, a1, rp), tailA = lerp(a0, a1, E.inOutCubic(prog(u, 48.5, 50.2)));
  if (rp > 0 && tailA < headA - 0.002) goldArc(ctx, acx, acy, R, tailA, headA, 4);
  const ts = fit(ctx, 'Travel Curated, Around You', P({ '9x16': 800, '16x9': 1100, '1x1': 820 }), L.ts);
  line(ctx, 'Travel Curated, Around You', W / 2, L.tag, ts, u, 49.85, { align: 'center', color: C.gold, stagger: 0.012 });
  const pk = clamp(springU(u, 51.85, SP.ui), 0, 1.04);
  if (pk > 0) {
    const fs = L.fs, ph = fs * 2.15, tw = width(ctx, 'Plan your escape', fs, D);
    const pw = tw + ph * 1.32 + fs * 0.4, px = W / 2 - pw / 2;
    ctx.save(); ctx.translate(W / 2, L.pill + ph / 2); ctx.scale(lerp(0.85, 1, pk), lerp(0.85, 1, pk)); ctx.translate(-W / 2, -(L.pill + ph / 2));
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.roundRect(px, L.pill, pw, ph, ph / 2); ctx.fill();
    still(ctx, 'Plan your escape', px + ph * 0.5, L.pill + ph / 2 + fs * 0.36, fs, C.ink);
    const ax = px + pw - ph * 0.52, ay = L.pill + ph / 2, ar = ph * 0.3;   // the site's round arrow, drawn
    ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(2.5, fs * 0.06); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax - ar * 0.45, ay); ctx.lineTo(ax + ar * 0.45, ay); ctx.moveTo(ax + ar * 0.05, ay - ar * 0.4); ctx.lineTo(ax + ar * 0.45, ay); ctx.lineTo(ax + ar * 0.05, ay + ar * 0.4); ctx.stroke();
    ctx.restore();
  }
  line(ctx, 'pardusescapes.com', W / 2, L.url, L.us, u, 52.05, { align: 'center', color: C.ivory, stagger: 0.008, cfg: SP.ui });
  if (u >= 52.25) (LAND ? SMALL : SMALL_PORT).forEach((s, i) => still(ctx, s, W / 2, L.small + i * L.ss * 1.4, L.ss, C.mist, UI, 400, 'center'));
}

// ------------------------------------------------------------------ hits (sfx.mjs voices these)
const HITS = [
  [0, 'the cabin, the window lights up', 'whoosh', { len: 0.9, from: 180, to: 700, gain: 0.12 }],
  [1, 'Leave', 'thud', { gain: 0.15 }],
  [2, 'ordinary.', 'tick', { gain: 0.14 }],
  [5.3, 'push through the glass', 'whoosh', { len: 1.3, from: 160, to: 1100, gain: 0.18 }],
  [10, 'the horizon becomes the Earth', 'sub', { len: 1.4, gain: 0.2 }],
  [10.5, 'From Africa', 'tick', { gain: 0.1 }],
  [11, 'to the world.', 'tick', { gain: 0.1 }],
  [14, 'Entebbe', 'blip', { pitch: 'E5', gain: 0.1 }],
  ...ROUTES.map(([name, , t0], i) => [t0 + 0.85, `route lands: ${name}`, 'tok', { pitch: ['B4', 'E5', 'F#5', 'G#5', 'B5'][i], gain: 0.12 }]),
  [20, 'the dive into the Maldives', 'riser', { len: 1.3, gain: 0.16 }],
  [20, 'drop: Islands.', 'impact', { gain: 0.5 }],
  [23.85, 'whip to the yacht', 'whoosh', { len: 0.4, from: 2400, to: 600, gain: 1.0 }],
  [27.9, 'gold wipe to the safari', 'whoosh', { len: 0.6, from: 900, to: 4200, gain: 0.8 }],
  [30, 'scale cut: gorilla', 'thud', { gain: 0.5 }],
  [31.85, 'whip to honeymoons', 'whoosh', { len: 0.4, from: 600, to: 2400, gain: 1.0 }],
  [35.9, 'the arch opens', 'whoosh', { len: 0.55, from: 300, to: 1600, gain: 0.5 }],
  [36, 'Personally curated.', 'bell', { pitch: 'A5', gain: 0.14 }],
  [40, 'the arch becomes a window', 'pop', { pitch: 'E5', gain: 0.16 }],
  [40.25, 'window slides out', 'pop', { pitch: 'A5', gain: 0.16 }],
  [40.5, 'window slides out', 'pop', { pitch: 'C#6', gain: 0.16 }],
  [41, 'prices cut in', 'tick', { gain: 0.3 }],
  [46, 'light crosses the glass', 'bell', { pitch: 'E6', gain: 0.08 }],
  [47.9, 'gold wipe to the end card', 'whoosh', { len: 0.6, from: 900, to: 4200, gain: 0.6 }],
  [48, 'end card', 'sub', { len: 0.9, gain: 0.28 }],
  [52, 'Plan your escape (the final hit)', 'bell', { pitch: 'A5', gain: 0.14 }],
];

// ------------------------------------------------------------------ the cut
function draw(ctx, u) {
  if (u < 9.55) sWindow(ctx, u);
  else if (u < 10.3) {   // the horizon becomes the Earth's limb
    sWindow(ctx, u);
    sGlobe(ctx, u, E.inOutSine(prog(u, 9.55, 10.3)));
    const k = prog(u, 9.55, 10.3); stars(ctx, k * 0.6, horizonY(u) - 40);
  } else if (u < 20) sGlobe(ctx, u);
  else if (u < 35.35) sMontage(ctx, u);
  else if (u < 36) archWipe(ctx, u, 35.35, 36, sMontage, sFounder);
  else if (u < 40) sFounder(ctx, u);
  else if (u < 47.25) sOffer(ctx, u);
  else if (u < 48) arcWipe(ctx, u, 47.25, 48, sOffer, sEnd);
  else sEnd(ctx, u);
  bars(ctx, u);
}

// film grain, after the motion-blur average so it isn't smoothed away (seeded per frame)
let GRAIN = null;
function makeGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), d = g.createImageData(256, 256), rnd = mulberry32(20261219);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (rnd() - 0.5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
}
function grain(ctx, u, t) {
  if (!GRAIN) return;
  const f = Math.floor(t * 60);
  ctx.save(); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay';
  ctx.translate(-Math.floor(hash01(f, 3) * 256), -Math.floor(hash01(f, 7) * 256));
  ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fillRect(0, 0, W + 256, H + 256);
  ctx.restore();
}

const IMAGES = Object.fromEntries(Object.entries({
  africa: 'assets/pics/africa.jpg', gorilla: 'assets/pics/gorilla.jpg', founder: 'assets/pics/founder.png', logo: 'assets/pics/logo-light.png',
  winDubai: 'assets/pics/win-dubai.png', winSeychelles: 'assets/pics/win-seychelles.png', winMaldives: 'assets/pics/win-maldives.png',
}).map(([k, p]) => [k, here(p)]));

// motion blur where things move fast; fewer sub-frames on footage (it carries its own blur) and none on the held card
const FAST = [[-1, 1.2], [4.8, 6.4], [9.4, 14.6], [17.4, 20.3], [23.5, 24.1], [27.2, 28.1], [31.5, 32.1], [35.3, 36.2], [39.7, 40.9], [47.2, 48.6]];
await Promise.all(Object.keys(SH).map(async (s) => { META[s] = await fetch(here(`assets/frames/${s}/${FMT}/meta.json`)).then((r) => r.json()); }));
await ensure(needs(0));
await M.film({
  fonts: [font(100, 700, D), font(40, 400, UI), font(40, 700, UI)],
  images: IMAGES,
  hits: HITS,
  init(ctx, images) { IMG = images; GRAIN = makeGrain(); },
  samples: (t) => { const u = M.U(t); if (FAST.some(([a, b]) => u >= a && u <= b)) return 10; return u > 52.8 ? 1 : 4; },
  draw(ctx, u) { draw(ctx, u); },
  post: grain,
});
// footage frames load before a frame is painted: the renderer awaits seek's promise
const paint = window.seek;
window.seek = async (t) => {
  const t0 = t + 0.5 / FPS;
  await ensure([...needs(M.U(t0)), ...needs(M.U(t0 + 0.5 / FPS))]);
  paint(t);
};
