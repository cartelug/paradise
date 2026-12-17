// Pardus Luxury Escapes — “Choose your view.” (30 s). A pure function of time: window.seek(t) paints frame t.
// Timing is in beats (u) on the measured grid (112 bpm). The scenes live in scenes.js, shared with the 15 s cut
// (../pardus-launch-15); docs/shotlist.md is the approved plan and docs/style_guide.md holds the brand guardrails.
import * as M from './lib/motion.js';
import { IMAGES, FONTS, setImages, grain, arcWipe, windowWipe, whip, sWindow, sZanzibar, sMaldives, sSeychelles, sDubai, sAfrica, sGorilla, sQuick, sFounder, sOffer, sEnd }
  from './scenes.js';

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

const FAST = [[-1, 0.6], [3.2, 5.4], [7.2, 8.1], [11.55, 12.1], [15.5, 16.1], [19.5, 20.1], [23.2, 24.1], [27.9, 28.3], [43.8, 45.2], [49.2, 50.6]];
M.film({
  fonts: FONTS,
  images: IMAGES,
  hits: HITS,
  init(ctx, images) { setImages(images); },
  samples: (t) => { const u = M.U(t); if (FAST.some(([a, b]) => u >= a && u <= b)) return 12; return u > 53 ? 1 : 5; },
  draw(ctx, u) { draw(ctx, u); },
  post: grain,
});
