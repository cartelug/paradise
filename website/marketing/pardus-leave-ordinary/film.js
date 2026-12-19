// Pardus Luxury Escapes — “Leave ordinary.” (29 s). A pure function of time: window.seek(t) paints frame t.
// Timing is in beats (u) on the measured grid of the music edit (120 bpm, beat 0 at 0.030 s; beats.json).
// docs/shotlist.md is the approved plan; the scenes and the guardrails they keep are in scenes.js (shared with the
// 15 s cut in ../pardus-leave-ordinary-15/).
import { M, E, ROUTES, IMAGES, FONTS, init, grain, loadFootage, preload, needs, sIntro, sMontage, sFounder, sOffer, sEnd,
  archWipe, arcWipe, drawBars, barsIntro } from './scenes.js';

const { prog } = M;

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
// 16x9 letterbox (2.39:1): over the window, then on the footage from the drop until the founder
const bars = (u) => (u < 20 ? barsIntro(u) : u < 35.4 ? 1 : 1 - E.inOutCubic(prog(u, 35.4, 36)));
function draw(ctx, u) {
  if (u < 20) sIntro(ctx, u);
  else if (u < 35.35) sMontage(ctx, u);
  else if (u < 36) archWipe(ctx, u, 35.35, 36, sMontage, sFounder);
  else if (u < 40) sFounder(ctx, u);
  else if (u < 47.25) sOffer(ctx, u);
  else if (u < 48) arcWipe(ctx, u, 47.25, 48, sOffer, sEnd);
  else sEnd(ctx, u);
  drawBars(ctx, bars(u));
}

// motion blur where things move fast; fewer sub-frames on footage (it carries its own blur) and none on the held card
const FAST = [[-1, 1.2], [4.8, 6.4], [9.4, 14.6], [17.4, 20.3], [23.5, 24.1], [27.2, 28.1], [31.5, 32.1], [35.3, 36.2], [39.7, 40.9], [47.2, 48.6]];
await loadFootage(() => needs(0));
await M.film({
  fonts: FONTS,
  images: IMAGES,
  hits: HITS,
  init,
  samples: (t) => { const u = M.U(t); if (FAST.some(([a, b]) => u >= a && u <= b)) return 10; return u > 52.8 ? 1 : 4; },
  draw(ctx, u) { draw(ctx, u); },
  post: grain,
});
preload(needs);
